"""Tasks: success from page goals (Mouseflow has no conversion events), the step funnel, the task
page API, editing tasks in Setup › Tasks, and the goals behind the key conversion rate."""
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from uxa import site_settings
from uxa.analysis.profiles import detect_tasks
from uxa.api import create_app
from uxa.engine import Engine, Settings
from uxa.model import Event, Session
from uxa.taxonomy import Taxonomy

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"

TAX = {
    "site": {"locale_prefix": "^/[A-Z]{2}-[a-z]{2}(?=/|$)"},
    "pages": [],
    "goal_pages": [{"pattern": "^/support/ordering/purchase-order-confirmation", "label": "Purchase order sent"}],
    "tasks": [{"id": "po", "label": "Order through procurement", "start": ["^/support/ordering/(eprocurement|purchase-order-upload)"],
               "success_goals": ["Purchase order sent"],
               "steps": [{"label": "Upload form", "pattern": "^/support/ordering/purchase-order-upload"}],
               "job": {"motivation": "order", "outcome": "comply"}}],
}


def visit(*paths, friction=None):
    evs = []
    for i, p in enumerate(paths):
        evs.append(Event(ts=NOW + timedelta(seconds=10 * i), type="pageview", url=f"/US-en{p}"))
        if friction and p == friction:
            evs.append(Event(ts=NOW + timedelta(seconds=10 * i + 1), type="rage_click", url=f"/US-en{p}"))
    return Session(session_id="s", visitor_id="v", source="mouseflow", started_at=NOW, events=evs, channel="direct",
                   referrer_domain=None, campaign=None, device="desktop", country=None, language=None)


def test_a_page_goal_completes_the_task():
    tax = Taxonomy(TAX)
    [a] = detect_tasks(visit("/support/ordering/eprocurement-solutions.html", "/support/ordering/purchase-order-upload.html",
                             "/support/ordering/purchase-order-confirmation"), tax)
    assert a.success and a.step == 1
    [b] = detect_tasks(visit("/support/ordering/eprocurement-solutions.html", "/support/ordering/purchase-order-upload.html",
                             friction="/support/ordering/purchase-order-upload.html"), tax)
    assert not b.success and b.step == 1 and b.friction_at == [("/support/ordering/purchase-order-upload.html", "rage_click")]
    [c] = detect_tasks(visit("/support/ordering/eprocurement-solutions.html"), tax)
    assert c.step == 0 and c.path == ["/support/ordering/eprocurement-solutions.html"]


def test_task_overrides_replace_rules_and_add_tasks():
    ov = site_settings.clean({"tasks": [
        {"id": "po", "label": "Order through procurement", "start": ["^/support/ordering"], "success_goals": ["Purchase order sent"]},
        {"label": "Download a manual", "start": ["^/manuals"], "success_events": ["download"]},
    ]})
    tax = site_settings.build(TAX, ov)
    po, new = tax.task("po"), tax.task("download_a_manual")
    assert po.start[0].pattern == "^/support/ordering" and po.source == "edited" and po.job["motivation"] == "order"
    assert new.source == "custom" and new.success_events == ["download"]


@pytest.mark.parametrize("bad", [
    {"tasks": [{"label": "", "start": ["^/a"], "success_events": ["download"]}]},
    {"tasks": [{"label": "X", "start": [], "success_events": ["download"]}]},
    {"tasks": [{"label": "X", "start": ["^/a"]}]},
    {"tasks": [{"label": "X", "start": ["(["], "success_events": ["download"]}]},
])
def test_invalid_tasks_are_refused(bad):
    with pytest.raises(site_settings.SettingsError):
        site_settings.clean(bad)


@pytest.fixture(scope="module")
def client():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=600)
    return TestClient(create_app(eng)), eng


def test_task_page_api(client):
    c, eng = client
    d = c.get("/api/tasks/procurement_order").json()
    assert d["definition"]["success_goals"] == ["Purchase order sent"]
    assert [s["step"] for s in d["funnel"]] == ["Started", "Purchase order upload form", "Succeeded"]
    shares = [s["share"] for s in d["funnel"]]
    assert shares[0] == 1 and shares == sorted(shares, reverse=True)
    assert d["personas"] and all(p["visitors"] >= d["k"] for p in d["personas"])
    assert all(p["visitors"] >= d["k"] for p in d["pages"])
    assert c.get("/api/tasks/nope").status_code == 404
    assert c.get("/api/tasks/procurement_order?persona=nobody").status_code == 404
    persona = d["personas"][0]["id"]
    assert c.get(f"/api/tasks/procurement_order?persona={persona}").status_code == 200


def test_conversion_rate_lists_its_goals(client):
    _, eng = client
    cur = eng.analyze()["trends"]["periods"]["current"]
    goals = {g["goal"]: g for g in cur["goals"]}
    assert "Purchase order sent" in goals and goals["Purchase order sent"]["kind"] == "page"
    assert max(g["share"] or 0 for g in goals.values()) <= cur["conversion_rate"] + 1e-9


def test_tasks_settings_round_trip(client):
    c, eng = client
    s = c.get("/api/settings/tasks").json()
    assert "Purchase order sent" in s["goals"] and not s["customised"]
    po = next(t for t in s["tasks"] if t["id"] == "procurement_order")
    body = {"tasks": [{**po, "steps": []}]}
    r = c.put("/api/settings/tasks", json=body)
    assert r.status_code == 200 and r.json()["customised"]
    assert eng.taxonomy.task("procurement_order").steps == []
    assert c.put("/api/settings/tasks", json={"tasks": [{**po, "start": []}]}).status_code == 400
    c.put("/api/settings/tasks", json={"tasks": None})
    assert eng.taxonomy.task("procurement_order").steps
    assert c.get("/jobs/procurement_order").status_code == 200 and c.get("/conversions").status_code == 200
