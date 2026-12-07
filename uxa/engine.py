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
from .analysis.continuity import faded, fingerprint, update_registry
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
from . import site_settings
from .taxonomy import Taxonomy

ROOT = Path(__file__).resolve().parent.parent
DEV_SECRET = "dev-only-secret-change-me-0000"
DEFAULT_PERIOD_DAYS = 30   # the reporting period when none is chosen
PERIOD_CACHE = 2           # analysed periods kept in memory


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


@dataclass
class Settings:
    secret: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_SECRET", DEV_SECRET))
    k_anon: int = field(default_factory=lambda: int(os.environ.get("UXA_K_ANON", "5")))
    retention_days: int = field(default_factory=lambda: int(os.environ.get("UXA_RETENTION_DAYS", "395")))
    rotation: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_ROTATION", "quarterly"))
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


class Engine:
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
                batch = []
        self.store.upsert(batch)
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

    # ------------------------------------------------------------------ uploaded exports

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
                        else up.file_sessions(path))
                self._start_own_data()
                stats = ingest_counts(raws)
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
        sessions = self.store.all()
        now = self.clock()
        today = now.date()
        for d in sorted(days_back, reverse=True):
            cutoff = now - timedelta(days=d)
            subset = [s for s in sessions if cutoff - timedelta(days=90) <= s.started_at < cutoff]
            profiles = build_profiles(subset, self.taxonomy)
            built = build_personas(profiles, self.taxonomy, self.settings.k_anon, SuppressionLog(), self.hypotheses)
            self._apply_continuity(built, today - timedelta(days=d))

    def _apply_continuity(self, built: dict, day: date) -> dict:
        personas = built["personas"]
        groups = [{"id": p["id"], "fp": fingerprint(p["_sig"]), "alias": p["alias"], "title": p["title"],
                   "identity_source": p["identity_source"], "visitors": p["visitors"], "share": p["share"]}
                  for p in personas]
        reserved = {h["alias"] for h in self.hypotheses if h.get("alias")}
        registry, recs = update_registry(self.store.get_kv("persona_registry"), groups, day, reserved=reserved)
        self.store.set_kv("persona_registry", registry)
        id_map = {}
        for p in personas:
            rec = recs[p["id"]]
            id_map[p["id"]] = rec["key"]
            if p["identity_source"] == "unexplained" and (rec["alias"] != p["alias"] or rec["title"] != p["title"]):
                p["alias"], p["title"] = rec["alias"], rec["title"]
                p["name"] = rec["title"][0].upper() + rec["title"][1:]
                p["summary"] = summarize(p, self.taxonomy)
            p["id"] = rec["key"]
            p["continuity"] = {k: rec[k] for k in ("first_seen", "emerging", "match_score", "history")}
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

    # ------------------------------------------------------------------ site settings (Goals, Page mapping)

    def site_overrides(self) -> dict:
        return self.store.get_kv(site_settings.KEY) or {}

    def reload_site(self, taxonomy_path: Optional[str] = None) -> None:
        """Read the site's files again after its setup file changed (Setup › Sites). Setup changes made in
        the app stay; if they no longer fit the new file, the file alone is used until they are fixed."""
        if taxonomy_path:
            self.settings.taxonomy_path = taxonomy_path
        base = site_settings.load_base(self.settings.taxonomy_path)
        try:
            tax = site_settings.build(base, self.store.get_kv(site_settings.KEY))
        except site_settings.SettingsError:
            tax = Taxonomy(base)
        with self._lock:
            self.base_taxonomy, self.taxonomy = base, tax
            self.base_hypotheses = load_hypotheses(self.settings.site_dir)
            self.pipeline.own_domain = tax.site.get("domain")
            self._cache = None

    def update_site_settings(self, changes: dict) -> dict:
        """Apply changes from the settings pages; a key set to None goes back to taxonomy.yaml."""
        cleaned = site_settings.clean({k: v for k, v in changes.items() if v is not None})
        ov = {**self.site_overrides(), **cleaned}
        for key, v in changes.items():
            if v is None:
                ov.pop(key, None)
        tax = site_settings.build(self.base_taxonomy, ov)   # raises SettingsError before anything is stored
        with self._lock:
            self.store.set_kv(site_settings.KEY, ov)
            self.taxonomy = tax
            self._cache = None
        self.store.audit("site_settings", {"changed": sorted(changes)})
        return ov

    def goals_settings(self) -> dict:
        return site_settings.goals_view(self.store.all(), self.taxonomy, self.base_taxonomy, self.site_overrides(),
                                        self.settings.k_anon)

    def pages_settings(self) -> dict:
        return site_settings.pages_view(self.store.all(), self.taxonomy, self.site_overrides(), self.settings.k_anon)

    def tasks_settings(self) -> dict:
        return site_settings.tasks_view(self.taxonomy, self.base_taxonomy, self.site_overrides(),
                                        self.analyze()["tasks"], self.settings.k_anon)

    def task_detail(self, task_id: str, persona: Optional[str] = None, start: Optional[date] = None,
                    end: Optional[date] = None) -> Optional[dict]:
        """One task in depth, for all visitors or one persona's members, in the chosen period.
        None if the task is unknown."""
        from .analysis.task_detail import task_detail
        r = self.analyze(start, end)
        t = self.taxonomy.task(task_id)
        if t is None:
            return None
        internals = self._period_internals(start, end)
        profiles, members = internals["profiles"], internals["members"]
        scope = list(profiles.values())
        if persona and persona != "all":
            if persona not in members:
                return None
            scope = [profiles[v] for v in members[persona] if v in profiles]
        site = ((self.store.get_kv("mouseflow_sync", {}) or {}).get("website") or {}).get("id")
        out = task_detail(t, scope, r["personas"], members, self.taxonomy, self.settings.k_anon, site)
        out["period"] = r["period"]
        return out

    # ------------------------------------------------------------------ logged events (campaigns, releases)

    EVENT_KINDS = ("campaign", "release", "other")

    def logged_events(self) -> list[dict]:
        """Every logged event; the ones logged in the app carry editable=True. What an event is meant
        to change (its targets: tasks and pages) can be set for any event, also one from a data source."""
        app_ids = {a["id"] for a in self.store.get_kv("app_events", []) or []}
        return [{**a, "editable": a["id"] in app_ids} for a in self._annotations()]

    def _annotations(self) -> list[dict]:
        """Logged events with the targets the team set in the app laid over the ones they came with."""
        own = self.store.get_kv("event_targets", {}) or {}
        return [{**a, "targets": own[a["id"]]} if a["id"] in own else a for a in self.store.annotations()]

    def set_event_targets(self, event_id: str, tasks: list, pages: list) -> dict:
        """What a release or campaign is meant to change: tasks by id, pages by path (or the start of one)."""
        if event_id not in {a["id"] for a in self.store.annotations()}:
            raise ValueError("No such event.")
        known = {t.id for t in self.taxonomy.tasks}
        bad = [t for t in tasks or [] if t not in known]
        if bad:
            raise ValueError(f"Unknown task: {bad[0]}.")
        clean_pages = []
        for raw in pages or []:
            pth = str(raw or "").strip()
            if not pth:
                continue
            if not pth.startswith("/"):
                raise ValueError(f"“{pth[:60]}”: a page starts with /, such as /shop/cart.")
            clean_pages.append((self.taxonomy.normalize(pth).rstrip("/") or "/")[:200])
        own = self.store.get_kv("event_targets", {}) or {}
        own[event_id] = {"tasks": list(dict.fromkeys(tasks or []))[:10], "pages": list(dict.fromkeys(clean_pages))[:10]}
        self.store.set_kv("event_targets", own)
        self.store.audit("event_targets", {"event": event_id, **own[event_id]})
        self._cache = None
        return own[event_id]

    def release_impacts(self) -> list[dict]:
        """Before/after numbers for every logged event, newest first (cached with the analysis)."""
        from .analysis.impact import event_impact
        self.analyze()
        with self._lock:
            cache = self._cache
            if "impact" not in cache:
                base = cache["base"]
                all_sessions = sorted((s for p in base["profiles"].values() for s in p.sessions), key=lambda s: s.started_at)
                cache["impact"] = sorted((event_impact(a, all_sessions, self.taxonomy, self.settings.k_anon,
                                                       base["first_day"], base["last_day"]) for a in base["annotations"]),
                                         key=lambda r: r["start"], reverse=True)
            return cache["impact"]

    def save_events(self, items: list[dict]) -> list[dict]:
        """Replace the events logged in the app (events from a data source are left alone)."""
        clean = []
        for i, a in enumerate(items or []):
            label = str(a.get("label") or "").strip()[:120]
            if not label:
                raise ValueError(f"Event {i + 1}: give it a name, such as “Spring promotion”.")
            kind = a.get("kind") if a.get("kind") in self.EVENT_KINDS else "other"
            try:
                start = date.fromisoformat(str(a.get("start")))
                end = date.fromisoformat(str(a["end"])) if a.get("end") else None
            except ValueError:
                raise ValueError(f"“{label}”: dates must look like 2026-11-30.")
            if end and end < start:
                raise ValueError(f"“{label}”: the end comes before the start.")
            eid = str(a.get("id") or "").strip() or f"app_{start.isoformat()}_{i}_{abs(hash(label)) % 10_000}"
            clean.append({"id": eid[:80], "label": label, "kind": kind, "start": start.isoformat(),
                          "end": end.isoformat() if end else None})
        if len(clean) > 200:
            raise ValueError("At most 200 events.")
        self.store.set_annotations("app", clean)
        self.store.set_kv("app_events", clean)
        self.store.audit("events_saved", {"count": len(clean)})
        self._cache = None
        return self.logged_events()

    # ------------------------------------------------------------------ pains: status and "why"

    PAIN_STATUSES = ("open", "in_progress", "fixed", "verified")

    def pain_statuses(self) -> dict:
        return self.store.get_kv("pain_status", {}) or {}

    def set_pain_status(self, pain_id: str, status: str, note: str = "") -> dict:
        """The team's status for a pain: open, in progress, fixed or verified (fixed and confirmed by
        the data). Kept apart from the analysis, so it stays when the period changes."""
        if status not in self.PAIN_STATUSES:
            raise ValueError("Choose open, in progress, fixed or verified.")
        if not re.match(r"^[a-z_]+-[0-9a-f]{10}$", pain_id or ""):
            raise ValueError("No such pain.")
        return self.update_pain(pain_id, {"status": status, "note": note})

    EFFORTS = ("", "S", "M", "L")

    def update_pain(self, pain_id: str, patch: dict) -> dict:
        """The team's backlog fields for a pain: status, note, owner, effort (S, M, L) and the link to its
        ticket. Kept apart from the analysis, so they stay when the period changes. Only fields in `patch` change."""
        if not re.match(r"^[a-z_]+-[0-9a-f]{10}$", pain_id or ""):
            raise ValueError("No such pain.")
        from . import auth
        who = (auth.current_user.get() or {}).get("name")
        all_ = self.pain_statuses()
        cur = dict(all_.get(pain_id) or {"status": "open"})
        if "status" in patch:
            if patch["status"] not in self.PAIN_STATUSES:
                raise ValueError("Choose open, in progress, fixed or verified.")
            if patch["status"] != cur.get("status"):
                cur.update(status=patch["status"], since=self.clock().date().isoformat(), by=who)
        if "note" in patch:
            cur["note"] = str(patch.get("note") or "")[:300]
        if "owner" in patch:
            cur["owner"] = str(patch.get("owner") or "").strip()[:60]
        if "effort" in patch:
            if (patch.get("effort") or "") not in self.EFFORTS:
                raise ValueError("Effort is S, M or L.")
            cur["effort"] = patch.get("effort") or ""
        if "ticket" in patch:
            t = str(patch.get("ticket") or "").strip()
            if t and not re.match(r"^https://\S+$", t):
                raise ValueError("The ticket link must start with https://")
            cur["ticket"] = t[:300]
        if cur.get("status", "open") == "open" and not any(cur.get(f) for f in ("note", "owner", "effort", "ticket")):
            all_.pop(pain_id, None)
        else:
            all_[pain_id] = cur
        self.store.set_kv("pain_status", all_)
        self.store.audit("pain_updated", {"pain": pain_id, **{f: patch[f] for f in ("status", "owner", "effort", "ticket") if f in patch}})
        return all_

    # ------------------------------------------------------------------ issue tracker (backlog links)

    TRACKERS = ("", "jira", "azure")

    def tracker(self) -> dict:
        return self.store.get_kv("issue_tracker", {}) or {"tool": ""}

    def set_tracker(self, body: dict) -> dict:
        """Where "Create issue" opens a pre-filled ticket. No token is stored: the browser opens the
        tracker's own create form, signed in as the person who clicked."""
        tool = body.get("tool") or ""
        if tool not in self.TRACKERS:
            raise ValueError("Choose Jira or Azure DevOps.")
        if not tool:
            self.store.set_kv("issue_tracker", {"tool": ""})
            return self.tracker()
        url = str(body.get("url") or "").strip().rstrip("/")
        if not re.match(r"^https://[\w.-]+(:\d+)?(/[\w.~%-]+)*$", url):
            raise ValueError("Give the address as https://…, such as https://yourcompany.atlassian.net or https://dev.azure.com/yourorg.")
        project, itype = str(body.get("project") or "").strip()[:80], str(body.get("issue_type") or "").strip()[:60]
        if tool == "jira" and not (project.isdigit() and itype.isdigit()):
            raise ValueError("For Jira, enter the project's ID and the issue type's ID (numbers, see the help below).")
        if tool == "azure" and not (project and itype):
            raise ValueError("For Azure DevOps, enter the project name and the work item type, such as Bug.")
        cfg = {"tool": tool, "url": url, "project": project, "issue_type": itype}
        self.store.set_kv("issue_tracker", cfg)
        self.store.audit("tracker_saved", {"tool": tool})
        return cfg

    def pain_recordings(self, pain_id: str, start: Optional[date] = None, end: Optional[date] = None,
                        connector=None) -> dict:
        """Mouseflow recordings that show a pain, fetched live when someone asks "why" in the app.
        Nothing is stored: the links go straight to the browser."""
        from .connectors.mouseflow import TAGS_OF, MouseflowConnector, MouseflowError
        r = self.analyze(start, end)
        pain = next((p for p in r["pains"] if p.get("id") == pain_id), None)
        if pain is None:
            for p in r["personas"]:
                pain = next((x for x in p.get("pains", []) if x.get("id") == pain_id), None)
                if pain:
                    break
        if pain is None:
            raise KeyError(pain_id)
        site = ((self.store.get_kv("mouseflow_sync", {}) or {}).get("website") or {}).get("id")
        out = {"pain": pain_id, "configured": self.mf_configured() or connector is not None,
               "list": f"https://app.mouseflow.com/websites/{site}/recordings" if site else None,
               "path": pain.get("path"), "recordings": []}
        if not out["configured"]:
            return out
        if not pain.get("path"):
            out["note"] = "This pain is about a search, not a page, so there are no recordings to point to."
            return out
        tags = TAGS_OF.get(pain["signal"], []) if pain["signal"] != "task_fail" else []
        tax, path = self.taxonomy, pain["path"]
        _, end_day = self.period(start, end)
        try:
            conn = connector or self.mf_connector()
            out["recordings"] = conn.find_recordings(lambda u: bool(u) and tax.normalize(u) == path, tags, end_day,
                                                     days=int(os.environ.get("MOUSEFLOW_WHY_DAYS", 7)))
            out["tags"] = tags
            if getattr(conn, "website_id", None):
                out["list"] = f"https://app.mouseflow.com/websites/{conn.website_id}/recordings"
            st = self.store.get_kv("mouseflow_sync", {}) or {}
            self._count_calls(st, conn.calls)
            self.store.set_kv("mouseflow_sync", st)
        except MouseflowError as e:
            out["error"] = str(e)
        return out

    # ------------------------------------------------------------------ page explorer

    def pages(self, start: Optional[date] = None, end: Optional[date] = None, persona: Optional[str] = None,
              segment: Optional[dict] = None) -> dict:
        from .analysis.pages import page_stats, segment_options
        r = self.analyze(start, end)
        internals = self._period_internals(start, end)
        profiles, members = internals["profiles"], internals["members"]
        scope = list(profiles.values())
        overlay = internals.get("overlay_profiles")
        if persona and persona != "all":
            if persona not in members:
                raise KeyError(persona)
            scope = [profiles[v] for v in members[persona] if v in profiles]
            overlay = None   # unlinked Mouseflow recordings cannot be scoped to a GA4 persona
        k = self.settings.k_anon
        return {**page_stats(scope, self.taxonomy, k, segment, overlay_profiles=overlay), "options": segment_options(scope, k),
                "period": r["period"], "k_anonymity": k}

    # ------------------------------------------------------------------ alerts

    def alert_settings(self) -> dict:
        from . import alerts
        return {**alerts.DEFAULTS, **(self.store.get_kv(alerts.KV_SETTINGS, {}) or {})}

    def save_alert_settings(self, body: dict) -> dict:
        from . import alerts
        clean = alerts.clean_settings(body)
        self.store.set_kv(alerts.KV_SETTINGS, clean)
        self.store.audit("alert_settings", {"enabled": clean["enabled"], "recipients": len(clean["recipients"])})
        return clean

    def alerts_view(self) -> dict:
        from . import alerts
        return {"settings": self.alert_settings(), "channels": alerts.channels(), "rules": alerts.RULES,
                "log": (self.store.get_kv(alerts.KV_LOG, []) or [])[:30], "schedule": os.environ.get("UXA_SYNC_TIME", "06:30")}

    def check_alerts(self, trigger: str = "manual", send: bool = True, post=None, send_mail=None) -> dict:
        """Compare the last 7 days with the 7 days before; send what is new. Runs after the daily sync."""
        from . import alerts
        settings = self.alert_settings()
        start, end, _ = self.parse_period("7d")
        r = self.analyze(start, end)
        today = self.clock().date()
        log = self.store.get_kv(alerts.KV_LOG, []) or []
        found = alerts.find(r, settings)
        new = alerts.fresh(found, log, today)
        result: dict = {}
        if new and send and settings["enabled"]:
            result = alerts.deliver(new, settings, r["site"].get("name", ""), _public_url(), post=post, send_mail=send_mail)
        sent = any(v == "sent" for v in result.values())
        entries = [{"day": today.isoformat(), "at": alerts.now_iso(), "trigger": trigger, "rule": a["rule"], "key": a["key"],
                    "title": a["title"], "text": a["text"], "tab": a.get("tab"), "sent": sent, "delivery": result} for a in new]
        if entries:                                   # one line per finding and day, however often it is checked
            done = {(a["key"], a["day"]) for a in entries}
            self.store.set_kv(alerts.KV_LOG, (entries + [a for a in log if (a["key"], a["day"]) not in done])[:100])
        self.store.audit("alerts_checked", {"found": len(found), "new": len(new), "sent": sent})
        return {"found": len(found), "new": entries, "delivery": result, "enabled": settings["enabled"]}

    def test_alert(self, post=None, send_mail=None) -> dict:
        from . import alerts
        settings = {**self.alert_settings(), "teams": True}
        ch = alerts.channels()
        if not ch["email"] and not ch["teams"]:
            raise ValueError("No channel is set up on the server yet: set UXA_TEAMS_WEBHOOK, or UXA_SMTP_HOST and UXA_SMTP_FROM.")
        if ch["email"] and not settings["recipients"] and not ch["teams"]:
            raise ValueError("Add at least one e-mail address first.")
        item = {"title": "Test alert", "text": "If you can read this, alerts from UX Analytics reach you here."}
        out = alerts.deliver([item], settings, self.analyze()["site"].get("name", ""), _public_url(), post=post, send_mail=send_mail)
        self.store.audit("alert_test", out)
        return out

    def set_cards(self, cards: list[dict]) -> None:
        self.store.set_kv("persona_cards", cards)
        self.store.audit("persona_cards", {"count": len(cards)})
        self._cache = None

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
                while len(views) >= PERIOD_CACHE:
                    views.pop(next(iter(views)))
                views[key] = self._analyze_period(self._cache["base"], start, end)
            result = views[key]["result"]
            # connector state (a running pull, its progress) changes without new data: always fresh
            return {**result, "period": {**result["period"], "name": name or result["period"]["label"]},
                    "connectors": self.connectors(), "pain_status": self.pain_statuses()}

    def _period_internals(self, start: Optional[date] = None, end: Optional[date] = None) -> dict:
        """Profiles and persona members of one period (internal only: nothing exposes them)."""
        self.analyze(start, end)
        with self._lock:
            return self._cache["periods"][self.period(start, end)]

    def _analyze_base(self) -> dict[str, Any]:
        """Everything that needs all stored data: the behaviour groups (personas), their identity,
        continuity and drafts. Periods only change the numbers, never who the personas are."""
        k = self.settings.k_anon
        tax = self.taxonomy
        log = SuppressionLog()
        all_sessions = sorted(self.store.all(), key=lambda s: s.started_at)
        has_primary = any(s.source != "mouseflow" for s in all_sessions)
        mf_only = [s for s in all_sessions if s.source == "mouseflow"] if has_primary else []
        sessions = [s for s in all_sessions if s.source != "mouseflow"] if has_primary else all_sessions
        session_cache: dict[str, tuple] = {}
        profiles = build_profiles(sessions, tax, session_cache=session_cache)
        overlay_profiles = build_profiles(mf_only, tax, session_cache=session_cache) if mf_only else {}
        plist = list(profiles.values())
        cards = self.store.get_kv("persona_cards", []) or []
        baseline = agg.struggle_baseline(plist, tax)
        built = build_personas(profiles, tax, k, log, self.hypotheses, cards, baseline=baseline)
        now = self.clock()
        registry = self._apply_continuity(built, now.date())
        personas = built["personas"]
        for p in personas:
            members = [profiles[vid] for vid in p["_members"]]
            sig = p.pop("_sig", None)
            if sig:   # aggregated content mix, used by drafting and shown nowhere per visitor
                total = sum(sig["topics"].values()) or 1
                p["content_mix"] = [{"topic": t, "share": round(v / total, 3)}
                                    for t, v in sorted(sig["topics"].items(), key=lambda kv: -kv[1])[:10]]
            if "_card" in p:
                card_h, f = p.pop("_card")
                p["team_card"] = compare_card(card_h, p, group_signature(members), f, tax)
            p["summary"] = summarize(p, tax)
        # drafted hypotheses for groups nothing explains (cached: drafted once per persona key)
        drafts = self.store.get_kv("drafts", {}) or {}
        used = {p["alias"] for p in personas} | {h["alias"] for h in self.hypotheses}
        existing = [f"{p['alias']}, {p['title']}" for p in personas if p["identity_source"] != "unexplained"]
        for p in personas:
            if p["identity_source"] == "unexplained":
                if p["id"] not in drafts:
                    drafts[p["id"]] = draft(p, tax, existing, used)
                    used.add(drafts[p["id"]]["alias"])
                    self.store.audit("draft_created", {"key": p["id"], "drafted_by": drafts[p["id"]]["drafted_by"]})
                p["draft"] = drafts[p["id"]]
        self.store.set_kv("drafts", drafts)
        for p in personas:
            if p.get("hypothesis"):
                h = next((x for x in self.hypotheses if x["id"] == p["hypothesis"]["id"]), {})
                p["hypothesis"]["origin"] = h.get("origin", "written before looking at the data")
        engaged = {p.visitor_id for p in plist if p.pageviews >= 2}
        first_day = all_sessions[0].started_at.date().isoformat() if all_sessions else None
        last_day = all_sessions[-1].started_at.date().isoformat() if all_sessions else None
        has_clicks = any(e.props.get("source") == "mouseflow" for s in all_sessions[:3000] for e in s.events)
        return {
            "now": now, "profiles": profiles, "overlay_profiles": overlay_profiles,
            "unlinked_mouseflow": len(mf_only), "has_primary": has_primary,
            "session_cache": session_cache, "personas": personas, "built": built,
            "registry": registry, "log": log, "cards": cards, "engaged": engaged,
            "annotations": self._annotations(),
            "demographics": self.store.get_kv("demographics"),
            "has_clicks": has_clicks,
            "has_survey": any(p.declared for p in plist),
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
        active, inactive = [], []
        for p in personas:
            ids = p.pop("_members")
            role_key, role_tasks = p.pop("_role_key", None), p.pop("_role_tasks", set())
            mem = [profiles[v] for v in ids if v in profiles]
            p["trend"] = {"weekly": change[p["id"]]["weekly"], "change": change[p["id"]]["change"]}
            p["visitors"] = len(mem)
            p["share"] = round(len(mem) / len(engaged), 3) if engaged else 0
            if len(mem) < k:
                inactive.append({"id": p["id"], "alias": p["alias"], "title": p["title"]})
                continue
            members_by_persona[p["id"]] = {m.visitor_id for m in mem}
            view = self._view(mem, [full[v] for v in ids if v in full], tax, k, log, annotations, demographics,
                              has_clicks, baseline=baseline, role=role_key, persona_of=persona_of, **period)
            mark_core(view["tasks"], role_tasks)
            mark_core(view["needs"]["content_needs"], tax.role_needs(role_key), key="label")
            p.update({key: view[key] for key in ("who", "tasks", "pains", "needs", "journey_map", "metrics",
                                                 "trends", "insights", "marketing")})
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
        result["faded_personas"] = faded(base["registry"], base["now"].date(), {p["id"] for p in base["personas"]})
        result["groups"] = _persona_groups(personas)
        p_by_id = {p["id"]: p for p in personas}
        for g in result["groups"]:
            gids: set = set().union(*(members_by_persona[pid] for pid in g["personas"] if pid in members_by_persona)) if g["personas"] else set()
            members_by_persona[f"group:{g['id']}"] = gids
            if len(g["personas"]) == 1 and g["personas"][0] in p_by_id:
                solo = p_by_id[g["personas"][0]]
                g.update({key: solo[key] for key in ("who", "tasks", "pains", "needs", "journey_map",
                                                     "metrics", "trends", "insights", "marketing", "journey") if key in solo})
            else:
                gmem = [profiles[v] for v in gids if v in profiles]
                if len(gmem) >= k:
                    gview = self._view(gmem, [full[v] for v in gids if v in full], tax, k, log, annotations,
                                       demographics, has_clicks, baseline=baseline, persona_of=persona_of, **period)
                    g.update({key: gview[key] for key in ("who", "tasks", "pains", "needs", "journey_map",
                                                          "metrics", "trends", "insights", "marketing")})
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


# ---------------------------------------------------------------------- helpers

def _annotate(view: dict, has_clicks: bool) -> None:
    """Attach evidence labels to tasks, pains, journey stages and trend links."""
    for t in view["tasks"]:
        t["claims"] = {
            "success": claim("derived", 0.7, why="A task counts as attempted when someone opens one of its start pages, "
                                                 "and as successful when its success page or key event follows in the same visit.",
                             validate="Check the task rules in taxonomy.yaml with the product team."),
            "job": claim("assumption", 0.4 + min(0.2, t["visitors"] / 2000),
                         why="The job statement, including its situation, is a hypothesis written for this task.",
                         validate="Jobs-to-be-done interviews.", improve_with=["survey"]),
            "importance": claim("assumption", 0.4 if t.get("importance_source") == "team" else 0.2,
                                why=("Rated by your team in Setup › Tasks: how much this job matters to the people who do it."
                                     if t.get("importance_source") == "team" else
                                     "Not rated yet, so it sits in the middle of the scale (5 of 10). Rate it in Setup › Tasks."),
                                validate="Ask people who do the job how important it is to them, in a survey or interviews.",
                                improve_with=["survey"]),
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
                                         why=("Share of visitors who struggled in this stage (hit friction weighing at least one rage click), "
                                              "compared with the site average. "
                                              + ("Based on click-level friction (Mouseflow) and GA4 behaviour per page." if has_clicks else
                                                 "Based only on indirect GA4 signals (going back, unsent forms, reworded searches). "
                                                 "Connect a session analytics tool to measure friction directly.")),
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


def _next_run(hhmm: str, now: Optional[datetime] = None) -> datetime:
    """Next local occurrence of HH:MM after `now` (default: the current time)."""
    h, m = (int(x) for x in hhmm.split(":"))
    now = now or datetime.now().astimezone()
    nxt = now.replace(hour=h, minute=m, second=0, microsecond=0)
    return nxt if nxt > now else nxt + timedelta(days=1)


def _public_url() -> str:
    """Where the app is reachable, for links in alerts: UXA_PUBLIC_URL, or Railway's public domain."""
    url = os.environ.get("UXA_PUBLIC_URL") or ""
    if not url and os.environ.get("RAILWAY_PUBLIC_DOMAIN"):
        url = "https://" + os.environ["RAILWAY_PUBLIC_DOMAIN"]
    return url


def start_daily_sync(engine: "Engine") -> Optional[threading.Thread]:
    """Background thread that runs engine.run_sync() once a day at UXA_SYNC_TIME (local time).
    Disable with UXA_DAILY_SYNC=0, e.g. when a cron job runs `python -m uxa sync` instead."""
    if os.environ.get("UXA_DAILY_SYNC", "1") != "1":
        return None
    hhmm = os.environ.get("UXA_SYNC_TIME", "06:30")

    def loop() -> None:
        while True:
            wait = (_next_run(hhmm) - datetime.now().astimezone()).total_seconds()
            time.sleep(max(1.0, min(wait, 3600)))     # wake at least hourly; survives sleep/clock changes
            if (_next_run(hhmm) - datetime.now().astimezone()).total_seconds() > 23.9 * 3600:
                engine.run_sync("schedule")

    t = threading.Thread(target=loop, name="uxa-daily-sync", daemon=True)
    t.start()
    return t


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
        if own_needs := core_rows(p["needs"]["content_needs"]):
            add("need", who, p["id"], f"{p['alias']} needs to " + "; ".join(n["label"] for n in own_needs[:3]) + ".",
                c["needs"])
        if p.get("demographics_estimate") and p["demographics_estimate"].get("age"):
            d = p["demographics_estimate"]
            add("demographics", who, p["id"], f"Most likely aged {d['age'][0]['label']}"
                + (f", {d['gender'][0]['label']} slightly more often" if d.get("gender") else "") + ".", d["claim"])
    for p in r["personas"]:
        if p.get("draft"):
            d = p["draft"]
            add("persona", f"{p['alias']}, {p['title']}", p["id"],
                f"Draft: this group could be “{d['alias']}, {d['title']}”. {d.get('summary', '')}",
                claim("assumption", 0.25, why=f"Drafted by {d['drafted_by']} from the group's aggregated behaviour. "
                                              "Not reviewed by a person yet.",
                      validate=d.get("validate", ""), improve_with=["persona_cards", "survey"]))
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
