"""Synthetic but realistic visitor data, driven by a site's `demo.yaml`.

Each archetype in the file is a hidden visitor group. The generator simulates their
visits and then hands the analysis **only what the connected sources can observe**:

* ``ga4`` (always): the visit is converted into rows in the GA4 BigQuery export format and
  parsed by the real GA4 connector. GA4 sees page views (with titles), scrolls, site
  searches (term only, no result count), downloads, form starts and submits, engagement
  time and key events. Frustration is only visible indirectly: going straight back to the
  previous page, starting a form twice or not sending it, searching again, leaving.
* ``ga4_demographics``: Google's aggregated age/gender reports (Google Signals), site-wide
  and per page, never per visitor.
* ``mouseflow``: click-level friction (rage clicks, dead clicks, JS errors, form field
  errors), joined to the GA4 visit through the GA client id.
* ``ip_company``: company lookup from the IP address (corporate networks only).
* ``survey``: answers from a consented on-site micro-survey (about 20% respond).

All organisations are invented; nothing here describes real people.
"""
from __future__ import annotations

import hashlib
import random
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable, Optional

import yaml

from ..enrichment.firmographics import StaticResolver
from ..model import Consent, Event, Organization, RawSession
from .ga4 import GA4BigQueryConnector

ROOT = Path(__file__).resolve().parent.parent.parent
HOST = "https://www.miltenyibiotec.com"
DEFAULT_SOURCES = ("ga4", "ga4_demographics")
ALL_SOURCES = ("ga4", "ga4_demographics", "mouseflow", "ip_company", "survey")
FORM_GOALS = {"generate_lead", "po_upload", "job_application", "training_registration",
              "event_registration", "support_request"}
# canonical event type -> GA4 event name
GA4_NAMES = {"pageview": "page_view", "scroll": "scroll", "search": "view_search_results",
             "download": "file_download", "form_start": "form_start", "form_submit": "form_submit",
             "engagement": "user_engagement"}


def demo_path(site: str) -> Path:
    return ROOT / "config" / "sites" / site / "demo.yaml"


def load_demo(site: str) -> dict[str, Any]:
    with open(demo_path(site)) as f:
        return yaml.safe_load(f)


def demo_resolver(site: str = "miltenyi") -> StaticResolver:
    """CIDR table for the invented organisations (10.<n>.0.0/16 per organisation)."""
    orgs = load_demo(site)["orgs"]
    return StaticResolver({f"10.{i}.0.0/16": Organization(**o) for i, o in enumerate(orgs, start=1)})


def _wchoice(rng: random.Random, items):
    vals, weights = zip(*items)
    return rng.choices(vals, weights=weights, k=1)[0]


