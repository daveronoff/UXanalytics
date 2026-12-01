"""Synthetic but realistic data for a fictional B2B SaaS ("Flowboard").

Generates visitors from hidden behavioural archetypes so the analysis can be checked
for whether it rediscovers them. All organisations are invented.
"""
from __future__ import annotations

import random
from datetime import datetime, timedelta, timezone
from typing import Iterable

from ..enrichment.firmographics import StaticResolver
from ..model import Consent, Event, Organization, RawSession

ORGS = [
    ("Nordlicht Logistik GmbH", "nordlicht-logistik.example", "Logistics", "1000+", "DE"),
    ("Brightwater Software", "brightwater.example", "Software", "201-1000", "GB"),
    ("Kestrel Analytics", "kestrel.example", "Software", "51-200", "NL"),
    ("Alpenbank AG", "alpenbank.example", "Financial services", "1000+", "AT"),
    ("Mosaic Retail Group", "mosaic-retail.example", "Retail", "1000+", "FR"),
    ("Tidewave Media", "tidewave.example", "Media", "51-200", "DE"),
    ("Granite Engineering", "granite-eng.example", "Manufacturing", "201-1000", "DE"),
    ("Lumen Agency", "lumen-agency.example", "Marketing services", "11-50", "ES"),
    ("Polaris Insurance", "polaris-ins.example", "Financial services", "1000+", "CH"),
    ("Cobalt Studios", "cobalt.example", "Software", "11-50", "SE"),
    ("Harbor City Council", "harbor-city.example", "Public sector", "1000+", "IE"),
    ("Verdant Foods", "verdant.example", "Consumer goods", "201-1000", "IT"),
]


def demo_resolver() -> StaticResolver:
    return StaticResolver({f"10.{i}.0.0/16": Organization(n, d, ind, size, c)
                           for i, (n, d, ind, size, c) in enumerate(ORGS, start=1)})


