"""Wires connectors -> privacy pipeline -> store -> analysis."""
from __future__ import annotations

import os
import threading
from collections import Counter
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable, Optional

from .analysis import aggregate as agg
from .analysis.confidence import CAUSE_CAP, SIGNAL_RELIABILITY, claim
from .analysis.hypotheses import compare_card, group_signature, load_hypotheses
from .analysis.insights import headline_insights
from .analysis.organizations import org_stats
from .analysis.personas import build_personas
from .analysis.profiles import Profile, build_profiles
from .analysis.trends import trend_stats
from .connectors.base import Connector
from .connectors.registry import connector_status
from .enrichment.firmographics import IPinfoResolver, NullResolver, OrgResolver
from .model import RawSession
from .privacy.core import Pseudonymizer
from .privacy.pipeline import PrivacyPipeline
from .privacy.policy import SuppressionLog
from .privacy.ropa import record_of_processing
from .store import Store
from .taxonomy import Taxonomy

ROOT = Path(__file__).resolve().parent.parent
DEV_SECRET = "dev-only-secret-change-me-0000"


@dataclass
class Settings:
    secret: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_SECRET", DEV_SECRET))
    k_anon: int = field(default_factory=lambda: int(os.environ.get("UXA_K_ANON", "5")))
    retention_days: int = field(default_factory=lambda: int(os.environ.get("UXA_RETENTION_DAYS", "395")))
    rotation: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_ROTATION", "quarterly"))
    site: str = field(default_factory=lambda: os.environ.get("UXA_SITE", "miltenyi"))
    db_path: str = ""          # default: data/uxa-<site>.sqlite
    taxonomy_path: str = ""    # default: config/sites/<site>/taxonomy.yaml

    def __post_init__(self) -> None:
        self.db_path = self.db_path or os.environ.get("UXA_DB") or str(ROOT / "data" / f"uxa-{self.site}.sqlite")
        self.taxonomy_path = (self.taxonomy_path or os.environ.get("UXA_TAXONOMY")
                              or str(ROOT / "config" / "sites" / self.site / "taxonomy.yaml"))

    @property
    def site_dir(self) -> Path:
        return Path(self.taxonomy_path).parent

    @property
    def using_dev_secret(self) -> bool:
        return self.secret == DEV_SECRET


