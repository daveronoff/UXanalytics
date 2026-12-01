"""Synthetic but realistic visitor data, driven by a site's `demo.yaml`.

Each archetype in the file is a hidden visitor group (referrers, entry pages, page pool,
searches, friction, conversions, optional survey answers). The analysis should rediscover
them without being told, which makes the demo a check of the method. All organisations
are invented; nothing here describes real people.
"""
from __future__ import annotations

import random
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable, Optional

import yaml

from ..enrichment.firmographics import StaticResolver
from ..model import Consent, Event, Organization, RawSession

ROOT = Path(__file__).resolve().parent.parent.parent


def demo_path(site: str) -> Path:
    return ROOT / "config" / "sites" / site / "demo.yaml"


def load_demo(site: str) -> dict[str, Any]:
    with open(demo_path(site)) as f:
        return yaml.safe_load(f)


def demo_resolver(site: str = "flowboard") -> StaticResolver:
    """CIDR table for the invented organisations (10.<n>.0.0/16 per organisation)."""
    orgs = load_demo(site)["orgs"]
    return StaticResolver({f"10.{i}.0.0/16": Organization(**o) for i, o in enumerate(orgs, start=1)})


def _wchoice(rng: random.Random, items):
    vals, weights = zip(*items)
    return rng.choices(vals, weights=weights, k=1)[0]


class DemoConnector:
    name = "demo"

    def __init__(self, site: str = "flowboard", visitors: Optional[int] = None, seed: int = 42,
                 now: Optional[datetime] = None):
        self.cfg = load_demo(site)
        self.n = visitors or int(self.cfg.get("visitors", 2500))
        self.seed = seed
        self.now = now or datetime.now(timezone.utc)
        self.prefix = self.cfg.get("path_prefix", "")
        self.orgs = self.cfg["orgs"]

    def _p(self, path: str) -> str:
        return path if path.startswith("http") else f"{self.prefix}{path}"

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        rng = random.Random(self.seed)
        archetypes = self.cfg["archetypes"]
        names = list(archetypes)
        weights = [archetypes[a]["weight"] for a in names]
        for v in range(self.n):
            a = archetypes[rng.choices(names, weights=weights, k=1)[0]]
            vid = f"demo-v{v}"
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
            first_start = self.now - timedelta(days=rng.uniform(1, 88), hours=rng.uniform(0, 10))
            declared = self._survey(rng, a) if a.get("survey") and rng.random() < 0.2 else {}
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
                yield self._session(rng, a, vid, f"{vid}-s{s}", t, s, consent, ip, country, device, language,
                                    declared if s == n_sessions - 1 else {})

    def _session(self, rng, a, vid, sid, start, idx, consent, ip, country, device, language, declared) -> RawSession:
        events: list[Event] = []
        t = start
        ref, utm = "", {}
        if idx == 0 or rng.random() < 0.3:
            ref = _wchoice(rng, a["referrers"])
            for camp, p in a.get("campaigns", []):
                if rng.random() < p:
                    utm = {"utm_source": "linkedin" if "linkedin" in ref else "newsletter", "utm_campaign": camp,
                           "utm_medium": "paid_social" if rng.random() < a.get("paid", 0) else
                           ("email" if rng.random() < a.get("email", 0) else "social")}
                    break
        page_pool = [(self._p(pg), w) for pg, w in a["pages"]]
        url = self._p(rng.choice(a["entry"])) if idx == 0 else _wchoice(rng, page_pool)
        if rng.random() < 0.15:
            url += "?utm_source=x&email=someone@example.com"   # PII that the pipeline must strip
        depth = rng.randint(*a["depth"])
        pool_pages = {pg for pg, _ in page_pool}
        for _ in range(depth):
            events.append(Event(t, "pageview", url))
            t += timedelta(seconds=rng.uniform(8, 90))
            if rng.random() < 0.5:
                events.append(Event(t, "scroll", url, {"depth": rng.choice([25, 50, 75, 90, 100])}))
            for page, ftype, p in a["friction"]:
                if url.startswith(self._p(page)) and rng.random() < p:
                    for _ in range(3 if ftype == "rage_click" else 1):
                        events.append(Event(t, ftype, url, {"element": "button" if ftype != "u_turn" else ""}))
                        t += timedelta(seconds=1)
            if rng.random() < 0.18:
                q, res = _wchoice(rng, [((qq, r), max(r, 1)) for qq, r in a["searches"]])
                events.append(Event(t, "search", url, {"query": q, "results": res}))
                t += timedelta(seconds=5)
            if a.get("download") and rng.random() < 0.15:
                events.append(Event(t, "download", url, {"file": a.get("download_file", "document.pdf")}))
            url = _wchoice(rng, page_pool)
            # friction pages outside the page pool (forms, carts) get visited now and then
            for page, _, _ in a["friction"]:
                if self._p(page) not in pool_pages and rng.random() < 0.15:
                    url = self._p(page)
        for goal, p, page in a["conversions"]:
            boost = 1.6 if idx > 0 else 0.8
            if rng.random() < p * boost / 3:
                events.append(Event(t, "pageview", self._p(page)))
                t += timedelta(seconds=20)
                events.append(Event(t, "conversion", self._p(page), {"goal": goal}))
                break
        return RawSession(
            source="demo", raw_session_id=sid, raw_visitor_id=vid, started_at=start, events=events,
            consent=consent, ip=ip, user_agent="Mozilla/5.0 (demo)", referrer=ref, utm=utm,
            device=device, country=country, language=language, declared=declared)

    @staticmethod
    def _survey(rng, a) -> dict:
        sv = a["survey"]
        out = {"role": rng.choice(sv["role"]), "seniority": rng.choice(sv["seniority"]),
               "experience": rng.choice(sv["experience"]), "goal": rng.choice(sv["goal"]),
               "task_success": rng.choice(["yes", "partly", "no"])}
        if rng.random() < 0.8:   # gender is optional in the survey
            out["gender"] = _wchoice(rng, sv["gender"])
        if rng.random() < 0.7:
            out["age_band"] = rng.choice(sv["age"])
        if sv.get("nps"):
            out["nps"] = str(rng.choice([3, 6, 7, 8, 8, 9, 9, 10]))
        if rng.random() < 0.5:
            out["feedback"] = rng.choice(sv["feedback"])
        if rng.random() < 0.05:
            out["religion"] = "should be dropped"     # Art. 9 data the pipeline must reject
        return out