# Each archetype: weight, referrers, utm, page pool (weighted), searches, friction, conversion, survey.
ARCHETYPES = {
    "integrator": dict(
        weight=0.20, device=(0.92, 0.06), weekday=0.8, orgish=0.65,
        referrers=[("https://github.com/", 3), ("https://www.google.com/", 4), ("https://stackoverflow.com/", 2),
                   ("", 1)], campaigns=[("dev-launch", 0.1)],
        entry=["/docs/api", "/integrations", "/docs/sdk/python", "/solutions/engineering"],
        pages=[("/docs/api/authentication", 5), ("/docs/api/rest", 5), ("/docs/webhooks", 3), ("/docs/sdk/python", 3),
               ("/integrations/github", 3), ("/integrations/jira", 2), ("/pricing", 2), ("/signup", 2),
               ("/security", 1), ("/docs/getting-started", 2)],
        searches=[("webhooks retry", 5), ("rate limit", 7), ("python sdk", 9), ("graphql api", 0),
                  ("terraform provider", 0), ("oauth scopes", 4)],
        friction=[("/docs/api/authentication", "rage_click", 0.35), ("/docs/api/rest", "dead_click", 0.25),
                  ("/signup", "form_error", 0.15)],
        conversions=[("api_key_created", 0.5, "/app/settings/api"), ("signup", 0.35, "/signup")],
        sessions=(1, 5), depth=(3, 9),
        survey=dict(role=["Software Engineer", "Backend Developer", "DevOps Engineer", "CTO"],
                    seniority=["individual contributor"] * 4 + ["manager"], experience=["expert", "intermediate"],
                    goal=["connect our CI pipeline", "sync tickets automatically", "automate reporting via API"],
                    gender=[("male", 6), ("female", 3), ("non-binary", 1), ("prefer not to say", 1)],
                    age=["25-34", "25-34", "35-44", "18-24"],
                    feedback=["The auth docs need a full working example.", "Please add a GraphQL API.",
                              "Copy button on code samples doesn't work."]),
    ),
    "gatekeeper": dict(
        weight=0.10, device=(0.97, 0.02), weekday=0.95, orgish=0.9,
        referrers=[("", 4), ("https://www.google.com/", 3)], campaigns=[("security-whitepaper", 0.25)],
        entry=["/security", "/trust", "/legal/dpa"],
        pages=[("/security", 4), ("/trust/certifications", 4), ("/legal/dpa", 4), ("/legal/gdpr", 3),
               ("/legal/subprocessors", 2), ("/docs/sso", 2), ("/pricing", 1)],
        searches=[("soc 2", 6), ("iso 27001", 4), ("data residency eu", 0), ("sso saml", 5), ("pen test report", 0),
                  ("subprocessors", 3)],
        friction=[("/trust/certifications", "u_turn", 0.35), ("/legal/dpa", "form_abandon", 0.3)],
        conversions=[("security_pack", 0.55, "/trust/certifications")],
        download=True, sessions=(1, 4), depth=(3, 7),
        survey=dict(role=["IT Security Manager", "CISO", "Compliance Officer", "IT Admin"],
                    seniority=["manager", "director", "individual contributor"], experience=["expert"],
                    goal=["complete vendor assessment", "check GDPR compliance"],
                    gender=[("male", 5), ("female", 4), ("prefer not to say", 1)],
                    age=["35-44", "45-54", "35-44"],
                    feedback=["I need the pen test summary without contacting sales.",
                              "Where is the data hosted? EU only?"]),
    ),
    "marketer": dict(
        weight=0.18, device=(0.7, 0.27), weekday=0.85, orgish=0.5,
        referrers=[("https://www.linkedin.com/", 4), ("https://www.google.com/", 3), ("", 1)],
        campaigns=[("cmo-webinar", 0.2), ("spring-promo", 0.25)], paid=0.35,
        entry=["/solutions/marketing", "/templates/campaign-planner", "/webinars/campaign-ops", "/blog/content-calendar"],
        pages=[("/solutions/marketing", 4), ("/features/reporting", 3), ("/templates/campaign-planner", 3),
               ("/customers", 2), ("/case-studies/lumen", 2), ("/pricing", 3), ("/demo", 2), ("/blog/content-calendar", 2)],
        searches=[("content calendar", 6), ("campaign template", 5), ("hubspot integration", 3),
                  ("social media planner", 0)],
        friction=[("/pricing", "rage_click", 0.3), ("/demo", "form_abandon", 0.35), ("/features/reporting", "dead_click", 0.2)],
        conversions=[("demo_booked", 0.2, "/demo"), ("signup", 0.18, "/signup")],
        sessions=(1, 4), depth=(2, 7),
        survey=dict(role=["Marketing Manager", "Head of Marketing", "Content Lead", "Growth Marketer"],
                    seniority=["manager", "director", "individual contributor"], experience=["new", "intermediate"],
                    goal=["plan campaigns in one place", "replace spreadsheets", "report results to leadership"],
                    gender=[("female", 6), ("male", 4), ("non-binary", 1)],
                    age=["25-34", "35-44", "25-34"],
                    feedback=["Pricing toggle between monthly and yearly is confusing.",
                              "Demo form asks for too much."]),
    ),
    "executive": dict(
        weight=0.12, device=(0.45, 0.5), weekday=0.55, orgish=0.6,
        referrers=[("https://www.linkedin.com/", 3), ("", 3), ("https://news.ycombinator.com/", 1),
                   ("https://chatgpt.com/", 2)], campaigns=[],
        entry=["/", "/customers", "/compare/spreadsheets", "/pricing"],
        pages=[("/", 2), ("/customers", 3), ("/case-studies/nordlicht", 2), ("/compare/asana", 2),
               ("/compare/spreadsheets", 2), ("/pricing", 4), ("/features/reporting", 2), ("/demo", 2)],
        searches=[("roi", 3), ("enterprise plan", 4), ("on premise", 0)],
        friction=[("/pricing", "rage_click", 0.2), ("/compare/asana", "u_turn", 0.3)],
        conversions=[("demo_booked", 0.3, "/demo")],
        sessions=(1, 3), depth=(2, 6),
        survey=dict(role=["Founder", "CEO", "COO", "Managing Director", "VP Operations"],
                    seniority=["executive"], experience=["new", "intermediate"],
                    goal=["get visibility across teams", "scale operations"],
                    gender=[("male", 6), ("female", 4)], age=["35-44", "45-54", "55-64"],
                    feedback=["Show me ROI numbers from similar companies.", "Enterprise pricing should be public."]),
    ),
    "operator": dict(  # existing customer / project lead
        weight=0.22, device=(0.85, 0.12), weekday=0.9, orgish=0.6,
        referrers=[("", 7), ("https://mail.google.com/", 1)], campaigns=[("onboarding-nurture", 0.2)], email=0.2,
        entry=["/app/onboarding", "/app/dashboard", "/help", "/help/import"],
        pages=[("/app/onboarding/import", 3), ("/app/onboarding/invite", 3), ("/app/dashboard", 5),
               ("/app/projects", 4), ("/help/import", 3), ("/help/recurring-tasks", 2), ("/help/permissions", 2),
               ("/docs/getting-started", 2), ("/app/billing", 1), ("/app/settings/cancel", 0.25)],
        searches=[("invite users", 6), ("export csv", 5), ("recurring tasks", 0), ("gantt chart", 0),
                  ("permissions", 4), ("import excel", 3)],
        friction=[("/app/onboarding/import", "form_error", 0.4), ("/app/onboarding/import", "error", 0.15),
                  ("/help/recurring-tasks", "u_turn", 0.3), ("/app/projects", "rage_click", 0.15)],
        conversions=[("team_invited", 0.45, "/app/onboarding/invite"), ("article_helpful", 0.25, "/help/import")],
        sessions=(2, 9), depth=(3, 10),
        survey=dict(role=["Project Manager", "Operations Lead", "Team Lead", "Office Manager"],
                    seniority=["manager", "individual contributor"], experience=["new", "intermediate", "expert"],
                    goal=["get the team onboarded", "track projects", "reduce status meetings"],
                    gender=[("female", 5), ("male", 5), ("prefer not to say", 1)],
                    age=["25-34", "35-44", "45-54"], nps=True,
                    feedback=["Import from Excel keeps failing on dates.", "We really need recurring tasks.",
                              "Permissions are hard to understand."]),
    ),
    "procurement": dict(
        weight=0.06, device=(0.95, 0.03), weekday=0.97, orgish=0.85,
        referrers=[("", 5), ("https://www.google.com/", 1)], campaigns=[],
        entry=["/pricing", "/legal/dpa", "/contact-sales"],
        pages=[("/pricing", 5), ("/legal/dpa", 3), ("/legal/terms", 2), ("/solutions/finance", 2),
               ("/contact-sales", 2), ("/app/billing", 1)],
        searches=[("invoice", 4), ("volume discount", 0), ("purchase order", 0)],
        friction=[("/contact-sales", "form_abandon", 0.35), ("/pricing", "u_turn", 0.2)],
        conversions=[("demo_booked", 0.25, "/contact-sales")],
        sessions=(1, 3), depth=(2, 6),
        survey=dict(role=["Procurement Manager", "Finance Controller", "Legal Counsel"],
                    seniority=["manager", "individual contributor"], experience=["intermediate"],
                    goal=["compare vendor costs", "check contract terms"],
                    gender=[("female", 5), ("male", 4)], age=["35-44", "45-54"],
                    feedback=["Need a quote PDF for approval."]),
    ),
    "job_seeker": dict(
        weight=0.08, device=(0.4, 0.58), weekday=0.5, orgish=0.05,
        referrers=[("https://www.linkedin.com/", 5), ("https://www.google.com/", 2)], campaigns=[],
        entry=["/careers", "/careers/backend-engineer", "/careers/product-designer"],
        pages=[("/careers", 4), ("/careers/backend-engineer", 2), ("/careers/product-designer", 2), ("/", 1),
               ("/blog/culture", 2), ("/customers", 1)],
        searches=[("remote", 4), ("salary", 0), ("internship", 0)],
        friction=[("/careers/apply", "form_abandon", 0.4), ("/careers/apply", "form_error", 0.2)],
        conversions=[("application", 0.2, "/careers/apply")],
        sessions=(1, 2), depth=(2, 5),
        survey=None,
    ),
    "researcher": dict(
        weight=0.04, device=(0.75, 0.2), weekday=0.7, orgish=0.0,
        referrers=[("https://scholar.google.com/", 3), ("https://www.google.com/", 3)], campaigns=[],
        entry=["/research/state-of-work-2026", "/blog/remote-collaboration"],
        pages=[("/research/state-of-work-2026", 4), ("/blog/remote-collaboration", 3), ("/blog/content-calendar", 1),
               ("/guides/okr", 2)],
        searches=[("methodology", 0), ("dataset download", 0), ("report 2026", 3)],
        friction=[("/research/state-of-work-2026", "dead_click", 0.3)],
        conversions=[],
        download=True, sessions=(1, 2), depth=(1, 4),
        survey=dict(role=["Student", "PhD Researcher"], seniority=["student"], experience=["new"],
                    goal=["cite workplace statistics"], gender=[("female", 5), ("male", 4), ("non-binary", 1)],
                    age=["18-24", "25-34"], feedback=["Please publish the methodology."]),
    ),
}