class Engine:
    def __init__(self, settings: Settings | None = None, resolver: OrgResolver | None = None):
        self.settings = s = settings or Settings()
        if s.db_path != ":memory:":
            Path(s.db_path).parent.mkdir(parents=True, exist_ok=True)
        self.store = Store(s.db_path)
        self.taxonomy = Taxonomy.load(s.taxonomy_path)
        self.hypotheses = load_hypotheses(s.site_dir)
        self.pseudo = Pseudonymizer(s.secret, s.rotation)
        if resolver is None:
            resolver = IPinfoResolver() if os.environ.get("IPINFO_TOKEN") else NullResolver()
        self.pipeline = PrivacyPipeline(self.pseudo, resolver, s.retention_days,
                                        own_domain=self.taxonomy.site.get("domain"))
        self._cache: dict[str, Any] | None = None
        self._lock = threading.Lock()

    # ------------------------------------------------------------------ ingest

    def ingest(self, raws: Iterable[RawSession]) -> dict:
        batch = []
        for raw in raws:
            s = self.pipeline.process(raw)
            if s:
                batch.append(s)
            if len(batch) >= 1000:
                self.store.upsert(batch)
                batch = []
        self.store.upsert(batch)
        purged = self.store.purge_older_than(self.settings.retention_days)
        self._cache = None
        stats = vars(self.pipeline.stats).copy()
        self.store.audit("ingest", {"stats": stats, "purged_retention": purged})
        return {**stats, "purged_retention": purged}

    def sync(self, connector: Connector, days: int = 90) -> dict:
        until = datetime.now(timezone.utc) + timedelta(days=1)
        since = until - timedelta(days=days + 1)
        if hasattr(connector, "annotations"):
            self.store.set_annotations(connector.name, connector.annotations())
        out = self.ingest(connector.fetch(since, until))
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
        self.pipeline.stats = type(self.pipeline.stats)()
        self.pipeline.resolver = demo_resolver(self.settings.site)
        return self.sync(DemoConnector(self.settings.site, visitors=visitors, sources=sources))

    def set_source(self, source: str, enabled: bool) -> dict:
        from .connectors.demo import ALL_SOURCES
        if source not in ALL_SOURCES or source == "ga4":
            raise ValueError(f"{source} cannot be toggled with demo data")
        src = self.sources | {"ga4"}
        src = src | {source} if enabled else src - {source}
        self.store.audit("connector", {"source": source, "enabled": enabled, "mode": "demo"})
        return self.load_demo(src)

    def connectors(self) -> list[dict]:
        return connector_status(self.sources, len(self.store.get_kv("persona_cards", []) or []))

    def set_cards(self, cards: list[dict]) -> None:
        self.store.set_kv("persona_cards", cards)
        self.store.audit("persona_cards", {"count": len(cards)})
        self._cache = None

    # ------------------------------------------------------------------ analysis

    def analyze(self) -> dict[str, Any]:
        with self._lock:
            if self._cache is not None:
                return self._cache
            self._cache = self._analyze()
            return self._cache

    def _analyze(self) -> dict[str, Any]:
        k = self.settings.k_anon
        tax = self.taxonomy
        log = SuppressionLog()
        sessions = self.store.all()
        profiles = build_profiles(sessions, tax)
        plist = list(profiles.values())
        annotations = self.store.annotations()
        demographics = self.store.get_kv("demographics")
        has_clicks = any(e.props.get("source") == "mouseflow" for s in sessions[:3000] for e in s.events)
        has_orgs = any(p.org for p in plist)
        has_survey = any(p.declared for p in plist)
        cards = self.store.get_kv("persona_cards", []) or []

        built = build_personas(profiles, tax, k, log, self.hypotheses, cards)
        personas = built["personas"]
        result: dict[str, Any] = {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "site": tax.site,
            "k_anonymity": k,
            "available": {"organizations": has_orgs, "click_signals": has_clicks,
                          "demographics": bool(demographics), "survey": has_survey},
            **self._view(plist, tax, k, log, annotations, demographics, has_clicks, personas=personas),
            "personas": personas,
            "unsupported_hypotheses": built["unsupported"],
            "cards": {**built["cards"], "uploaded": len(cards)},
            "organizations": org_stats(profiles, tax, k, log) if has_orgs else {"coverage": 0, "organizations": []},
        }
        change = {r["id"]: r for r in result["trends"]["personas"]}
        for p in personas:
            members = {vid: profiles[vid] for vid in p.pop("_members")}
            p.pop("_sig", None)
            p["trend"] = {"weekly": change[p["id"]]["weekly"], "change": change[p["id"]]["change"]}
            view = self._view(list(members.values()), tax, k, log, annotations, demographics, has_clicks)
            p["trends"] = view["trends"]
            p["insights"] = view["insights"]
            p["journey_map"] = view["journey_map"]
            p["tasks"], p["pains"] = view["tasks"], view["pains"]
            if demographics:
                p["demographics_estimate"] = _estimate_demographics(members.values(), demographics, k)
            if "_card" in p:
                card_h, f = p.pop("_card")
                p["team_card"] = compare_card(card_h, p, group_signature(list(members.values())), f, tax)
        result["groups"] = _persona_groups(personas)
        result["insights"] = headline_insights({**result, "personas": personas})
        result["assumptions"] = _assumption_register(result, has_clicks)
        result["connectors"] = self.connectors()
        result["privacy"] = {
            "k_anonymity": k,
            "cells_suppressed": log.cells_suppressed,
            "suppressed_by_dimension": dict(log.by_dimension),
            "pseudonym_rotation": self.settings.rotation,
            "retention_days": self.settings.retention_days,
            "using_dev_secret": self.settings.using_dev_secret,
            "ingest": vars(self.pipeline.stats),
            "declared_coverage": round(sum(1 for p in plist if p.declared) / len(plist), 3) if plist else 0,
            "sources": sorted(self.sources),
        }
        return result

    def _view(self, plist: list[Profile], tax: Taxonomy, k: int, log: SuppressionLog, annotations: list,
              demographics: Optional[dict], has_clicks: bool, personas: Optional[list] = None) -> dict:
        """Everything a tab needs, for any set of visitors (the whole site or one persona)."""
        profiles = {p.visitor_id: p for p in plist}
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
            "tasks": agg.task_stats(plist, tax, k, log),
            "pains": agg.pain_stats(plist, tax, k, log),
            "needs": agg.need_stats(plist, k, log),
            "journeys": agg.journey_stats(plist, k, log),
            "journey_map": agg.journey_map(plist, tax, k, log),
            "trends": trend_stats(profiles, tax, k, personas or [], annotations),
        }
        _annotate(view, has_clicks)
        view["insights"] = headline_insights({**view, "personas": personas or [], "organizations": {}})
        return view

    # ------------------------------------------------------------------ data subject rights

    def _candidate_ids(self, source: str, raw_visitor_id: str) -> list[str]:
        """All pseudonyms a raw id may have had inside the retention window."""
        now = datetime.now(timezone.utc)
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


