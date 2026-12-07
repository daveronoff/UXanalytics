"""End-to-end tests on the Miltenyi demo profile, Google Analytics only unless stated."""
import json
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.connectors.demo import DemoConnector, load_demo
from uxa.engine import Engine, Settings
from uxa.enrichment.derived import derive_signals
from uxa.model import Event, Session
from uxa.taxonomy import Taxonomy

SITE = "miltenyi"
SECRET = "test-secret-0123456789"
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)   # demo data is dated relative to this


def make_engine(sources=("ga4", "ga4_demographics"), visitors=2000):
    eng = Engine(Settings(site=SITE, db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(sources, visitors=visitors)
    return eng


@pytest.fixture(scope="module")
def engine():
    return make_engine()


@pytest.fixture(scope="module")
def result(engine):
    return engine.analyze()


# ------------------------------------------------------------------ taxonomy

def test_locale_prefix_is_stripped():
    tax = Taxonomy.load(f"config/sites/{SITE}/taxonomy.yaml")
    assert tax.normalize("/DE-en/products/cd4-microbeads-human.html?x=1") == "/products/cd4-microbeads-human.html"
    assert tax.page("/GB-en/products/tigit-antibody-anti-human-4e1-2.html").topic == "antibody product page"
    assert tax.page("/DE-en/products/clinimacs-prodigy.html").topic == "GMP and clinical product page"


def test_every_demo_page_is_mapped():
    tax = Taxonomy.load(f"config/sites/{SITE}/taxonomy.yaml")
    cfg = load_demo(SITE)
    unmapped = [p for a in cfg["archetypes"].values() for p in [*a["entry"], *(x for x, _ in a["pages"])]
                if (r := tax.page(cfg["path_prefix"].format(country="US") + p)) is None or r.topic in {"product catalog", "other product page"}]
    assert not unmapped, unmapped


# ------------------------------------------------------------------ GA4-only data

def test_ga4_only_data_has_no_ip_survey_or_click_events(engine, result):
    sessions = engine.store.all()
    assert all(s.source == "ga4" and s.org is None and not s.declared for s in sessions)
    types = {e.type for s in sessions for e in s.events}
    assert not types & {"rage_click", "dead_click", "error", "form_error"}
    assert {"u_turn", "form_abandon", "form_retry", "search_refine", "search_exit", "quick_exit"} <= types
    assert result["available"] == {"organizations": False, "click_signals": False, "demographics": True, "survey": False}


def test_derived_signal_rules():
    t = datetime(2026, 11, 1, tzinfo=timezone.utc)
    ev = [Event(t, "pageview", "/a"), Event(t + timedelta(seconds=20), "pageview", "/b"),
          Event(t + timedelta(seconds=24), "pageview", "/a"),
          Event(t + timedelta(seconds=30), "form_start", "/a"), Event(t + timedelta(seconds=60), "form_start", "/a"),
          Event(t + timedelta(seconds=90), "search", "/a", {"query": "x"}),
          Event(t + timedelta(seconds=100), "search", "/a", {"query": "x y"})]
    s = Session("s", "v", "ga4", t, ev, "direct", None, None, "desktop", "DE", "en")
    types = [e.type for e in derive_signals(s).events if e.props.get("derived")]
    assert {"u_turn", "form_retry", "form_abandon", "search_refine", "search_exit"} <= set(types)


def test_search_gaps_are_struggle_rate_based(result):
    gaps = [g["query"] for g in result["needs"]["content_gaps"]]
    assert result["needs"]["content_gaps_basis"] == "derived"
    assert "cd4 microbeads" not in gaps                       # popular, not a gap
    assert {"lot certificate download", "supplier self-disclosure", "panel builder"} & set(gaps)


# ------------------------------------------------------------------ hypotheses & confidence

def test_hypotheses_matched_and_unsupported_reported(result):
    titles = {p["title"] for p in result["personas"] if p["identity_source"] == "assumption"}
    assert {"bench scientist", "cell therapy developer", "core facility specialist", "procurement specialist",
            "job seeker"} <= titles
    assert any(h["id"] == "distributor" for h in result["unsupported_hypotheses"])


def test_behaviour_only_confidence_is_capped(result):
    for p in result["personas"]:
        c = p["claims"]["identity"]
        assert c["basis"] in ("assumption", "validated")
        assert c["score"] <= 0.85
    bench = next(p for p in result["personas"] if p["title"] == "bench scientist")
    assert bench["claims"]["identity"]["confidence"] == "medium"


def test_survey_validates_roles():
    r = make_engine(("ga4", "survey"), visitors=1500).analyze()
    assert any(p["claims"]["identity"]["basis"] == "validated" for p in r["personas"])


def test_assumption_register_covers_all_areas(result):
    areas = {a["area"] for a in result["assumptions"]}
    assert {"persona", "job", "need", "journey", "pain"} <= areas
    for a in result["assumptions"]:
        assert a["confidence"] in ("low", "medium", "high") and a["why"]


# ------------------------------------------------------------------ persona scope

def test_every_persona_has_a_full_view(result):
    for p in result["personas"]:
        for key in ("tasks", "pains", "needs", "journey", "journey_map", "trends", "insights", "who", "metrics"):
            assert key in p, key
        assert "_members" not in p and "_sig" not in p


def test_k_anonymity_holds(result):
    k = result["k_anonymity"]

    def walk(x):
        if isinstance(x, dict):
            v = x.get("visitors")
            if isinstance(v, int):
                assert v == 0 or v >= k, x
            for y in x.values():
                walk(y)
        elif isinstance(x, list):
            for y in x:
                walk(y)
    walk({key: v for key, v in result.items() if key not in ("metrics", "privacy", "connectors")})


def test_no_pii_in_output(result):
    blob = json.dumps(result)
    assert "@example.com" not in blob and "192.168." not in blob and "religion" not in blob


def test_trends_detect_release_regression(result):
    cart = next(p for p in result["trends"]["pains"] if p["where"].startswith("/shop/cart") and p["signal"] == "form_retry")
    assert cart["direction"] in ("rising", "new")
    assert cart["linked_event"]["id"] == "webshop_release"
    assert cart["linked_event"]["claim"]["basis"] == "assumption"


# ------------------------------------------------------------------ connectors & sedcards

def test_connecting_mouseflow_and_company_lookup_adds_data():
    r = make_engine(("ga4", "mouseflow", "ip_company"), visitors=1500).analyze()
    assert r["available"]["click_signals"] and r["available"]["organizations"]
    assert any(p["basis"] == "measured" for p in r["pains"])
    assert r["journey_map"]["stages"][0]["claims"]["feeling"]["confidence"] == "medium"


def test_api_connectors_cards_and_scope(engine, monkeypatch):
    monkeypatch.setenv("UXA_DEMO", "0")
    client = TestClient(create_app(engine))
    status = {c["id"]: c["status"] for c in client.get("/api/connectors").json()}
    assert status["ga4"] == "connected" and status["mouseflow"] == "available" and status["crm"] == "planned"
    template = client.get("/api/persona-cards/template").json()
    cards = {"personas": [*template["personas"],
                          {"name": "Petra", "title": "Hospital pharmacist", "role": "pharmacist", "key_pages": ["/legal"]}]}
    r = client.post("/api/persona-cards", json={"content": json.dumps(cards)})
    assert r.status_code == 200 and r.json()["cards"] == 2
    a = client.get("/api/analysis").json()
    team = [p for p in a["personas"] if p["identity_source"] == "team"]
    assert team and team[0]["team_card"]["checks"]
    # the description must use the sedcard's name, not the hypothesis it replaced
    assert team[0]["summary"].startswith(team[0]["alias"])
    replaced = team[0]["hypothesis"]["alias"] if team[0].get("hypothesis") else None
    assert not replaced or replaced not in team[0]["summary"]
    assert not any(replaced and replaced in i["title"] for i in a["insights"]["items"])
    assert any(u["name"] == "Petra" for u in a["cards"]["unmatched"])
    # View and edit uploaded persona cards via GET / PUT
    stored = client.get("/api/persona-cards").json()
    assert len(stored) == 2 and stored[1]["name"] == "Petra"
    edited = [
        {**stored[0], "name": "Dr. Lena Updated", "segment": "Life science"},
        {**stored[1], "title": "Clinical pharmacist"},
    ]
    put_r = client.put("/api/persona-cards", json={"personas": edited})
    assert put_r.status_code == 200 and put_r.json()["cards"] == 2
    after_put = client.get("/api/persona-cards").json()
    assert after_put[0]["name"] == "Dr. Lena Updated" and after_put[0]["segment"] == "Life science"
    assert after_put[1]["title"] == "Clinical pharmacist"
    # Validation: a card without name or title is rejected
    assert client.put("/api/persona-cards", json={"personas": [{"description": "No name"}]}).status_code == 400
    assert client.post("/api/persona-cards", json={"content": "not: [valid"}).status_code == 400
    assert client.delete("/api/persona-cards").json()["cards"] == 0
    assert client.get("/").status_code == 200


def test_ui_sections_have_their_own_urls(engine, monkeypatch):
    monkeypatch.setenv("UXA_DEMO", "0")
    client = TestClient(create_app(engine))
    for path in ("/", "/trends", "/personas", "/personas/charlie", "/connectors"):
        r = client.get(path)
        assert r.status_code == 200 and "uxa-app-shell" in r.text, path
    assert client.get("/not-a-section").status_code == 404
    assert client.get("/static/app/shell.js").status_code == 200
    assert client.get("/healthz").status_code == 200


def test_persona_jobs_fit_the_role_or_enough_of_the_persona(result):
    luca = next(p for p in result["personas"] if p["title"] == "job seeker")
    own = [t for t in luca["tasks"] if t["core"]]
    assert {t["id"] for t in own} <= {"find_job"} | {t["id"] for t in luca["tasks"] if t["share"] >= 0.10}
    assert len(luca["jobs"]) == len(own[:3])
    assert all("experiment" not in j and "clinic" not in j for j in luca["jobs"])
    assert "isolate a specific cell type" not in luca["summary"]
    for p in result["personas"]:                       # side trips are listed, never as jobs
        for x in p["jobs_also_seen"]:
            assert x["share"] < 0.10


def test_job_statements_use_the_role_situation():
    tax = Taxonomy.load(f"config/sites/{SITE}/taxonomy.yaml")
    assert "employer" in tax.situation("direct", "job_seeker")
    assert tax.situation("organic", "research_scientist") == tax.situations["organic"]
    assert "find a job that fits my skills and goals" in tax.role_needs("job_seeker")
