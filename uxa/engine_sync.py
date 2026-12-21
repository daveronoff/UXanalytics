"""Upload, Google Drive link-import, Mouseflow live API, daily sync, and continuity methods for Engine."""
from __future__ import annotations

import gc
import os
import re
import threading
from datetime import date, datetime, timedelta, timezone
from typing import Any, Callable, Iterable, Optional

from .analysis.continuity import active_registry_identities, faded, fingerprint, hypothesis_fingerprint, migrate_registry, update_registry
from .analysis import briefing
from .analysis.drafting import ai_enabled, draft
from .analysis.hypotheses import compare_card, group_signature, load_hypotheses
from .analysis.personas import build_personas, summarize
from .analysis.profiles import build_profiles
from .connectors.registry import connector_status
from .engine_helpers import _next_run
from .enrichment.firmographics import IPinfoResolver, NullResolver
from .model import RawSession
from .privacy.policy import SuppressionLog


class EngineSyncMixin:
    @property
    def data_mode(self) -> str:
        """"demo" (synthetic visitors) or "uploaded" (visits from files the user uploaded)."""
        default = "demo" if self.settings.has_demo else "uploaded"   # a site without demo data starts empty
        return self.store.get_kv("data_mode", default) or default

    def uploads(self) -> dict[str, list[dict]]:
        return self.store.get_kv("uploads", {}) or {}

    def _start_own_data(self) -> None:
        """The first uploaded visits replace the demo data, so synthetic and real visitors never mix."""
        if self.data_mode == "uploaded":
            return
        self.store.clear()
        self.store.clear_annotations()
        self.store.set_kv("demographics", None)
        self.store.set_kv("sampling", None)
        self.store.set_kv("persona_registry", None)
        self.store.set_kv("uploads", {})
        self.store.set_kv("data_mode", "uploaded")
        self.pipeline.stats = type(self.pipeline.stats)()
        self.pipeline.resolver = IPinfoResolver() if os.environ.get("IPINFO_TOKEN") else NullResolver()

    def _attach_to_ga4(self, client_id: str, at: datetime, change, max_gap: timedelta) -> bool:
        """Find the GA4 visit of this client id closest to `at` (via the same keyed pseudonym the
        pipeline gave it), apply `change` to it and store it again."""
        vid = self.pseudo("v", f"ga4:{client_id}", at)
        sessions = [s for s in self.store.by_visitor([vid]) if s.source == "ga4"]
        if not sessions:
            return False
        target = min(sessions, key=lambda s: abs((s.started_at - at).total_seconds()))
        if abs(target.started_at - at) > max_gap:
            return False
        change(target)
        self.store.upsert([target])
        return True

    def upload(self, connector_id: str, path: Any, filename: str) -> dict:
        """Read one export file for a connector. Raises UploadError with a readable message.
        For GA4, `path` may also be rows streamed from a download (see import_link)."""
        from .connectors import uploads as up
        from .enrichment.derived import derive_signals
        from .privacy.policy import filter_declared

        if connector_id not in up.UPLOADS:
            raise up.UploadError(up.NO_UPLOAD.get(connector_id, f"{connector_id} has no file upload."))
        kind = up.UPLOADS[connector_id]["kind"]
        summary: dict[str, Any] = {}
        first_own = self.data_mode != "uploaded"

        def ingest_counts(raws) -> dict:          # this upload only (pipeline stats are cumulative)
            before = {k: v for k, v in vars(self.pipeline.stats).items() if isinstance(v, int)}
            after = self.ingest(raws)
            return {k: after.get(k, 0) - before.get(k, 0) for k in before}

        if connector_id == "ga4_demographics":
            table = up.demographics_table(path)
            self.store.set_kv("demographics", up.merge_demographics(
                self.store.get_kv("demographics") if not first_own or self.uploads().get(connector_id) else None, table))
            summary = {"dimensions": sorted(table["site"]), "pages": len(table["pages"])}
        elif connector_id == "survey":
            if first_own:
                raise up.UploadError("Upload your GA4 export first: survey answers are joined to GA4 visits "
                                     "through the GA client id.")
            matched = unmatched = no_id = no_consent = 0
            for a in up.survey_answers(path):
                if a.get("skip"):
                    no_consent += 1
                    continue
                answers = filter_declared(a["answers"])
                if not a["client_id"]:
                    no_id += 1
                    continue
                at = a["at"] or self.clock()

                def put(s, answers=answers):
                    s.declared = {**s.declared, **answers}
                if answers and self._attach_to_ga4(a["client_id"], at, put, timedelta(days=30)):
                    matched += 1
                else:
                    unmatched += 1
            summary = {"matched": matched, "unmatched": unmatched, "without_client_id": no_id,
                       "dropped_no_consent": no_consent}
        else:
            if kind == "visits":
                sample: dict = {}
                raws = (up.ga4_sessions(path, self.taxonomy.key_conversions or (), stats=sample) if connector_id == "ga4"
                        else up.file_sessions(path, stats=sample))
                self._start_own_data()
                stats = ingest_counts(raws)
                if sample.get("raw_events"):
                    from . import discovery
                    discovery.record_raw_events(self.store, sample["raw_events"], source=connector_id,
                                                day=self.clock().date().isoformat())
                summary = {k: stats.get(k, 0) for k in ("received", "stored", "dropped_no_consent", "dropped_retention")}
                if connector_id == "ga4":
                    if sample.get("sampled_share", 1) < 1:
                        summary["sampled_share"] = sample["sampled_share"]
                        self.store.set_kv("sampling", {"sampled_share": sample["sampled_share"],
                                                       "visits_kept": sample.get("visits_kept"),
                                                       "rows_read": sample.get("rows_read")})
                    else:
                        self.store.set_kv("sampling", None)
            else:                                   # mouseflow: friction onto GA4 visits, the rest as own visits
                summary = self._ingest_mouseflow(up.mouseflow_recordings(path))
            if first_own:
                self.backfill_continuity()
        self._cache = None
        log = self.uploads()
        log[connector_id] = ([{"file": filename[:120], "at": datetime.now(timezone.utc).isoformat(), "summary": summary}]
                             + log.get(connector_id, []))[:10]
        self.store.set_kv("uploads", log)
        self.store.audit("upload", {"connector": connector_id, "file": filename[:120], "summary": summary})
        return {"connector": connector_id, "summary": summary, "data_mode": self.data_mode, "replaced_demo": first_own and kind != "aggregate"}

    def _ingest_mouseflow(self, recs: list[dict]) -> dict:
        """Mouseflow recordings (uploaded or pulled live): friction goes onto the matching GA4 visit
        through the GA client id, recordings without a match become visits of their own. Re-running
        with the same recordings changes nothing (same pseudonymous ids, friction de-duplicated)."""
        from .connectors import uploads as up
        from .enrichment.derived import derive_signals
        self._start_own_data()
        joined, with_id, standalone = 0, 0, []
        for rec in recs:
            s = up.mouseflow_session(rec)
            if not s:
                continue
            cid = up.client_id_of(rec)
            with_id += bool(cid)
            friction = [self.pipeline._scrub_event(e) for e in s.events if e.props.get("source") == "mouseflow"]

            def add(t, friction=[e for e in friction if e], score=s.vendor_scores):
                t.events = sorted([e for e in t.events if not e.props.get("derived")]
                                  + [e for e in friction if not any(x.ts == e.ts and x.type == e.type and x.url == e.url for x in t.events)],
                                  key=lambda e: e.ts)
                t.vendor_scores = {**t.vendor_scores, **score}
                derive_signals(t)
            if cid and self._attach_to_ga4(cid, s.started_at, add, timedelta(hours=6)):
                joined += 1
            else:
                standalone.append(s)
        before = {k: v for k, v in vars(self.pipeline.stats).items() if isinstance(v, int)}
        after = self.ingest(standalone)
        stats = {k: after.get(k, 0) - before.get(k, 0) for k in before}
        return {"recordings": len(recs), "with_ga_client_id": with_id, "joined_to_ga4_visits": joined,
                "own_visits": stats.get("stored", 0), "dropped_retention": stats.get("dropped_retention", 0)}

    # ------------------------------------------------------------------ Mouseflow live API

    # Live connectors: the account credentials are server variables, shared by all sites; which Mouseflow
    # website and which GA4 BigQuery dataset belong to this site is set per site (Setup › Connectors).
    # The default site also takes MOUSEFLOW_WEBSITE_ID and GA4_BQ_DATASET from the server, as before.
    LIVE_IDS = ("mouseflow_website", "ga4_project", "ga4_dataset")

    def live_ids(self) -> dict:
        """This site's own live connector ids, as set in the app."""
        ids = self.store.get_kv("live_ids", {}) or {}
        return {k: ids.get(k) or "" for k in self.LIVE_IDS}

    def set_live_ids(self, changes: dict) -> dict:
        ids = self.live_ids()
        for k, v in changes.items():
            if k not in self.LIVE_IDS:
                raise ValueError(f"Unknown setting: {k}")
            v = str(v or "").strip()
            if len(v) > 200 or (v and not re.fullmatch(r"[A-Za-z0-9._:/-]+", v)):
                raise ValueError(f"“{v[:40]}” doesn't look like an id. Use letters, digits, dots, hyphens and underscores.")
            ids[k] = v
        self.store.set_kv("live_ids", ids)
        self.store.audit("live_ids", ids)
        return self.live_connections()

    def _env(self, key: str) -> str:
        return os.environ.get(key, "") if self.settings.env_connectors else ""

    def _mf_website(self) -> str:
        return self.live_ids()["mouseflow_website"] or self._env("MOUSEFLOW_WEBSITE_ID")

    def mf_configured(self) -> bool:
        return bool(os.environ.get("MOUSEFLOW_EMAIL") and os.environ.get("MOUSEFLOW_API_KEY") and self._mf_website())

    def mf_connector(self):
        from .connectors.mouseflow import MouseflowConnector, MouseflowError
        if not self.mf_configured():
            raise MouseflowError("Mouseflow isn't set up for this site. The server needs MOUSEFLOW_EMAIL and MOUSEFLOW_API_KEY, "
                                 "and the site needs its Mouseflow website (Setup › Connectors).")
        return MouseflowConnector.from_env(website=self._mf_website())

    def ga4_dataset(self) -> Optional[tuple[str, str]]:
        """(project, dataset) of this site's GA4 BigQuery export, when it has one."""
        ids = self.live_ids()
        project = ids["ga4_project"] or os.environ.get("GA4_BQ_PROJECT", "")
        dataset = ids["ga4_dataset"] or self._env("GA4_BQ_DATASET")
        return (project, dataset) if project and dataset else None

    def live_connections(self) -> dict:
        ids = self.live_ids()
        return {"ids": ids, "mouseflow": {"configured": self.mf_configured(), "website": self._mf_website(),
                                          "from_server": not ids["mouseflow_website"] and bool(self._env("MOUSEFLOW_WEBSITE_ID")),
                                          "credentials": bool(os.environ.get("MOUSEFLOW_EMAIL") and os.environ.get("MOUSEFLOW_API_KEY"))},
                "ga4": {"configured": self.ga4_dataset() is not None,
                        "project": ids["ga4_project"] or os.environ.get("GA4_BQ_PROJECT", ""),
                        "dataset": ids["ga4_dataset"] or self._env("GA4_BQ_DATASET"),
                        "from_server": not ids["ga4_dataset"] and bool(self._env("GA4_BQ_DATASET"))}}

    def mouseflow_status(self) -> dict:
        from .connectors.mouseflow import MONTHLY_QUOTA, per_day_from_env
        st = self.store.get_kv("mouseflow_sync", {}) or {}
        month = self.clock().strftime("%Y-%m")
        return {"configured": self.mf_configured(), "region": os.environ.get("MOUSEFLOW_REGION", "eu"),
                "running": self._mf_thread is not None and self._mf_thread.is_alive(),
                "progress": self._mf_progress,
                "website": st.get("website"), "last": st.get("last"), "backfilled": bool(st.get("backfilled")),
                "calls_this_month": (st.get("calls") or {}).get(month, 0), "monthly_quota": MONTHLY_QUOTA,
                "per_day": per_day_from_env(), "pending": st.get("pending")}

    def _count_calls(self, st: dict, n: int) -> None:
        month = self.clock().strftime("%Y-%m")
        calls = {k: v for k, v in (st.get("calls") or {}).items() if k >= (self.clock() - timedelta(days=62)).strftime("%Y-%m")}
        calls[month] = calls.get(month, 0) + n
        st["calls"] = calls

    def test_mouseflow(self, connector=None) -> dict:
        """Check credentials, region and website without pulling data."""
        from .connectors.mouseflow import MouseflowConnector, MouseflowError
        st = self.store.get_kv("mouseflow_sync", {}) or {}
        try:
            conn = connector or self.mf_connector()
            out = conn.test()
            st["website"] = out["website"]
        except MouseflowError as e:
            out = {"ok": False, "error": str(e), "detail": e.detail}
            conn = connector if connector is not None else None
        self._count_calls(st, getattr(conn, "calls", 0) if conn else 0)
        self.store.set_kv("mouseflow_sync", st)
        return out

    # ------------------------------------------------------------------ import from a link

    LINK_IMPORTS = ("ga4",)

    def start_link_import(self, connector_id: str, url: str) -> dict:
        """Import an export from a Google Drive link in the background: the download is streamed
        through the parser and sampled on the fly, so it needs neither disk space nor much memory.
        The page polls link_import_status()."""
        from .connectors import remote
        from .connectors.uploads import UploadError
        if connector_id not in self.LINK_IMPORTS:
            raise UploadError("Importing from a link works for the GA4 export only.")
        remote.download_url(url)                       # readable error now for a wrong link
        if self._link_thread is not None and self._link_thread.is_alive():
            return {"started": False, "running": True}
        self._link_progress = {"step": "downloading", "mb": 0, "connector": connector_id}
        self._link_thread = threading.Thread(target=self.import_link, args=(connector_id, url),
                                             name="uxa-link-import", daemon=True)
        self._link_thread.start()
        return {"started": True, "running": True}

    def import_link(self, connector_id: str, url: str, client=None) -> dict:
        from .connectors import remote
        from .connectors.uploads import UploadError, records_from_stream

        def progress(n: int) -> None:
            self._link_progress = {**self._link_progress, "step": "downloading", "mb": round(n / 2 ** 20, 1)}
        started = datetime.now(timezone.utc)
        try:
            with remote.open_link(url, progress=progress, client=client) as (body, name, size):
                self._link_progress = {**self._link_progress, "file": name, "total_mb": round(size / 2 ** 20, 1) if size else None}
                out = self.upload(connector_id, records_from_stream(body, name), name or "Google Drive file")
            gc.collect()
            result = {"ok": True, "at": started.isoformat(), "summary": out["summary"]}
        except UploadError as e:
            result = {"ok": False, "at": started.isoformat(), "error": str(e)}
        except Exception as e:                         # the background thread must not die silently
            result = {"ok": False, "at": started.isoformat(), "error": f"The import failed: {str(e)[:200]}"}
        self._link_progress = {"step": "done", "connector": connector_id, "file": self._link_progress.get("file"), **result}
        self.store.audit("link_import", {"connector": connector_id, "ok": result["ok"]})
        return result

    def link_import_status(self) -> dict:
        return {"running": self._link_thread is not None and self._link_thread.is_alive(), **self._link_progress}

    def start_mouseflow_pull(self, trigger: str = "manual") -> dict:
        """Run sync_mouseflow in the background. The first pull loads weeks of data and can take
        longer than a browser or proxy keeps a request open; the page polls mouseflow_status()."""
        if self._mf_thread is not None and self._mf_thread.is_alive():
            return {"started": False, "running": True}
        self._mf_thread = threading.Thread(target=self.sync_mouseflow, args=(trigger,), name="uxa-mouseflow-pull", daemon=True)
        self._mf_thread.start()
        return {"started": True, "running": True}

    def sync_mouseflow(self, trigger: str = "manual", connector=None) -> dict:
        """Pull recordings from the Mouseflow API: the last MOUSEFLOW_BACKFILL_DAYS on the first run,
        then the last 2 days (idempotent, so overlapping days are harmless). When a run reaches its call
        budget, the days it couldn't finish are kept in `pending` and the next runs carry on with them."""
        from .connectors.mouseflow import DEFAULT_BACKFILL_DAYS, MONTHLY_QUOTA, MouseflowError
        started = datetime.now(timezone.utc)
        st = self.store.get_kv("mouseflow_sync", {}) or {}
        today = self.clock().date()
        if st.get("backfilled"):
            ranges = [(today - timedelta(days=1), today)]
            if st.get("pending"):
                ranges.append((date.fromisoformat(st["pending"]["since"]), date.fromisoformat(st["pending"]["until"])))
        else:
            back = int(os.environ.get("MOUSEFLOW_BACKFILL_DAYS", DEFAULT_BACKFILL_DAYS))
            ranges = [(today - timedelta(days=back - 1), today)]
        days = sum((u - f).days + 1 for f, u in ranges)
        conn = None
        first_own = self.data_mode != "uploaded"
        try:
            conn = connector or self.mf_connector()
            used = (st.get("calls") or {}).get(self.clock().strftime("%Y-%m"), 0)
            if hasattr(conn, "max_calls"):            # never eat into the last 1,000 calls of the month
                conn.max_calls = max(0, min(conn.max_calls, MONTHLY_QUOTA - 1000 - used))
            self._mf_progress = {"step": "fetching", "days_done": 0, "days": days, "recordings": 0}
            recs: list[dict] = []
            pending = None
            offset = 0
            for i, (since, until) in enumerate(ranges):
                def progress(done: int, total: int, n: int, offset=offset, before=len(recs)) -> None:
                    self._mf_progress = {"step": "fetching", "days_done": offset + done, "days": days, "recordings": before + n}
                try:
                    recs += conn.fetch_records(since, until, progress=progress)
                except TypeError:                      # a connector without progress reporting
                    recs += conn.fetch_records(since, until)
                stop = getattr(conn, "incomplete_from", None)
                if stop:                               # the budget ran out: this day and everything older waits
                    pending = {"since": min(f for f, _ in ranges[i:]).isoformat(), "until": stop.isoformat()}
                    break
                offset += (until - since).days + 1
            self._mf_progress = {"step": "analysing", "days_done": days, "days": days, "recordings": len(recs)}
            summary = self._ingest_mouseflow(recs)
            if first_own:
                self.backfill_continuity()
            st["backfilled"] = True
            st["pending"] = pending
            if getattr(conn, "site", None):
                st["website"] = conn.site
            totals, pulled = getattr(conn, "day_totals", {}) or {}, getattr(conn, "day_pulled", {}) or {}
            complete = [d for d in pulled if not (pending and pending["since"] <= d <= pending["until"])]
            coverage = {"reported": sum(totals.get(d, 0) for d in complete), "pulled": sum(pulled[d] for d in complete),
                        "sample": getattr(conn, "per_day", 0) or None} if complete else None
            entry = {"at": started.isoformat(), "trigger": trigger, "ok": True, "days": days, **summary,
                     "calls": conn.calls, "coverage": coverage, "pending": pending,
                     "seconds": round((datetime.now(timezone.utc) - started).total_seconds(), 1)}
        except MouseflowError as e:
            entry = {"at": started.isoformat(), "trigger": trigger, "ok": False, "error": str(e)[:200], "detail": e.detail[:1000]}
        except Exception as e:                       # a failed sync must not take the app down
            entry = {"at": started.isoformat(), "trigger": trigger, "ok": False, "error": f"{type(e).__name__}: {str(e)[:250]}"}
        self._mf_progress = None
        self._count_calls(st, getattr(conn, "calls", 0) if conn else 0)
        st["last"] = entry
        self.store.set_kv("mouseflow_sync", st)
        self.store.audit("sync", {"source": "mouseflow", **entry})
        self._cache = None
        return entry

    def reset_to_demo(self) -> dict:
        """Drop all uploaded data and rebuild the demo data."""
        from .connectors.demo import DEFAULT_SOURCES
        if not self.settings.has_demo:
            raise ValueError("This site has no demo data.")
        self.store.set_kv("data_mode", "demo")
        self.store.set_kv("uploads", {})
        self.store.set_kv("persona_registry", None)
        self.store.audit("upload", {"reset": "back to demo data"})
        return self.load_demo(DEFAULT_SOURCES)

    def set_source(self, source: str, enabled: bool) -> dict:
        from .connectors.demo import ALL_SOURCES
        if not self.settings.has_demo:
            raise ValueError("This site has no demo data: upload an export or connect a live source.")
        if self.data_mode == "uploaded":
            raise ValueError("You are looking at your uploaded data. Switch back to demo data to try connectors.")
        if source not in ALL_SOURCES or source == "ga4":
            raise ValueError(f"{source} cannot be toggled with demo data")
        src = self.sources | {"ga4"}
        src = src | {source} if enabled else src - {source}
        self.store.audit("connector", {"source": source, "enabled": enabled, "mode": "demo"})
        return self.load_demo(src)

    @property
    def hypotheses(self) -> list[dict]:
        """Hypotheses from personas.yaml plus drafts a person accepted in the app."""
        return self.base_hypotheses + (self.store.get_kv("accepted_hypotheses", []) or [])

    def accept_draft(self, key: str) -> dict:
        drafts = self.store.get_kv("drafts", {}) or {}
        d = drafts.get(key)
        if not d:
            raise KeyError(key)
        h = {"id": f"draft_{key}", "alias": d["alias"], "title": d["title"], "role": d.get("role"),
             "summary": d.get("summary", ""), "topics": d.get("topics", {}), "tasks": [],
             "rationale": d.get("rationale", ""), "validate": d.get("validate", ""),
             "source": "assumption", "origin": f"accepted draft ({d.get('drafted_by', 'rules')})",
             "accepted_on": self.clock().date().isoformat()}
        accepted = [x for x in (self.store.get_kv("accepted_hypotheses", []) or []) if x["id"] != h["id"]] + [h]
        self.store.set_kv("accepted_hypotheses", accepted)
        self.store.audit("draft_accepted", {"key": key, "drafted_by": d.get("drafted_by")})
        self._cache = None
        return h

    def remove_accepted(self, hypothesis_id: str) -> None:
        accepted = [x for x in (self.store.get_kv("accepted_hypotheses", []) or []) if x["id"] != hypothesis_id]
        self.store.set_kv("accepted_hypotheses", accepted)
        self._cache = None

    def redraft(self, key: str) -> None:
        drafts = self.store.get_kv("drafts", {}) or {}
        drafts.pop(key, None)
        self.store.set_kv("drafts", drafts)
        self._cache = None

    def backfill_continuity(self, days_back: Iterable[int] = (42, 28, 14)) -> None:
        """Seed the persona registry with snapshots from earlier dates (on a fresh database), so
        persona history and emerging groups are visible from the first day."""
        sessions = self.store.all_for_analysis()
        now = self.clock()
        today = now.date()
        window = timedelta(days=self.settings.active_clustering_days)
        session_cache: dict[str, tuple] = {}
        for d in sorted(days_back, reverse=True):
            cutoff = now - timedelta(days=d)
            subset = [s for s in sessions if cutoff - window <= s.started_at < cutoff]
            profiles = build_profiles(subset, self.taxonomy, session_cache=session_cache)
            act_hids, act_cids = active_registry_identities(self.store.get_kv("persona_registry"))
            built = build_personas(profiles, self.taxonomy, self.settings.k_anon, SuppressionLog(), self.hypotheses,
                                   active_hypothesis_ids=act_hids, active_card_ids=act_cids)
            self._apply_continuity(built, today - timedelta(days=d))

    def _ensure_registry_migrated(self, cards: list[dict] | None = None) -> Optional[dict]:
        """Upgrade any pre-v2 continuity registry in-place and audit the migration once."""
        reg = self.store.get_kv("persona_registry")
        if cards is None:
            cards = self.store.get_kv("persona_cards", []) or []
        reg, info = migrate_registry(reg, self.hypotheses, cards=cards, tax=self.taxonomy)
        if info.get("migrated"):
            self.store.set_kv("persona_registry", reg)
            self.store.audit("registry_migrated", info)
        return reg

    def _apply_continuity(self, built: dict, day: date) -> dict:
        personas = built["personas"]
        h_by_id = {h["id"]: h for h in self.hypotheses}
        groups = []
        for p in personas:
            hid = (p.get("hypothesis") or {}).get("id")
            cid = (p.get("team_card") or {}).get("card_id")
            card_h = p["_card"][0] if p.get("_card") else None
            anchor_obj = card_h or (h_by_id.get(hid) if hid else None)
            m = p.get("metrics") or {}
            groups.append({
                "id": p["id"],
                "fp": fingerprint(p["_sig"]),
                "anchor_fp": hypothesis_fingerprint(anchor_obj),
                "hypothesis_id": hid,
                "card_id": cid,
                "alias": p["alias"],
                "title": p["title"],
                "identity_source": p["identity_source"],
                "visitors": p["visitors"],
                "share": p["share"],
                "role": p.get("role"),
                "icon": p.get("icon"),
                "group": p.get("group"),
                "summary": p.get("summary"),
                "top_jobs": list(p.get("jobs") or [])[:3],
                "top_pains": [x["statement"] for x in (p.get("pains") or [])[:2]],
                "metrics": {mk: m.get(mk) for mk in ("conversion_rate", "task_success_rate",
                                                     "friction_per_session", "pages_per_session")},
            })
        reserved = {h["alias"] for h in self.hypotheses if h.get("alias")}
        prev_reg = self._ensure_registry_migrated()
        registry, recs = update_registry(prev_reg, groups, day, reserved=reserved)
        entries_by_key = {e["key"]: e for e in registry.get("entries", [])}
        id_map = {}
        for p in personas:
            rec = recs[p["id"]]
            id_map[p["id"]] = rec["key"]
            if p["identity_source"] == "unexplained" and (rec["alias"] != p["alias"] or rec["title"] != p["title"]):
                p["alias"], p["title"] = rec["alias"], rec["title"]
                p["name"] = rec["title"][0].upper() + rec["title"][1:]
                p["summary"] = summarize(p, self.taxonomy)
                if rec["key"] in entries_by_key:
                    entries_by_key[rec["key"]]["summary"] = p["summary"]
            p["id"] = rec["key"]
            p["continuity"] = {k: rec[k] for k in ("first_seen", "emerging", "match_score", "history")}
        self.store.set_kv("persona_registry", registry)
        cards = built["cards"]
        for m in cards["matched"]:
            m["persona"] = id_map.get(m["persona"], m["persona"])
        cards["suggested_new"] = [id_map.get(x, x) for x in cards["suggested_new"]]
        for h in built["unsupported"]:
            if h.get("overlaps_persona"):
                h["overlaps_persona"] = id_map.get(h["overlaps_persona"], h["overlaps_persona"])
        return registry

    # ------------------------------------------------------------------ daily sync

    def start_sync(self, trigger: str = "manual") -> dict:
        """Run sync in the background so slow live pulls (e.g. Mouseflow) never time out the HTTP request."""
        if (self._sync_thread is not None and self._sync_thread.is_alive()) or self._sync_lock.locked():
            return {"started": False, "running": True}
        self._sync_thread = threading.Thread(target=self.run_sync, args=(trigger,), name="uxa-sync-now", daemon=True)
        self._sync_thread.start()
        return {"started": True, "running": True}

    def run_sync(self, trigger: str = "manual") -> dict:
        """Pull the latest data. With GA4 credentials: the last 3 days from the BigQuery export
        (idempotent, visits are upserted). Without: refresh the demo data to today."""
        with self._sync_lock:
            started = datetime.now(timezone.utc)
            status = self.store.get_kv("sync_status", {}) or {}
            live_mf = self.mf_configured()
            ga4 = self.ga4_dataset()
            try:
                if ga4:
                    from .connectors.ga4 import GA4BigQueryConnector
                    conn = GA4BigQueryConnector(*ga4, key_events=self.taxonomy.key_conversions or ())
                    stats, mode = self.sync(conn, days=3), "GA4 BigQuery export, last 3 days"
                elif self.data_mode == "uploaded" or live_mf or not self.settings.has_demo:
                    stats, mode = {"stored": 0}, "your own data is kept (no live GA4 connection to sync from)"
                else:
                    stats, mode = self.load_demo(self.sources | {"ga4"}), "demo data refreshed to today"
                entry = {"at": started.isoformat(), "trigger": trigger, "ok": True, "mode": mode,
                         "stored": stats.get("stored"), "seconds": round((datetime.now(timezone.utc) - started).total_seconds(), 1)}
            except Exception as e:                       # a failed sync must not take the app down
                entry = {"at": started.isoformat(), "trigger": trigger, "ok": False, "error": str(e)[:300]}
            if live_mf:                                  # after GA4, so friction can join the new visits
                mf = self.sync_mouseflow(trigger)
                entry["mouseflow"] = {k: mf.get(k) for k in ("ok", "recordings", "with_ga_client_id", "joined_to_ga4_visits", "own_visits", "error") if k in mf}
            self._cache = None
            if self.alert_settings().get("enabled"):
                try:
                    a = self.check_alerts(trigger)
                    entry["alerts"] = {"new": len(a["new"]), "delivery": a["delivery"]}
                except Exception as e:                   # alerts must never break the sync
                    entry["alerts"] = {"error": f"{type(e).__name__}: {str(e)[:200]}"}
            if trigger == "schedule" and entry.get("ok") and briefing.due(self):   # the week's briefing, once per ISO week
                try:
                    b = briefing.generate(self, trigger)
                    entry["briefing"] = {"week": b["week"], "cost_usd": b["cost_usd"]}
                except Exception as e:                   # nor must the briefing
                    entry["briefing"] = {"error": f"{type(e).__name__}: {str(e)[:200]}"}
            status["last"] = entry
            status["history"] = ([entry] + status.get("history", []))[:14]
            self.store.set_kv("sync_status", status)
            self.store.audit("sync", entry)
            return entry

    def sync_status(self) -> dict:
        status = self.store.get_kv("sync_status", {}) or {}
        running = (self._sync_thread is not None and self._sync_thread.is_alive()) or self._sync_lock.locked()
        return {**status, "running": running, "schedule": os.environ.get("UXA_SYNC_TIME", "06:30"),
                "enabled": os.environ.get("UXA_DAILY_SYNC", "1") == "1",
                "next": _next_run(os.environ.get("UXA_SYNC_TIME", "06:30")).isoformat()}

    def connectors(self) -> list[dict]:
        from .connectors.uploads import NO_UPLOAD, UPLOADS
        own, log = self.data_mode == "uploaded", self.uploads()
        out = connector_status(set() if own else self.sources, len(self.store.get_kv("persona_cards", []) or []))
        for c in out:
            if c["id"] in UPLOADS:
                c["export"] = {"accept": UPLOADS[c["id"]]["accept"], "how": UPLOADS[c["id"]]["how"],
                               "link": bool(UPLOADS[c["id"]].get("link"))}
                c["uploads"] = log.get(c["id"], [])
                if c["uploads"]:
                    c["status"], c["mode"] = "connected", "uploaded file"
            elif c["id"] in NO_UPLOAD:
                c["no_export"] = NO_UPLOAD[c["id"]]
            if c["id"] == "ga4":
                c["sync"] = self.sync_status()
            if c["id"] == "mouseflow":
                c["live"] = self.mouseflow_status()
                last = c["live"]["last"]
                if c["live"]["configured"] and last and last.get("ok"):
                    c["status"], c["mode"] = "connected", "live API"
            if c["id"] == "ai_drafts":
                c["status"] = "connected" if ai_enabled() else "available"
                c["mode"] = None
        return out