# ---------------------------------------------------------------------- helpers

def _annotate(view: dict, has_clicks: bool) -> None:
    """Attach evidence labels to tasks, pains, journey stages and trend links."""
    for t in view["tasks"]:
        t["claims"] = {
            "success": claim("derived", 0.7, why="A task counts as attempted when someone opens one of its start pages, "
                                                 "and as successful when its success page or key event follows in the same visit.",
                             validate="Check the task rules in taxonomy.yaml with the product team."),
            "job": claim("assumption", 0.4 + min(0.2, t["visitors"] / 2000),
                         why="The job statement is a hypothesis written for this task; the situation comes from the "
                             "most common channel.", validate="Jobs-to-be-done interviews.", improve_with=["survey"]),
        }
    for p in view["pains"]:
        rel = SIGNAL_RELIABILITY.get(p["signal"], 0.5)
        how = "measured by Mouseflow" if p["basis"] == "measured" else f"derived from GA4: {p.get('rule') or 'rule'}"
        p["claims"] = {
            "signal": claim(p["basis"], rel, why=f"The signal is {how}."),
            "cause": claim("assumption", min(CAUSE_CAP, rel), why="Why people struggle here is our interpretation of the signal.",
                           validate="Watch 5 session recordings or run a quick usability test on this page.",
                           improve_with=["mouseflow", "support"]),
        }
    feel = 0.65 if has_clicks else 0.4
    for st in view["journey_map"]["stages"]:
        st["claims"] = {"feeling": claim("assumption", feel,
                                         why=("Based on click-level friction (Mouseflow) and GA4 behaviour per page." if has_clicks else
                                              "Based only on indirect GA4 signals (going back, unsent forms, reworded searches). "
                                              "Connect a session analytics tool to measure friction directly."),
                                         validate="Usability test of this stage with 5 people.", improve_with=["mouseflow"]),
                        "stage": claim("derived", 0.7, why="Pages are assigned to stages in taxonomy.yaml.")}
    for p in view["trends"]["pains"]:
        if p.get("linked_event"):
            ratio = p["linked_event"]["ratio"]
            p["linked_event"]["claim"] = claim(
                "assumption", 0.45 + (0.15 if ratio > 2 or ratio < 0.5 else 0),
                why=f"Before this event {round(100 * p['linked_event']['before'])}% of visitors on the page hit the problem, "
                    f"afterwards {round(100 * p['linked_event']['after'])}% (z = {p['linked_event']['z']}). "
                    "Timing matches; cause is not proven.",
                validate="Compare with release notes or run an A/B check.")
    view["needs"]["claim"] = claim(
        "derived" if view["needs"].get("content_gaps_basis") == "derived" else "measured",
        0.55 if view["needs"].get("content_gaps_basis") == "derived" else 0.85,
        why=("GA4 does not record search result counts. A search counts as a gap when at least half of the people "
             "who used it reworded it within a minute or left the site." if view["needs"].get("content_gaps_basis") == "derived"
             else "Searches that returned no results."),
        improve_with=["search_console"])