class DemoConnector:
    name = "ga4"

    def __init__(self, site: str = "miltenyi", visitors: Optional[int] = None, seed: int = 42,
                 now: Optional[datetime] = None, sources: Iterable[str] = DEFAULT_SOURCES):
        self.cfg = load_demo(site)
        self.n = visitors or int(self.cfg.get("visitors", 2500))
        self.seed = seed
        self.now = now or datetime.now(timezone.utc)
        # "/{country}-en" puts each visit under its country's site (/DE-en, /US-en, ...), like the real
        # site's regional versions; a plain "/DE-en" puts every visit under one
        self.prefix_template = self.cfg.get("path_prefix", "")
        self.prefix = self.prefix_template
        self.orgs = self.cfg["orgs"]
        self.sources = set(sources) | {"ga4"}
        self.window_days = 90      # the reporting window the dynamics refer to
        self.runin_days = 30       # extra history so returning visitors exist from day one
        self.timeline = self.cfg.get("timeline", [])
        self.growth = self.cfg.get("growth", {})
        self.referrer_growth = self.cfg.get("referrer_growth", {})
        self.key_events = set(self.cfg.get("key_events", []))
        self._demo_counts: dict[str, Any] = {"site": defaultdict(Counter), "pages": defaultdict(lambda: defaultdict(Counter))}

    # ------------------------------------------------------------------ time dynamics

    def _days_ago(self, t: datetime) -> float:
        return (self.now - t).total_seconds() / 86400

    def _progress(self, t: datetime) -> float:
        """0 at the start of the window, 1 at 'now'."""
        return max(0.0, min(1.0, 1 - self._days_ago(t) / self.window_days))

    def _active(self, ev: dict, t: datetime) -> bool:
        d = self._days_ago(t)
        return ev.get("end", 0) <= d <= ev["start"]

    def _volume(self, arch: str, t: datetime) -> float:
        active = self.cfg["archetypes"][arch].get("active_days")
        if active and self._days_ago(t) > active:
            return 0.0                    # this group only exists in the most recent days
        m = 1 + (self.growth.get(arch, 1.0) - 1) * self._progress(t)
        for ev in self.timeline:
            if self._active(ev, t):
                m *= ev.get("volume", {}).get(arch, 1.0)
        return m

    def _friction_factor(self, page: str, ftype: str, t: datetime) -> float:
        f = 1.0
        for ev in self.timeline:
            if self._active(ev, t):
                for pg, ft, mult in ev.get("friction", []):
                    if pg == page and ft == ftype:
                        f *= mult
        return f

    def _conversion_factor(self, goal: str, t: datetime) -> float:
        f = 1.0
        for ev in self.timeline:
            if self._active(ev, t):
                f *= ev.get("conversions", {}).get(goal, 1.0)
        return f

    def annotations(self) -> list[dict]:
        """Timeline events as dated annotations (what a team would note: releases, campaigns)."""
        return [{"id": ev["id"], "label": ev["label"], "kind": ev.get("kind", "event"),
                 "start": (self.now - timedelta(days=ev["start"])).date().isoformat(),
                 "end": (self.now - timedelta(days=ev.get("end", 0))).date().isoformat() if ev.get("end", 0) > 0 else None,
                 **({"targets": ev["targets"]} if ev.get("targets") else {})}
                for ev in self.timeline]

    def _p(self, path: str) -> str:
        return path if path.startswith("http") else f"{self.prefix}{path}"

    # ------------------------------------------------------------------ generation

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        rng = random.Random(self.seed)
        archetypes = self.cfg["archetypes"]
        names = list(archetypes)
        weights = [archetypes[a]["weight"] for a in names]
        span = self.window_days + self.runin_days
        peak = max(self._volume(a, self.now - timedelta(days=d)) for a in names for d in range(0, span + 1))
        total = int(self.n * span / self.window_days)
        v = 0
        while v < total:
            arch = rng.choices(names, weights=weights, k=1)[0]
            first_start = self.now - timedelta(days=rng.uniform(0.2, span), hours=rng.uniform(0, 10))
            if rng.random() > self._volume(arch, first_start) / peak:
                continue
            a = archetypes[arch]
            vid = f"{1000000000 + v}.{1700000000 + v * 7}"      # looks like a GA client id
            v += 1
            consent = Consent(analytics=rng.random() < 0.82)
            if consent.analytics:
                consent.enrichment = rng.random() < 0.7
                consent.research = rng.random() < 0.85
            org_idx = rng.randrange(len(self.orgs)) if rng.random() < a["orgish"] else None
            if a.get("org_industries") and org_idx is not None:
                fitting = [i for i, o in enumerate(self.orgs) if o["industry"] in a["org_industries"]]
                org_idx = rng.choice(fitting) if fitting else org_idx
            ip = f"10.{org_idx + 1}.{rng.randrange(255)}.{rng.randrange(255)}" if org_idx is not None \
                else f"192.168.{rng.randrange(255)}.{rng.randrange(255)}"
            country = self.orgs[org_idx]["country"] if org_idx is not None else _wchoice(rng, self.cfg["countries"])
            r = rng.random()
            device = "desktop" if r < a["device"][0] else "mobile" if r < a["device"][0] + a["device"][1] else "tablet"
            n_sessions = rng.randint(*a["sessions"])
            survey = self._survey(rng, a) if a.get("survey") and rng.random() < 0.2 else {}
            demo = self._google_demographics(rng, a)
            language = _wchoice(rng, self.cfg.get("languages", [["en", 1]]))
            t = first_start
            for s in range(n_sessions):
                if s:
                    t = t + timedelta(days=rng.expovariate(1 / 4), hours=rng.uniform(0, 6))
                    if t > self.now:
                        break
                if rng.random() > a["weekday"] and t.weekday() < 5:
                    t += timedelta(days=5 - t.weekday())
                if not (since <= t < until):
                    continue
                full = self._session(rng, a, vid, f"{vid}-s{s}", t, s, consent, ip, country, device, language,
                                     survey if s == n_sessions - 1 else {})
                observed = self._observe(full)
                if observed:
                    if consent.analytics and demo:
                        self._count_demographics(demo, full)
                    yield observed

    def _session(self, rng, a, vid, sid, start, idx, consent, ip, country, device, language, declared) -> RawSession:
        self.prefix = self.prefix_template.format(country=country or "DE")
        events: list[Event] = []
        t = start
        ref, utm = "", {}
        if idx == 0 or rng.random() < 0.3:
            prog = self._progress(start)
            ref = _wchoice(rng, [(r, w * (1 + (self.referrer_growth.get(r, 1.0) - 1) * prog)) for r, w in a["referrers"]])
            for camp, p in a.get("campaigns", []):
                if rng.random() < p:
                    utm = {"utm_source": "linkedin" if "linkedin" in ref else "newsletter", "utm_campaign": camp,
                           "utm_medium": "paid_social" if rng.random() < a.get("paid", 0) else
                           ("email" if rng.random() < a.get("email", 0) else "social")}
                    break
        page_pool = [(self._p(pg), w) for pg, w in a["pages"]]
        url = self._p(rng.choice(a["entry"])) if idx == 0 else _wchoice(rng, page_pool)
        title = None
        # outdated links from publications land on removed protocol pages (404)
        if idx == 0 and any(x in ref for x in ("pubmed", "researchgate", "protocols.io")) and rng.random() < 0.12:
            url, title = self._p("/applications/protocols/legacy-protocol-download.html"), "Page not found | Miltenyi Biotec"
        if rng.random() < 0.15:
            url += "?utm_source=x&email=someone@example.com"   # PII that the pipeline must strip
        depth = 1 if rng.random() < self.cfg.get("bounce_rate", 0.1) else rng.randint(*a["depth"])
        pool_pages = {pg for pg, _ in page_pool}
        prev_url = None
        ended = False
        for step in range(depth):
            events.append(Event(t, "pageview", url, {"title": title} if title else {}))
            title = None
            if depth == 1:
                t += timedelta(seconds=rng.uniform(2, 9))
                break
            t += timedelta(seconds=rng.uniform(8, 90))
            if rng.random() < 0.5:
                events.append(Event(t, "scroll", url, {"depth": 90}))
            for page, ftype, p in a["friction"]:
                if url.startswith(self._p(page)) and rng.random() < min(0.95, p * self._friction_factor(page, ftype, t)):
                    t = self._friction(rng, events, ftype, url, prev_url, t)
            if rng.random() < 0.18:
                q, res = _wchoice(rng, [((qq, r), max(r, 1)) for qq, r in a["searches"]])
                events.append(Event(t, "search", url, {"query": q, "results": res}))
                t += timedelta(seconds=5)
                if res == 0:
                    # nothing found: people reword the search or give up
                    x = rng.random()
                    if x < 0.55:
                        t += timedelta(seconds=rng.uniform(6, 25))
                        events.append(Event(t, "search", url, {"query": f"{q} {rng.choice(['protocol', 'pdf', 'kit', 'human'])}", "results": 0}))
                    elif x < 0.85:
                        ended = True
                        break
            if a.get("download") and rng.random() < 0.15:
                events.append(Event(t, "download", url, {"file": a.get("download_file", "document.pdf")}))
            prev_url, url = url, _wchoice(rng, page_pool)
            for page, _, _ in a["friction"]:
                if self._p(page) not in pool_pages and rng.random() < 0.15:
                    url = self._p(page)
        if not ended and depth > 1:
            for goal, p, page in a["conversions"]:
                boost = 1.6 if idx > 0 else 0.8
                if rng.random() < p * boost / 3 * self._conversion_factor(goal, t):
                    events.append(Event(t, "pageview", self._p(page)))
                    t += timedelta(seconds=20)
                    if goal in FORM_GOALS:
                        events.append(Event(t, "form_start", self._p(page)))
                        t += timedelta(seconds=rng.uniform(30, 120))
                        events.append(Event(t, "form_submit", self._p(page)))
                    events.append(Event(t, "conversion", self._p(page), {"goal": goal}))
                    break
        events.append(Event(t, "engagement", url, {"seconds": round((t - start).total_seconds())}))
        return RawSession(
            source="demo", raw_session_id=sid, raw_visitor_id=vid, started_at=start, events=events,
            consent=consent, ip=ip, user_agent="Mozilla/5.0 (demo)", referrer=ref, utm=utm,
            device=device, country=country, language=language, declared=declared)

    def _friction(self, rng, events, ftype, url, prev_url, t) -> datetime:
        """Emit what each source would observe for one moment of frustration."""
        mf = {"source": "mouseflow"}
        # what Mouseflow sees directly
        if ftype in ("rage_click", "dead_click", "error", "form_error", "u_turn", "form_abandon"):
            for _ in range(3 if ftype == "rage_click" else 1):
                events.append(Event(t, ftype, url, {**mf, "element": "button"}))
                t += timedelta(seconds=1)
        # what GA4 sees indirectly
        if ftype == "u_turn" and prev_url:
            t += timedelta(seconds=rng.uniform(2, 7))
            events.append(Event(t, "pageview", prev_url))
        elif ftype == "form_abandon":
            events.append(Event(t, "form_start", url))
            t += timedelta(seconds=rng.uniform(20, 90))
        elif ftype == "form_error":
            events.append(Event(t, "form_start", url))
            t += timedelta(seconds=rng.uniform(20, 60))
            events.append(Event(t, "form_start", url))       # starts over after a rejection
            t += timedelta(seconds=rng.uniform(10, 40))
            if rng.random() < 0.4:
                events.append(Event(t, "form_submit", url))
        elif ftype in ("rage_click", "dead_click") and prev_url and rng.random() < 0.25:
            t += timedelta(seconds=rng.uniform(2, 6))         # some give up and go back
            events.append(Event(t, "pageview", prev_url))
        return t

    # ------------------------------------------------------------------ what each source sees

    def _observe(self, full: RawSession) -> Optional[RawSession]:
        ga4_events = [e for e in full.events if e.type in GA4_NAMES or e.type == "conversion"]
        rows = self.to_ga4_rows(full, ga4_events)
        sessions = list(GA4BigQueryConnector.rows_to_sessions(rows, key_events=self.key_events))
        if not sessions:
            return None
        s = sessions[0]
        if "mouseflow" in self.sources:
            s.events = sorted(s.events + [e for e in full.events if e.props.get("source") == "mouseflow"],
                              key=lambda e: e.ts)
        if "ip_company" in self.sources:
            s.ip = full.ip
            s.consent.enrichment = full.consent.enrichment
        if "survey" in self.sources and full.declared:
            s.declared = full.declared
            s.consent.research = full.consent.research
        return s

    def to_ga4_rows(self, full: RawSession, events: list[Event]) -> list[dict]:
        sid = int(hashlib.sha1(full.raw_session_id.encode()).hexdigest()[:8], 16)
        storage = "Yes" if full.consent.analytics else "No"
        rows = []
        for i, e in enumerate(events):
            name = e.props["goal"] if e.type == "conversion" else GA4_NAMES[e.type]
            rows.append({
                "user_pseudo_id": full.raw_visitor_id, "session_id": sid, "ts": e.ts, "event_name": name,
                "page_location": HOST + e.url if e.url else None,
                "page_title": e.props.get("title") or ("Miltenyi Biotec" if e.type == "pageview" else None),
                "page_referrer": full.referrer if i == 0 else None,
                "search_term": e.props.get("query"), "percent_scrolled": e.props.get("depth"),
                "file_name": e.props.get("file"), "engagement_time_msec": 1000 * e.props.get("seconds", 0) or None,
                "utm_source": full.utm.get("utm_source"), "utm_medium": full.utm.get("utm_medium"),
                "utm_campaign": full.utm.get("utm_campaign"),
                "device": full.device, "language": full.language, "country": full.country,
                "analytics_storage": storage,
            })
        return rows

    # ------------------------------------------------------------------ Google demographics (aggregated)

    def _google_demographics(self, rng, a) -> Optional[dict]:
        """Google Signals knows age/gender for roughly half of signed-in users."""
        if "ga4_demographics" not in self.sources or not a.get("survey") or rng.random() > 0.5:
            return None
        sv = a["survey"]
        return {"gender": _wchoice(rng, [(g, w) for g, w in sv["gender"] if g in ("female", "male")]),
                "age": rng.choice([x for x in sv["age"] if x != "prefer not to say"])}

    def _count_demographics(self, demo: dict, full: RawSession) -> None:
        key = full.raw_visitor_id
        site = self._demo_counts["site"]
        for dim in ("gender", "age"):
            site[dim][(key, demo[dim])] += 1
        for e in full.events:
            if e.type == "pageview":
                path = e.url.split("?")[0]
                for dim in ("gender", "age"):
                    self._demo_counts["pages"][path][dim][(key, demo[dim])] += 1

    def demographics(self) -> Optional[dict]:
        """GA4 Data API-shaped aggregates: active users by gender / age bracket, site-wide and per
        page path. Counts are users, not visits. Small cells are dropped (Google thresholds)."""
        if "ga4_demographics" not in self.sources:
            return None

        def users(counter: Counter) -> dict:
            per_value = Counter()
            for (vid, val) in counter:
                per_value[val] += 1
            return {k: v for k, v in per_value.items() if v >= 10}

        site = {dim: users(c) for dim, c in self._demo_counts["site"].items()}
        pages = {}
        for path, dims in self._demo_counts["pages"].items():
            pages[path] = {dim: users(c) for dim, c in dims.items()}
        return {"source": "GA4 Data API (Google Signals)", "site": site, "pages": pages}

    @staticmethod
    def _survey(rng, a) -> dict:
        sv = a["survey"]
        out = {"role": rng.choice(sv["role"]), "seniority": rng.choice(sv["seniority"]),
               "experience": rng.choice(sv["experience"]), "goal": rng.choice(sv["goal"]),
               "task_success": rng.choice(["yes", "partly", "no"])}
        if rng.random() < 0.5:
            out["feedback"] = rng.choice(sv["feedback"])
        if rng.random() < 0.05:
            out["religion"] = "should be dropped"     # Art. 9 data the pipeline must reject
        return out
