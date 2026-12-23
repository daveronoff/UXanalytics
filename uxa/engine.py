"""Wires connectors -> privacy pipeline -> store -> analysis."""
from __future__ import annotations

import copy
import gc
import os
import re
import threading
import time
from collections import Counter
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Iterable, Optional

from .analysis import aggregate as agg
from .analysis.confidence import CAUSE_CAP, SIGNAL_RELIABILITY, claim
from .analysis.continuity import active_registry_identities, faded, fingerprint, update_registry
from .analysis.drafting import ai_enabled, draft
from .analysis.hypotheses import compare_card, group_signature, load_hypotheses
from .analysis.insights import headline_insights
from .analysis.marketing import marketing_stats
from .analysis.organizations import org_stats
from .analysis.personas import _voice as persona_voice, build_personas, core, core as core_rows, mark_core, summarize
from .analysis.profiles import Profile, build_profiles
from .analysis.trends import period_bounds, period_info, trend_stats
from .connectors.base import Connector
from .connectors.registry import connector_status
from .enrichment.firmographics import IPinfoResolver, NullResolver, OrgResolver
from .model import RawSession
from .privacy.core import Pseudonymizer
from .privacy.pipeline import PrivacyPipeline
from .privacy.policy import SuppressionLog
from .privacy.ropa import record_of_processing
from .store import Store
from . import discovery, jtbd, site_settings
from .taxonomy import Taxonomy
from .engine_helpers import (
    _annotate,
    _assumption_register,
    _estimate_demographics,
    _next_run,
    _persona_groups,
    _public_url,
    start_daily_sync,
)
from .engine_settings import EngineSettingsMixin
from .engine_sync import EngineSyncMixin

ROOT = Path(__file__).resolve().parent.parent
DEV_SECRET = "dev-only-secret-change-me-0000"
DEFAULT_PERIOD_DAYS = 30   # the reporting period when none is chosen
PERIOD_CACHE = 1           # analysed periods kept in memory (keep RAM bounded on small containers)


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


@dataclass
class Settings:
    secret: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_SECRET", DEV_SECRET))
    k_anon: int = field(default_factory=lambda: int(os.environ.get("UXA_K_ANON", "5")))
    retention_days: int = field(default_factory=lambda: int(os.environ.get("UXA_RETENTION_DAYS", "395")))
    rotation: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_ROTATION", "quarterly"))
    clustering_days: int = field(default_factory=lambda: int(os.environ.get("UXA_CLUSTERING_DAYS", "0")))
    site: str = field(default_factory=lambda: os.environ.get("UXA_SITE", "miltenyi"))
    db_path: str = ""          # default: data/uxa-<site>.sqlite
    taxonomy_path: str = ""    # default: config/sites/<site>/taxonomy.yaml
    # Whether the live connectors set in server variables (GA4_BQ_*, MOUSEFLOW_WEBSITE_ID) belong to this
    # site. True for the default site; other sites set their own ids in Setup › Connectors.
    env_connectors: bool = True

    def __post_init__(self) -> None:
        from .sites import data_dir    # UXA_DATA_DIR, the Railway volume, or ./data
        self.db_path = self.db_path or os.environ.get("UXA_DB") or str(data_dir() / f"uxa-{self.site}.sqlite")
        self.taxonomy_path = (self.taxonomy_path or os.environ.get("UXA_TAXONOMY")
                              or str(ROOT / "config" / "sites" / self.site / "taxonomy.yaml"))

    @property
    def site_dir(self) -> Path:
        return Path(self.taxonomy_path).parent

    @property
    def has_demo(self) -> bool:
        return (self.site_dir / "demo.yaml").exists()

    @property
    def using_dev_secret(self) -> bool:
        return self.secret == DEV_SECRET

    @property
    def active_clustering_days(self) -> int:
        """Rolling window for fitting persona centroids, aligned with pseudonym rotation so stale
        rotated-pseudonym profiles from earlier quarters do not distort active cluster geometry."""
        if self.clustering_days > 0:
            return self.clustering_days
        return {"monthly": 31, "quarterly": 90, "yearly": 365}.get(self.rotation, 90)


