"""Goals and Page mapping: settings edited in the app, laid over taxonomy.yaml."""
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.engine import Engine, Settings
from uxa.model import Event, Session
from uxa.taxonomy import Taxonomy
from uxa import site_settings

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"


@pytest.fixture(scope="module")
def client():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=600)
    return TestClient(create_app(eng)), eng


def ev(t, url="", **props):
    return Event(ts=NOW, type=t, url=url, props=props)


def test_goal_counts_key_events_and_goal_pages():
    tax = Taxonomy({"key_conversions": ["purchase"], "goal_pages": [{"pattern": "thank-you", "label": "Form sent"}],
                    "pages": []})
    assert tax.goal(ev("conversion", goal="purchase")) == "purchase"
    assert tax.goal(ev("conversion", goal="sign_up")) is None
    assert tax.goal(ev("pageview", "/contact/thank-you.html")) == "Form sent"
    assert tax.goal(ev("pageview", "/products/x.html")) is None


def test_custom_rules_win_over_file_rules():
    base = {"pages": [{"pattern": "^/products/", "topic": "product page", "stage": "consideration"}]}
    tax = site_settings.build(base, {"custom_pages": [{"pattern": "^/products/sale", "topic": "sale", "stage": "decision"}]})
    assert tax.page("/products/sale-items").stage == "decision"
    assert tax.page("/products/sale-items").source == "custom"
    assert tax.page("/products/other").stage == "consideration"


@pytest.mark.parametrize("bad", [
    {"custom_pages": [{"pattern": "([", "topic": "x", "stage": "decision"}]},
    {"custom_pages": [{"pattern": "^/a", "topic": "", "stage": "decision"}]},
    {"custom_pages": [{"pattern": "^/a", "topic": "x", "stage": "nowhere"}]},
    {"key_conversions": ["has space"]},
    {"feeling": {"band": 0.9}},
])
def test_invalid_settings_are_refused(bad):
    with pytest.raises(site_settings.SettingsError):
        site_settings.clean(bad)


def test_test_url_accepts_full_addresses():
    tax = Taxonomy({"site": {"locale_prefix": "^/[A-Z]{2}-[a-z]{2}(?=/|$)"},
                    "pages": [{"pattern": "^/products/", "topic": "product page", "stage": "consideration"}]})
    r = site_settings.test_url(tax, "https://www.example.com/DE-en/products/x.html?y=1")
    assert r["path"] == "/products/x.html" and r["rule"]["topic"] == "product page"
    assert site_settings.test_url(tax, "/nothing")["rule"] is None


def test_goals_api_round_trip(client):
    c, eng = client
    g = c.get("/api/settings/goals").json()
    assert any(e["seen"] for e in g["events"])
    before = eng.analyze()["metrics"]
    r = c.put("/api/settings/goals", json={"key_conversions": ["job_application"],
                                          "goal_pages": [{"pattern": "thank-you", "label": "Form sent"}]})
    assert r.status_code == 200, r.text
    body = r.json()
    assert [e["name"] for e in body["events"] if e["selected"]] == ["job_application"]
    assert body["goal_pages"][0]["label"] == "Form sent" and body["customised"]
    assert eng.analyze()["metrics"] != before          # the analysis was rebuilt with the new goals
    r = c.put("/api/settings/goals", json={"key_conversions": None, "goal_pages": None})
    assert not r.json()["customised"]


def test_pages_api_round_trip(client):
    c, eng = client
    p = c.get("/api/settings/pages").json()
    assert p["rules"] and all(r["source"] == "site" for r in p["rules"])
    assert c.put("/api/settings/pages", json={"custom_pages": [{"pattern": "([", "topic": "x", "stage": "decision"}]}).status_code == 400
    r = c.put("/api/settings/pages", json={"custom_pages": [{"pattern": "^/company", "topic": "about us", "stage": "awareness"}],
                                          "feeling": {"band": 1.5}})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["rules"][0]["source"] == "custom" and body["feeling"]["band"] == 1.5
    t = c.get("/api/settings/pages/test", params={"url": "/DE-en/company/history"}).json()
    assert t["rule"]["topic"] == "about us"
    c.put("/api/settings/pages", json={"custom_pages": None, "feeling": None})
    assert c.get("/api/settings/pages").json()["rules"][0]["source"] == "site"


def test_settings_survive_a_restart(tmp_path):
    db = str(tmp_path / "s.sqlite")
    eng = Engine(Settings(site="miltenyi", db_path=db, secret=SECRET), clock=lambda: NOW)
    eng.update_site_settings({"goal_pages": [{"pattern": "thank-you", "label": "Form sent"}]})
    again = Engine(Settings(site="miltenyi", db_path=db, secret=SECRET), clock=lambda: NOW)
    assert again.taxonomy.goal_pages[0][1] == "Form sent"