def _estimate_demographics(members: Iterable[Profile], demo: dict, k: int) -> Optional[dict]:
    """Mix Google's per-page age/gender by how often this group views each page."""
    views: Counter = Counter()
    for p in members:
        for s in p.sessions:
            for e in s.pageviews:
                views[e.url.split("?")[0]] += 1
    out = {}
    for dim in ("gender", "age"):
        mix: Counter = Counter()
        weight = 0
        for path, n in views.items():
            dist = demo["pages"].get(path, {}).get(dim)
            total = sum(dist.values()) if dist else 0
            if total >= k:
                weight += n
                for val, c in dist.items():
                    mix[val] += n * c / total
        if weight:
            out[dim] = [{"label": v, "share": round(c / weight, 3)} for v, c in mix.most_common()]
    if not out:
        return None
    out["claim"] = claim("assumption", 0.35, why="Estimated from Google's age and gender for the pages this group reads. "
                                                 "Google only knows about half of visitors, and page audiences overlap.",
                         validate="Ask in an optional survey.", improve_with=["survey"])
    return out


def _persona_groups(personas: list[dict]) -> list[dict]:
    groups: dict[str, dict] = {}
    for p in personas:
        g = groups.setdefault(p["group"]["id"], {**p["group"], "personas": [], "visitors": 0, "share": 0.0})
        g["personas"].append(p["id"])
        g["visitors"] += p["visitors"]
        g["share"] = round(g["share"] + p["share"], 3)
    return sorted(groups.values(), key=lambda g: g["color"])


def _assumption_register(r: dict, has_clicks: bool) -> list[dict]:
    """Every interpretation the dashboard makes, with its confidence and how to check it."""
    out: list[dict] = []

    def add(area: str, subject: str, subject_id: Optional[str], text: str, c: dict) -> None:
        out.append({"id": f"a{len(out) + 1}", "area": area, "subject": subject, "persona": subject_id,
                    "claim": text, **c})

    for p in r["personas"]:
        c = p["claims"]
        who = f"{p['alias']}, {p['title']}"
        add("persona", who, p["id"], f"This behaviour group is “{p['name']}” ({p['role'] or 'unknown role'}).", c["identity"])
        add("persona", who, p["id"], f"In purchases, {p['alias']} mostly acts as "
            f"{next((v['label'] for v in p['who']['buying_role']['values']), 'unknown')}.", c["buying_role"])
        if p["jobs"]:
            add("job", who, p["id"], p["jobs"][0], c["jobs"])
        if p["needs"]["content_needs"]:
            add("need", who, p["id"], f"{p['alias']} needs to " + "; ".join(n["label"] for n in p["needs"]["content_needs"][:3]) + ".",
                c["needs"])
        if p.get("demographics_estimate") and p["demographics_estimate"].get("age"):
            d = p["demographics_estimate"]
            add("demographics", who, p["id"], f"Most likely aged {d['age'][0]['label']}"
                + (f", {d['gender'][0]['label']} slightly more often" if d.get("gender") else "") + ".", d["claim"])
    for h in r["unsupported_hypotheses"]:
        add("persona", f"{h['alias']}, {h['title']}", None,
            f"Hypothesis “{h['title']}” is not supported as a separate group"
            + (f": its behaviour overlaps with {h['overlaps_with']} (fit {h['best_fit']:.2f}), who fits that group better."
               if h.get("overlaps_with") else f" (best fit {h['best_fit']:.2f})."),
            claim("assumption", 0.2, why=h.get("rationale") or "", validate=h.get("validate") or "",
                  improve_with=["persona_cards", "crm"]))
    for st in r["journey_map"]["stages"]:
        add("journey", st["stage"].capitalize(), None, f"The {st['stage']} stage feels {st['feeling']}.", st["claims"]["feeling"])
    for p in r["pains"][:6]:
        add("pain", p["where"], None, p["statement"], p["claims"]["cause"])
    for p in r["trends"]["pains"]:
        ev = p.get("linked_event")
        if ev and ev.get("claim"):
            add("trend", p["where"], None, f"The change in “{p['signal_label'].split(' (')[0].lower()}” is related to "
                f"“{ev['label']}”.", ev["claim"])
    if r["needs"].get("content_gaps"):
        add("need", "Site search", None, "People don't find what they search for: "
            + ", ".join(f"“{g['query']}”" for g in r["needs"]["content_gaps"][:4]) + ".", r["needs"]["claim"])
    if r["tasks"]:
        add("job", "All tasks", None, "Task attempts and success follow the rules defined per task.", r["tasks"][0]["claims"]["success"])
    order = {"low": 0, "medium": 1, "high": 2}
    return sorted(out, key=lambda a: (order.get(a.get("confidence"), 3), a["area"]))