class Engine(EngineSyncMixin, EngineSettingsMixin):
    def __init__(self, settings: Settings | None = None, resolver: OrgResolver | None = None,
                 clock: Callable[[], datetime] = utc_now):
        """`clock` returns the current time (timezone-aware). Everything the engine dates (demo data,
        retention, continuity snapshots, trends) reads it, so tests can pin the analysis to one moment."""
        self.settings = s = settings or Settings()
        self.clock = clock
        if s.db_path != ":memory:":
            Path(s.db_path).parent.mkdir(parents=True, exist_ok=True)
        self.store = Store(s.db_path)
        self.base_taxonomy = site_settings.load_base(s.taxonomy_path)
        try:
            self.taxonomy = site_settings.build(self.base_taxonomy, self.store.get_kv(site_settings.KEY))
        except site_settings.SettingsError:   # overrides that no longer fit the file: fall back to the file
            self.taxonomy = Taxonomy(self.base_taxonomy)
        self.base_hypotheses = load_hypotheses(s.site_dir)
        self.pseudo = Pseudonymizer(s.secret, s.rotation)
        if resolver is None:
            resolver = IPinfoResolver() if os.environ.get("IPINFO_TOKEN") else NullResolver()
        self.pipeline = PrivacyPipeline(self.pseudo, resolver, s.retention_days,
                                        own_domain=self.taxonomy.site.get("domain"))
        self._cache: dict[str, Any] | None = None
        self._lock = threading.Lock()
        self._sync_lock = threading.Lock()
        self._sync_thread: threading.Thread | None = None
        self._mf_thread: threading.Thread | None = None
        self._link_thread: threading.Thread | None = None
        self._link_progress: dict = {}
        self._mf_progress: dict | None = None

    # ------------------------------------------------------------------ ingest

    def ingest(self, raws: Iterable[RawSession]) -> dict:
        batch = []
        stored_here = 0
        for raw in raws:
            s = self.pipeline.process(raw, now=self.clock())
            if s:
                batch.append(s)
                stored_here += 1
            if len(batch) >= 1000:
                self.store.upsert(batch)
                discovery.index_sessions(self.store, self.taxonomy, batch)
                batch = []
        self.store.upsert(batch)
        if batch:
            discovery.index_sessions(self.store, self.taxonomy, batch)
        purged = self.store.purge_older_than(self.settings.retention_days, now=self.clock())
        self._cache = None
        if stored_here >= 500:
            gc.collect()
        stats = vars(self.pipeline.stats).copy()
        self.store.audit("ingest", {"stats": stats, "purged_retention": purged})
        return {**stats, "purged_retention": purged}

    def sync(self, connector: Connector, days: int = 90) -> dict:
        until = self.clock() + timedelta(days=1)
        since = until - timedelta(days=days + 1)
        if hasattr(connector, "annotations"):
            self.store.set_annotations(connector.name, connector.annotations())
        out = self.ingest(connector.fetch(since, until))
        if getattr(connector, "raw_events", None):
            discovery.record_raw_events(self.store, connector.raw_events, source=connector.name,
                                        day=self.clock().date().isoformat())
        if hasattr(connector, "demographics"):
            self.store.set_kv("demographics", connector.demographics())
        if hasattr(connector, "sources"):
            self.store.set_kv("sources", sorted(connector.sources))
        return out

    # ------------------------------------------------------------------ demo sources & connectors

    @property
    def sources(self) -> set[str]:
        return set(self.store.get_kv("sources", ["ga4"]))

    def load_demo(self, sources: Iterable[str], visitors: Optional[int] = None) -> dict:
        """(Re)build the demo dataset as it would look with exactly these sources connected."""
        from .connectors.demo import DemoConnector, demo_resolver
        self.store.clear()
        self.store.clear_annotations()
        self.store.set_kv("demographics", None)
        self.store.set_kv("sampling", None)
        self.store.set_kv("uploads", {})              # demo data replaces anything uploaded in demo mode
        self.pipeline.stats = type(self.pipeline.stats)()
        self.pipeline.resolver = demo_resolver(self.settings.site)
        out = self.sync(DemoConnector(self.settings.site, visitors=visitors, sources=sources,
                                       now=self.clock()))
        if not self.store.get_kv("persona_registry"):
            self.backfill_continuity()
        return out

    # ------------------------------------------------------------------ analysis

    def period(self, start: Optional[date] = None, end: Optional[date] = None) -> tuple[date, date]:
        """The reporting period: by default the last 30 days up to today. Every number in one
        response belongs to this period; the comparison period has the same length right before it."""
        today = self.clock().date()
        end = min(end or today, today)
        start = start or end - timedelta(days=DEFAULT_PERIOD_DAYS - 1)
        if start > end:
            start, end = end, start
        start = max(start, today - timedelta(days=self.settings.retention_days))
        return start, end

    def parse_period(self, token: Optional[str] = None, start: Optional[date] = None,
                     end: Optional[date] = None) -> tuple[Optional[date], Optional[date], Optional[str]]:
        """A period from the app's chooser: "7d", "30d", "90d" (the last n days up to today),
        "month" (this month so far), "month:2026-11" (one calendar month), or explicit dates.
        Returns (start, end, name); name is how the chooser shows a preset."""
        today = self.clock().date()
        if token:
            if token.endswith("d") and token[:-1].isdigit():
                n = max(1, min(int(token[:-1]), self.settings.retention_days))
                return today - timedelta(days=n - 1), today, f"Last {n} days"
            if token == "month":
                return today.replace(day=1), today, "This month"
            if token.startswith("month:"):
                try:
                    first = datetime.strptime(token[6:], "%Y-%m").date()
                except ValueError:
                    raise ValueError("Give a month as month:YYYY-MM.")
                nxt = (first.replace(day=28) + timedelta(days=4)).replace(day=1)
                return first, min(nxt - timedelta(days=1), today), first.strftime("%B %Y")
            raise ValueError("Unknown period. Use 7d, 30d, 90d, month, month:YYYY-MM or from/to dates.")
        if start is None and end is None:
            return None, None, f"Last {DEFAULT_PERIOD_DAYS} days"
        return start, end, None

    def analyze(self, start: Optional[date] = None, end: Optional[date] = None, name: Optional[str] = None) -> dict[str, Any]:
        start, end = self.period(start, end)
        with self._lock:
            if self._cache is None:
                self._cache = {"base": self._analyze_base(), "periods": {}}
            views = self._cache["periods"]
            key = (start, end)
            if key in views:
                views[key] = views.pop(key)          # most recently used last
            else:
                evicted = False
                while len(views) >= PERIOD_CACHE:
                    views.pop(next(iter(views)))
                    evicted = True
                if evicted:
                    gc.collect()
                views[key] = self._analyze_period(self._cache["base"], start, end)
            result = views[key]["result"]
            # connector state (a running pull, its progress) changes without new data: always fresh
            return {**result, "period": {**result["period"], "name": name or result["period"]["label"]},
                    "connectors": self.connectors(), "pain_status": self.pain_statuses(), "tracker": self.tracker()}

    def _period_internals(self, start: Optional[date] = None, end: Optional[date] = None) -> dict:
        """Profiles and persona members of one period (internal only: nothing exposes them)."""
        self.analyze(start, end)
        with self._lock:
            return self._cache["periods"][self.period(start, end)]

    def _iter_sessions(self, since: Optional[datetime] = None):
        """Yield stored sessions without duplicating the DB in RAM: reuses the warm cache when
        available, otherwise streams from SQLite in small batches."""
        with self._lock:
            cache = self._cache
            base = cache["base"] if cache else None
        if base is not None:
            for p in base["profiles"].values():
                for s in p.sessions:
                    if since is None or s.started_at >= since:
                        yield s
            for p in (base.get("overlay_profiles") or {}).values():
                for s in p.sessions:
                    if since is None or s.started_at >= since:
                        yield s
            return
        yield from self.store.iter_for_analysis(since=since)

    def _analyze_base(self) -> dict[str, Any]:
        """Everything that needs all stored data: the behaviour groups (personas), their identity,
        continuity and drafts. Periods only change the numbers, never who the personas are."""
        k = self.settings.k_anon
        tax = self.taxonomy
        log = SuppressionLog()
        needed_types = {r.type for r in getattr(tax, "event_rules", ())} | {
            spec.split(":", 1)[0] for x in (*(t.success_events for t in tax.tasks), *(g.events for g in tax.goals)) for spec in x
        }
        drop_types = frozenset(t for t in ("scroll", "engagement") if t not in needed_types)
        strip_pv_title = not any(r.type == "pageview" and r.title for r in getattr(tax, "event_rules", ()))
        all_sessions = self.store.all_for_analysis(drop_event_types=drop_types, strip_pageview_title=strip_pv_title)
        first_day = all_sessions[0].started_at.date().isoformat() if all_sessions else None
        last_day = all_sessions[-1].started_at.date().isoformat() if all_sessions else None
        has_clicks = any(e.props.get("source") == "mouseflow" for s in all_sessions[:3000] for e in s.events)
        has_primary = any(s.source != "mouseflow" for s in all_sessions)
        mf_only = [s for s in all_sessions if s.source == "mouseflow"] if has_primary else []
        unlinked_mouseflow = len(mf_only)
        sessions = [s for s in all_sessions if s.source != "mouseflow"] if has_primary else all_sessions
        del all_sessions
        window_cutoff = (sessions[-1].started_at - timedelta(days=self.settings.active_clustering_days)) if sessions else None
        window_sessions = [s for s in sessions if s.started_at >= window_cutoff] if window_cutoff else []
        use_window = bool(window_sessions) and len(window_sessions) < len(sessions)
        session_cache: dict[str, tuple] | None = {} if use_window else None
        profiles = build_profiles(sessions, tax, session_cache=session_cache)
        clustering_profiles = build_profiles(window_sessions, tax, session_cache=session_cache) if use_window else profiles
        del sessions, window_sessions, session_cache
        if use_window and sum(1 for p in clustering_profiles.values() if p.pageviews >= 2) < max(3 * k, 10):
            clustering_profiles = profiles
        overlay_profiles = build_profiles(mf_only, tax) if mf_only else {}
        del mf_only
        plist = list(profiles.values())
        cards = self.store.get_kv("persona_cards", []) or []
        baseline = agg.struggle_baseline(list(clustering_profiles.values()), tax)
        prev_reg = self._ensure_registry_migrated(cards=cards)
        act_hids, act_cids = active_registry_identities(prev_reg)
        built = build_personas(clustering_profiles, tax, k, log, self.hypotheses, cards, baseline=baseline,
                               historical_profiles=profiles if clustering_profiles is not profiles else None,
                               active_hypothesis_ids=act_hids, active_card_ids=act_cids)
        now = self.clock()
        registry = self._apply_continuity(built, now.date())
        personas = built["personas"]
        for p in personas:
            sig = p.pop("_sig", None)
            if sig:   # aggregated content mix, used by drafting and shown nowhere per visitor
                total = sum(sig["topics"].values()) or 1
                p["content_mix"] = [{"topic": t, "share": round(v / total, 3)}
                                    for t, v in sorted(sig["topics"].items(), key=lambda kv: -kv[1])[:10]]
            if "_card" in p:
                card_h, f = p.pop("_card")
                card_sig = sig or group_signature([profiles[vid] for vid in p["_members"] if vid in profiles])
                p["team_card"] = compare_card(card_h, p, card_sig, f, tax)
            p["summary"] = summarize(p, tax)
        # drafted hypotheses for groups nothing explains (cached: drafted once per persona key)
        drafts = self.store.get_kv("drafts", {}) or {}
        used = {p["alias"] for p in personas} | {h["alias"] for h in self.hypotheses}
        existing = [f"{p['alias']}, {p['title']}" for p in personas if p["identity_source"] != "unexplained"]
        for p in personas:
            if p["identity_source"] == "unexplained":
                if p["id"] not in drafts:
                    drafts[p["id"]] = draft(p, tax, existing, used, self.settings.site)
                    used.add(drafts[p["id"]]["alias"])
                    self.store.audit("draft_created", {"key": p["id"], "drafted_by": drafts[p["id"]]["drafted_by"]})
                p["draft"] = drafts[p["id"]]
        self.store.set_kv("drafts", drafts)
        for p in personas:
            if p.get("hypothesis"):
                h = next((x for x in self.hypotheses if x["id"] == p["hypothesis"]["id"]), {})
                p["hypothesis"]["origin"] = h.get("origin", "written before looking at the data")
        engaged = {p.visitor_id for p in plist if p.pageviews >= 2}
        has_survey = any(p.declared for p in plist)
        del plist
        gc.collect()
        return {
            "now": now, "profiles": profiles, "overlay_profiles": overlay_profiles,
            "unlinked_mouseflow": unlinked_mouseflow, "has_primary": has_primary,
            "personas": personas, "built": built,
            "registry": registry, "log": log, "cards": cards, "engaged": engaged,
            "annotations": self._annotations(),
            "demographics": self.store.get_kv("demographics"),
            "has_clicks": has_clicks,
            "has_survey": has_survey,
            "first_day": first_day,
            "last_day": last_day,
        }

    def _analyze_period(self, base: dict, start: date, end: date) -> dict[str, Any]:
        k = self.settings.k_anon
        tax = self.taxonomy
        log = SuppressionLog()
        _, cur_start, cur_end = period_bounds(start, end)
        sessions = [s for p in base["profiles"].values() for s in p.sessions if cur_start <= s.started_at < cur_end]
        profiles = build_profiles(sessions, tax, session_cache=base.get("session_cache"))
        ov_sessions = [s for p in (base.get("overlay_profiles") or {}).values() for s in p.sessions if cur_start <= s.started_at < cur_end]
        ov_plist = list(build_profiles(ov_sessions, tax, session_cache=base.get("session_cache")).values()) if ov_sessions else None
        plist = list(profiles.values())
        full = base["profiles"]
        annotations, demographics, has_clicks = base["annotations"], base["demographics"], base["has_clicks"]
        has_orgs = any(p.org for p in plist)
        baseline = agg.struggle_baseline(plist, tax)
        period = {"start": start, "end": end}
        personas = copy.deepcopy(base["personas"])
        persona_of = {v: (p["id"], p["alias"]) for p in personas for v in p["_members"]}
        unlinked_n = len(ov_sessions)
        unlinked_mode = "overlay" if (base.get("has_primary") and base.get("unlinked_mouseflow")) else None
        result: dict[str, Any] = {
            "generated_at": base["now"].isoformat(),
            "site": tax.site if self.data_mode == "demo" else
                    {**tax.site, "name": str(tax.site.get("name", "")).replace(" (synthetic demo data)", "")},
            "data_mode": self.data_mode,
            "has_demo": self.settings.has_demo,
            "k_anonymity": k,
            "sampling": self.store.get_kv("sampling"),
            "period": period_info(start, end, base["first_day"], base["last_day"], self.clock().date()),
            "available": {"organizations": has_orgs, "click_signals": has_clicks,
                          "demographics": bool(demographics), "survey": base["has_survey"],
                          **({"unlinked_mouseflow_sessions": unlinked_n, "unlinked_mouseflow_mode": unlinked_mode} if unlinked_mode else {})},
            **self._view(plist, list(full.values()), tax, k, log, annotations, demographics, has_clicks,
                         personas=personas, baseline=baseline, persona_of=persona_of, overlay_profiles=ov_plist, **period),
            "unsupported_hypotheses": base["built"]["unsupported"],
            "cards": {**base["built"]["cards"], "uploaded": len(base["cards"])},
            "organizations": org_stats(profiles, tax, k, log) if has_orgs else {"coverage": 0, "organizations": []},
            "snapshots": base["registry"]["snapshots"],
            "sync": self.sync_status(),
            "ai_drafts": ai_enabled(),
        }
        change = {r["id"]: r for r in result["trends"]["personas"]}
        engaged = [v for v in base["engaged"] if v in profiles]
        members_by_persona: dict[str, set] = {}
        active, inactive, dormant_inactive = [], [], []
        period_days = result["period"]["days"]
        window_days = self.settings.active_clustering_days
        for p in personas:
            ids = p.pop("_members")
            role_key, role_tasks = p.pop("_role_key", None), p.pop("_role_tasks", set())
            mem = [profiles[v] for v in ids if v in profiles]
            p["trend"] = {"weekly": change[p["id"]]["weekly"], "change": change[p["id"]]["change"],
                          "week_trend": change[p["id"]]["week_trend"]}
            p["visitors"] = len(mem)
            p["share"] = round(len(mem) / len(engaged), 3) if engaged else 0
            if len(mem) < k:
                inactive.append({"id": p["id"], "alias": p["alias"], "title": p["title"]})
                hist = [
                    {"date": h["date"],
                     "visitors": h["visitors"] if isinstance(h.get("visitors"), int) and h["visitors"] >= k else None,
                     "share": h.get("share")}
                    for h in ((p.get("continuity") or {}).get("history") or [])
                ]
                last_h = hist[-1] if hist else {}
                pm = p.get("metrics") or {}
                dormant_inactive.append({
                    "id": p["id"],
                    "alias": p["alias"],
                    "title": p["title"],
                    "name": p.get("name") or f"{p['alias']}, {p['title']}",
                    "identity_source": p.get("identity_source", "assumption"),
                    "status": "low_in_period",
                    "status_label": f"< {k} in period",
                    "status_detail": (f"Active in the {window_days}-day rolling window, but fewer than {k} "
                                      f"visitors appeared in this {period_days}-day period."),
                    "role": p.get("role"),
                    "icon": p.get("icon", "user"),
                    "group": p.get("group"),
                    "first_seen": (p.get("continuity") or {}).get("first_seen"),
                    "last_seen": last_h.get("date"),
                    "last_visitors": last_h.get("visitors"),
                    "last_share": last_h.get("share"),
                    "history": hist,
                    "summary": p.get("summary"),
                    "top_jobs": list(p.get("jobs") or [])[:3],
                    "top_pains": [x["statement"] for x in (p.get("pains") or [])[:2]],
                    "metrics": {mk: pm.get(mk) for mk in ("conversion_rate", "task_success_rate",
                                                          "friction_per_session", "pages_per_session")},
                    "overlaps_with": None,
                    "overlaps_persona": None,
                    "can_expand_period": period_days < window_days,
                })
                continue
            members_by_persona[p["id"]] = {m.visitor_id for m in mem}
            view = self._view(mem, [full[v] for v in ids if v in full], tax, k, log, annotations, demographics,
                              has_clicks, baseline=baseline, role=role_key, persona_of=persona_of, **period)
            mark_core(view["tasks"], role_tasks)
            job_fits = {j.id for j in tax.jobs if (role_key and role_key in j.roles) or (set(j.task_ids) & role_tasks)}
            mark_core(view["jobs"], job_fits)
            mark_core(view["needs"]["content_needs"], tax.role_needs(role_key), key="label")
            p.update({key: view[key] for key in ("who", "tasks", "pains", "needs", "journey_map", "metrics",
                                                 "trends", "insights", "marketing")})
            p["jtbd"] = view["jobs"]
            p["journey"] = view["journeys"]
            p["goals"] = [{"task": t["label"], "visitors": t["visitors"], "success_rate": t["success_rate"]}
                          for t in sorted(view["tasks"], key=lambda t: -t["visitors"])[:5]]
            p["jobs"] = [t["job"]["text"] for t in core(view["tasks"])[:3]]
            p["jobs_also_seen"] = [{"label": t["label"], "share": t["share"]}
                                   for t in sorted(view["tasks"], key=lambda t: -t["visitors"]) if not t["core"]][:3]
            p["voice"] = persona_voice(mem, k)
            if demographics:
                p["demographics_estimate"] = _estimate_demographics(mem, demographics, k)
            p["summary"] = summarize(p, tax)
            active.append(p)
        personas = active
        result["personas"] = personas
        result["inactive_personas"] = inactive
        faded_list = faded(base["registry"], base["now"].date(), {p["id"] for p in base["personas"]}, k_anon=k)
        result["faded_personas"] = faded_list
        result["dormant_personas"] = self._dormant_personas(
            dormant_inactive, faded_list, base["built"]["unsupported"], personas, tax
        )
        result["groups"] = _persona_groups(personas)
        p_by_id = {p["id"]: p for p in personas}
        for g in result["groups"]:
            gids: set = set().union(*(members_by_persona[pid] for pid in g["personas"] if pid in members_by_persona)) if g["personas"] else set()
            members_by_persona[f"group:{g['id']}"] = gids
            if len(g["personas"]) == 1 and g["personas"][0] in p_by_id:
                solo = p_by_id[g["personas"][0]]
                g.update({key: solo[key] for key in ("who", "tasks", "jtbd", "pains", "needs", "journey_map",
                                                     "metrics", "trends", "insights", "marketing", "journey") if key in solo})
            else:
                gmem = [profiles[v] for v in gids if v in profiles]
                if len(gmem) >= k:
                    gview = self._view(gmem, [full[v] for v in gids if v in full], tax, k, log, annotations,
                                       demographics, has_clicks, baseline=baseline, persona_of=persona_of, **period)
                    g.update({key: gview[key] for key in ("who", "tasks", "pains", "needs", "journey_map",
                                                          "metrics", "trends", "insights", "marketing")})
                    g["jtbd"] = gview["jobs"]
                    g["journey"] = gview["journeys"]
        result["insights"] = headline_insights({**result, "personas": personas})
        result["assumptions"] = _assumption_register(result, has_clicks)
        result["connectors"] = self.connectors()
        blog = base["log"]
        by_dim = blog.by_dimension + log.by_dimension
        result["privacy"] = {
            "k_anonymity": k,
            "cells_suppressed": blog.cells_suppressed + log.cells_suppressed,
            "suppressed_by_dimension": dict(by_dim),
            "pseudonym_rotation": self.settings.rotation,
            "retention_days": self.settings.retention_days,
            "using_dev_secret": self.settings.using_dev_secret,
            "ingest": vars(self.pipeline.stats),
            "declared_coverage": round(sum(1 for p in plist if p.declared) / len(plist), 3) if plist else 0,
            "sources": sorted(self.sources),
        }
        return {"result": result, "profiles": profiles, "members": members_by_persona, "overlay_profiles": ov_plist}

    def _dormant_personas(self, dormant_inactive: list[dict], faded_list: list[dict],
                          unsupported: list[dict], active_personas: list[dict], tax: Taxonomy) -> list[dict]:
        """Unify low-in-period, faded, absorbed, and unmatched personas into one k-anonymous lifecycle list."""
        out = list(dormant_inactive)
        seen_keys = {(str(d["alias"]).lower(), str(d["title"]).lower()) for d in out}
        active_by_id = {p["id"]: p for p in active_personas}
        unsup_by_key = {(str(u["alias"]).lower(), str(u["title"]).lower()): u for u in unsupported}
        h_by_id = {h["id"]: h for h in self.hypotheses}

        for f in faded_list:
            key = (str(f["alias"]).lower(), str(f["title"]).lower())
            u = unsup_by_key.get(key)
            ov_id = u.get("overlaps_persona") if u and u.get("overlaps_persona") in active_by_id else None
            item = {
                "id": f["key"],
                "alias": f["alias"],
                "title": f["title"],
                "name": f"{f['alias']}, {f['title']}",
                "identity_source": f.get("identity_source", "assumption"),
                "status": "faded",
                "status_label": "Faded",
                "status_detail": "No longer forms a separate cohort in the active window; preserved with its last k-anonymous snapshot.",
                "role": f.get("role"),
                "icon": f.get("icon", "user"),
                "group": f.get("group"),
                "first_seen": f.get("first_seen"),
                "last_seen": f.get("last_seen"),
                "last_visitors": f.get("last_visitors"),
                "last_share": f.get("last_share"),
                "history": list(f.get("history") or []),
                "summary": f.get("summary") or (u.get("summary") if u else None),
                "top_jobs": list(f.get("top_jobs") or []),
                "top_pains": list(f.get("top_pains") or []),
                "metrics": f.get("metrics"),
                "overlaps_with": u.get("overlaps_with") if ov_id else None,
                "overlaps_persona": ov_id,
                "can_expand_period": False,
            }
            if u:
                item["rationale"] = u.get("rationale")
                item["validate"] = u.get("validate")
                item["observed_visitors"] = u.get("observed_visitors", 0)
                item["observed_share"] = u.get("observed_share", 0.0)
                item["topic_visitors"] = u.get("topic_visitors", 0)
            out.append(item)
            seen_keys.add(key)

        for u in unsupported:
            key = (str(u["alias"]).lower(), str(u["title"]).lower())
            if key in seen_keys:
                continue
            h_def = h_by_id.get(u["id"]) or {}
            role_key = h_def.get("role")
            role_label = tax.roles.get(role_key) if role_key else None
            icon = tax.role_icons.get(role_label, "user")
            group = tax.role_groups.get(role_label, {"id": "other", "label": "Other visitors", "color": 4, "icon": "users"})
            ov_id = u.get("overlaps_persona") if u.get("overlaps_persona") in active_by_id else None
            if ov_id and (u.get("observed_visitors") or u.get("topic_visitors") or (u.get("best_fit") or 0) >= 0.25):
                status = "absorbed"
                status_label = f"Overlaps {active_by_id[ov_id]['alias']}"
                status_detail = f"Behaviour overlaps with {u['overlaps_with']}; kept unified to avoid redundant persona variations."
            else:
                status = "unmatched"
                status_label = "No group yet"
                status_detail = "Written hypothesis without enough distinct visitors in this window to form a separate cohort."
            out.append({
                "id": f"hyp:{u['id']}",
                "alias": u["alias"],
                "title": u["title"],
                "name": f"{u['alias']}, {u['title']}",
                "identity_source": "assumption",
                "status": status,
                "status_label": status_label,
                "status_detail": status_detail,
                "role": role_label,
                "icon": icon,
                "group": group,
                "first_seen": None,
                "last_seen": None,
                "last_visitors": None,
                "last_share": u.get("observed_share") or None,
                "history": [],
                "summary": u.get("summary"),
                "rationale": u.get("rationale"),
                "validate": u.get("validate"),
                "observed_visitors": u.get("observed_visitors", 0),
                "observed_share": u.get("observed_share", 0.0),
                "topic_visitors": u.get("topic_visitors", 0),
                "top_jobs": [],
                "top_pains": [],
                "metrics": None,
                "overlaps_with": u.get("overlaps_with") if ov_id else None,
                "overlaps_persona": ov_id,
                "can_expand_period": False,
            })
            seen_keys.add(key)

        priority = {"low_in_period": 0, "faded": 1, "absorbed": 2, "unmatched": 3}
        out.sort(key=lambda d: (priority.get(d["status"], 9), -(d.get("last_share") or 0.0), str(d["alias"])))
        return out

    def _view(self, plist: list[Profile], history: list[Profile], tax: Taxonomy, k: int, log: SuppressionLog,
              annotations: list, demographics: Optional[dict], has_clicks: bool, personas: Optional[list] = None,
              baseline: Optional[float] = None, role: Optional[str] = None,
              start: Optional[date] = None, end: Optional[date] = None,
              persona_of: Optional[dict] = None, overlay_profiles: Optional[list[Profile]] = None) -> dict:
        """Everything a tab needs, for any set of visitors (the whole site or one persona).
        `plist` holds the visitors' profiles built from the period's visits only; `history` the same
        visitors over all stored data, which the trends need for the weekly series and the comparison period."""
        who = agg.who_stats(plist, tax, k, log)
        if demographics and personas is not None:
            for dim, key in (("gender", "gender"), ("age", "age_band")):
                vals = demographics["site"].get(dim, {})
                total = sum(vals.values())
                if total:
                    who[key] = {"n": total, "coverage": None, "basis": "google",
                                "values": [{"label": v, "visitors": c, "share": round(c / total, 3)}
                                           for v, c in sorted(vals.items(), key=lambda kv: -kv[1])]}
        view = {
            "metrics": agg.metric_stats(plist, k),
            "who": who,
            "tasks": agg.task_stats(plist, tax, k, log, role=role),
            "jobs": jtbd.job_stats(plist, tax, k, log, role=role),
            "pains": agg.pain_stats(plist, tax, k, log, overlay_profiles=overlay_profiles),
            "needs": agg.need_stats(plist, k, log, tax=tax),
            "journeys": agg.journey_stats(plist, k, log),
            "journey_map": agg.journey_map(plist, tax, k, log, baseline),
            "trends": trend_stats({p.visitor_id: p for p in history}, tax, k, personas or [], annotations,
                                  now=self.clock(), start=start, end=end),
            "marketing": marketing_stats(plist, tax, k, log, persona_of or {}),
        }
        _annotate(view, has_clicks)
        view["insights"] = headline_insights({**view, "personas": personas or [], "organizations": {}})
        return view

    # ------------------------------------------------------------------ data subject rights

    def _candidate_ids(self, source: str, raw_visitor_id: str) -> list[str]:
        """All pseudonyms a raw id may have had inside the retention window."""
        now = self.clock()
        ids, d = set(), 0
        while d <= self.settings.retention_days + 31:
            ids.add(self.pseudo("v", f"{source}:{raw_visitor_id}", now - timedelta(days=d)))
            d += 15
        return list(ids)

    def dsar_export(self, source: str, raw_visitor_id: str) -> dict:
        sessions = self.store.by_visitor(self._candidate_ids(source, raw_visitor_id))
        self.store.audit("dsar_export", {"source": source, "sessions": len(sessions)})
        return {"sessions": [s.to_dict() for s in sessions],
                "note": "Pseudonymous data held about this identifier. IP addresses and user agents are never stored."}

    def dsar_erase(self, source: str, raw_visitor_id: str) -> dict:
        n = self.store.delete_visitors(self._candidate_ids(source, raw_visitor_id))
        self._cache = None
        self.store.audit("dsar_erase", {"source": source, "sessions_deleted": n})
        return {"sessions_deleted": n}

    def ropa(self) -> dict:
        return record_of_processing(self.settings, self.taxonomy)