COUNTRIES = [("DE", 30), ("GB", 12), ("FR", 9), ("NL", 8), ("AT", 6), ("CH", 6), ("ES", 6), ("IT", 6), ("SE", 5),
             ("IE", 4), ("PL", 4), ("US", 4)]


def _wchoice(rng: random.Random, items):
    vals, weights = zip(*items)
    return rng.choices(vals, weights=weights, k=1)[0]


class DemoConnector:
    name = "demo"

    def __init__(self, visitors: int = 2500, seed: int = 42, now: datetime | None = None):
        self.n = visitors
        self.seed = seed
        self.now = now or datetime.now(timezone.utc)

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        rng = random.Random(self.seed)
        names = list(ARCHETYPES)
        weights = [ARCHETYPES[a]["weight"] for a in names]
        for v in range(self.n):
            arch_name = rng.choices(names, weights=weights, k=1)[0]
            a = ARCHETYPES[arch_name]
            vid = f"demo-v{v}"
            consent = Consent(analytics=rng.random() < 0.82)
            if consent.analytics:
                consent.enrichment = rng.random() < 0.7
                consent.research = rng.random() < 0.85
            org_idx = rng.randrange(len(ORGS)) if rng.random() < a["orgish"] else None
            ip = f"10.{org_idx + 1}.{rng.randrange(255)}.{rng.randrange(255)}" if org_idx is not None \
                else f"192.168.{rng.randrange(255)}.{rng.randrange(255)}"
            country = ORGS[org_idx][4] if org_idx is not None else _wchoice(rng, COUNTRIES)
            r = rng.random()
            device = "desktop" if r < a["device"][0] else "mobile" if r < a["device"][0] + a["device"][1] else "tablet"
            n_sessions = rng.randint(*a["sessions"])
            first_start = self.now - timedelta(days=rng.uniform(1, 88), hours=rng.uniform(0, 10))
            declared = self._survey(rng, a) if a.get("survey") and rng.random() < 0.2 else {}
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
                yield self._session(rng, a, vid, f"{vid}-s{s}", t, s, consent, ip, country, device,
                                    declared if s == n_sessions - 1 else {})

    def _session(self, rng, a, vid, sid, start, idx, consent, ip, country, device, declared) -> RawSession:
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
        url = rng.choice(a["entry"]) if idx == 0 else _wchoice(rng, a["pages"])
        if rng.random() < 0.15:
            url += "?utm_source=x&email=someone@example.com"   # PII that the pipeline must strip
        depth = rng.randint(*a["depth"])
        visited = []
        for _ in range(depth):
            events.append(Event(t, "pageview", url))
            visited.append(url)
            t += timedelta(seconds=rng.uniform(8, 90))
            if rng.random() < 0.5:
                events.append(Event(t, "scroll", url, {"depth": rng.choice([25, 50, 75, 90, 100])}))
            for page, ftype, p in a["friction"]:
                if url.startswith(page) and rng.random() < p:
                    for _ in range(3 if ftype == "rage_click" else 1):
                        events.append(Event(t, ftype, url, {"element": "button" if ftype != "u_turn" else ""}))
                        t += timedelta(seconds=1)
            if rng.random() < 0.18:
                q, res = _wchoice(rng, [((qq, r), max(r, 1)) for qq, r in a["searches"]])
                events.append(Event(t, "search", url, {"query": q, "results": res}))
                t += timedelta(seconds=5)
            if a.get("download") and rng.random() < 0.15:
                events.append(Event(t, "download", url, {"file": "whitepaper.pdf"}))
            url = _wchoice(rng, a["pages"])
            # friction pages that aren't in the page pool (e.g. /careers/apply) get visited near the end
            for page, _, _ in a["friction"]:
                if page not in dict(a["pages"]) and rng.random() < 0.15:
                    url = page
        for goal, p, page in a["conversions"]:
            boost = 1.6 if idx > 0 else 0.8
            if rng.random() < p * boost / 3:
                events.append(Event(t, "pageview", page))
                t += timedelta(seconds=20)
                events.append(Event(t, "conversion", page, {"goal": goal}))
                break
        return RawSession(
            source="demo", raw_session_id=sid, raw_visitor_id=vid, started_at=start, events=events,
            consent=consent, ip=ip, user_agent="Mozilla/5.0 (demo)", referrer=ref, utm=utm,
            device=device, country=country, language=rng.choice(["de", "en", "en", "fr"]), declared=declared)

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
