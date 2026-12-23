"""Tests for first-class JTBD model, PageRule roles/needs inheritance, goal rename cascading, and strict RBAC."""
from __future__ import annotations

import json
import shutil
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.engine import Engine, Settings
from uxa.model import Consent, Event, RawSession
from uxa.sites import Sites

ROOT = Path(__file__).resolve().parent.parent
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"
SHOP = {
    "site": {"name": "Kids book shop", "domain": "kids-books.example"},
    "roles": {"parent": {"label": "Parent"}, "teacher": {"label": "Teacher"}},
    "role_groups": {"all": {"label": "Visitors", "color": 1, "roles": ["parent", "teacher"]}},
    "pages": [{"pattern": "^/books/", "topic": "book page", "stage": "consideration", "roles": {"parent": 1}},
              {"pattern": "^/$", "topic": "home", "stage": "awareness"}],
    "tasks": [{"id": "buy_book", "label": "Buy a book", "start": ["^/books/"], "success_pages": ["^/checkout/done"],
               "job": {"motivation": "find a book my child enjoys", "outcome": "a happy reader"}}],
}


def test_settings_routes_rbac_and_per_site_downgrade(monkeypatch, tmp_path):
    monkeypatch.setenv("UXA_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    monkeypatch.setenv("UXA_PSEUDONYM_SECRET", SECRET)
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-password-1")
    for k in ("UXA_DB", "UXA_USERS", "UXA_ADMIN_TOKEN", "RAILWAY_VOLUME_MOUNT_PATH"):
        monkeypatch.delenv(k, raising=False)
    builtin = tmp_path / "builtin"
    shutil.copytree(ROOT / "config/sites/miltenyi", builtin / "miltenyi")
    shop = tmp_path / "sites" / "kids-books"
    shop.mkdir(parents=True)
    (shop / "taxonomy.yaml").write_text(json.dumps(SHOP))
    (shop / "site.json").write_text(json.dumps({"name": "Kids book shop", "status": "active"}))
    import uxa.connectors.demo as demo
    monkeypatch.setattr(demo, "demo_path", lambda site: builtin / site / "demo.yaml")

    sites = Sites(default="miltenyi", builtin_dir=builtin, user_dir=tmp_path / "sites")
    app = create_app(sites=sites)

    def login(email, pw):
        c = TestClient(app)
        res = c.post("/api/auth/login", json={"email": email, "password": pw})
        assert res.status_code == 200
        return c

    admin = login("admin@example.com", "admin-password-1")
    assert admin.post("/api/users", json={
        "email": "viewer@example.com", "name": "Viewer", "role": "viewer", "password": "viewer-pass-123",
    }).status_code == 200
    assert admin.post("/api/users", json={
        "email": "scoped@example.com", "name": "Scoped", "role": "editor", "password": "scoped-pass-123",
        "sites": {"miltenyi": "editor", "kids-books": "viewer"},
    }).status_code == 200

    anon = TestClient(app)
    viewer = login("viewer@example.com", "viewer-pass-123")
    scoped = login("scoped@example.com", "scoped-pass-123")

    editor_routes = [
        ("GET", "/api/settings/goals", None),
        ("PUT", "/api/settings/goals", {"goal_pages": []}),
        ("GET", "/api/settings/pages", None),
        ("PUT", "/api/settings/pages", {"custom_pages": []}),
        ("GET", "/api/settings/pages/test?url=/shop/cart", None),
        ("POST", "/api/settings/pages/test", {"url": "/shop/cart"}),
        ("GET", "/api/settings/tasks", None),
        ("PUT", "/api/settings/tasks", {"tasks": None}),
        ("GET", "/api/settings/jtbd", None),
        ("PUT", "/api/settings/jtbd", {"jobs": None}),
    ]
    admin_routes = [
        ("GET", "/api/settings/tracker", None),
        ("PUT", "/api/settings/tracker", {"tool": ""}),
    ]

    for method, url, payload in editor_routes + admin_routes:
        assert anon.request(method, url, json=payload).status_code == 401, (method, url)
        assert viewer.request(method, url, json=payload).status_code == 403, (method, url)

    assert viewer.get("/api/analysis").status_code == 200
    assert viewer.get("/api/jtbd").status_code == 200
    assert viewer.get("/api/tasks/find_reagent").status_code == 200

    for method, url, payload in editor_routes:
        assert scoped.request(method, url, json=payload).status_code == 200, (method, url)
    for method, url, payload in admin_routes:
        assert scoped.request(method, url, json=payload).status_code == 403, (method, url)

    for method, url, payload in editor_routes:
        sep = "&" if "?" in url else "?"
        assert scoped.request(method, f"{url}{sep}site=kids-books", json=payload).status_code == 403, (method, url)
    assert scoped.get("/api/analysis?site=kids-books").status_code == 200

    for method, url, payload in admin_routes + [("GET", "/api/settings/jtbd", None), ("PUT", "/api/settings/jtbd", {"situations": {"organic": "testing"}})]:
        assert admin.request(method, url, json=payload).status_code == 200, (method, url)
    assert any(e["action"] == "site_settings" and e["detail"].get("by") == "admin@example.com"
               for e in sites.engine("miltenyi").store.audit_entries())


def test_jtbd_1_to_1_hydration_and_backward_compatibility():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=300)
    r = eng.analyze()

    assert "jobs" in r and r["jobs"]
    tasks_by_id = {t["id"]: t for t in r["tasks"]}
    for j in r["jobs"]:
        t = tasks_by_id[j["id"]]
        assert j["task_ids"] == [t["id"]]
        assert j["opportunity"] == t["opportunity"]
        assert j["satisfaction"] == t["satisfaction"]
        assert j["importance"] == t["importance"]
        assert j["job_dimension"] == t["job_dimension"]
    assert any(j["job_dimension"] == "emotional" for j in r["jobs"])
    assert any(j["job_dimension"] == "social" for j in r["jobs"])

    assert r["personas"]
    for p in r["personas"]:
        assert isinstance(p["jobs"], list) and all(isinstance(x, str) for x in p["jobs"])
        assert isinstance(p["jtbd"], list) and all(isinstance(x, dict) for x in p["jtbd"])

    client = TestClient(create_app(eng))
    jtbd = client.get("/api/jtbd").json()
    assert jtbd and all({"id", "task", "situation", "motivation", "outcome", "text", "dimension", "importance",
                         "satisfaction", "opportunity", "task_ids"} <= set(row) for row in jtbd)
    assert client.get("/api/export/jobs.csv").status_code == 200


def test_jtbd_1_to_n_tasks_roles_situations_and_validation(tmp_path):
    tax_path = tmp_path / "taxonomy.yaml"
    tax_path.write_text(json.dumps({
        "site": {"name": "Test Lab", "domain": "lab.example"},
        "roles": {
            "procurement": {"label": "Purchasing", "tasks": ["order_online"]},
            "research_scientist": {"label": "Scientist", "tasks": ["find_reagent"]},
        },
        "role_groups": {"all": {"label": "All", "color": 1, "roles": ["procurement", "research_scientist"]}},
        "pages": [
            {"pattern": "^/shop/cart", "topic": "cart", "stage": "decision", "roles": {"procurement": 2}},
            {"pattern": "^/po", "topic": "po", "stage": "decision", "roles": {"procurement": 2}},
            {"pattern": "^/products", "topic": "products", "stage": "consideration", "roles": {"research_scientist": 2}},
            {"pattern": "^/done", "topic": "done", "stage": "decision"},
        ],
        "tasks": [
            {"id": "order_online", "label": "Order online", "start": ["^/shop/cart"], "success_pages": ["^/done"],
             "job": {"motivation": "order online", "outcome": "fast delivery", "dimension": "functional"}},
            {"id": "procurement_order", "label": "Order via PO", "start": ["^/po"], "success_pages": ["^/done"],
             "job": {"motivation": "order via PO", "outcome": "compliance", "dimension": "functional"}},
            {"id": "find_reagent", "label": "Find reagent", "start": ["^/products"], "success_pages": ["^/done"],
             "job": {"motivation": "find reagent", "outcome": "good assay", "dimension": "functional"}},
        ],
    }))
    eng = Engine(Settings(site="custom", db_path=":memory:", taxonomy_path=str(tax_path), secret=SECRET, k_anon=2),
                 clock=lambda: NOW)
    sessions = [
        # V1 fails order_online in session 1, then succeeds procurement_order in session 2 -> succeeds at 1:N job once
        RawSession("ga4", "s1a", "v1", NOW - timedelta(days=2),
                   [Event(NOW - timedelta(days=2), "pageview", "/shop/cart")], Consent(analytics=True)),
        RawSession("ga4", "s1b", "v1", NOW - timedelta(days=1),
                   [Event(NOW - timedelta(days=1), "pageview", "/po"),
                    Event(NOW - timedelta(days=1, minutes=-1), "pageview", "/done")], Consent(analytics=True)),
        # V2 fails order_online
        RawSession("ga4", "s2", "v2", NOW - timedelta(days=2),
                   [Event(NOW - timedelta(days=2), "pageview", "/shop/cart")], Consent(analytics=True)),
        # V3..V5 succeed order_online
        *[RawSession("ga4", f"s{i}", f"v{i}", NOW - timedelta(days=2),
                     [Event(NOW - timedelta(days=2), "pageview", "/shop/cart"),
                      Event(NOW - timedelta(days=2, minutes=-1), "pageview", "/done")], Consent(analytics=True))
          for i in (3, 4, 5)],
        # V6..V11: 6 engaged scientist sessions so len(plist) >= 10 forms personas without touching acquire_reagents
        *[RawSession("ga4", f"s{i}", f"v{i}", NOW - timedelta(days=2),
                     [Event(NOW - timedelta(days=2), "pageview", "/products"),
                      Event(NOW - timedelta(days=2, minutes=-1), "pageview", "/done")], Consent(analytics=True))
          for i in range(6, 12)],
    ]
    eng.ingest(sessions)
    client = TestClient(create_app(eng))

    payload = {
        "jobs": [{
            "id": "acquire_reagents",
            "label": "Acquire reagents",
            "situation": "our lab needs consumables",
            "motivation": "order reagents via webshop or PO",
            "outcome": "keep experiments running",
            "dimension": "social",
            "importance": 9,
            "roles": ["procurement", "research_scientist"],
            "task_ids": ["order_online", "procurement_order"],
        }],
        "situations": {"organic": "I am comparing suppliers online"},
    }
    res = client.put("/api/settings/jtbd", json=payload)
    assert res.status_code == 200, res.text
    assert res.json()["customised"] is True
    assert eng.taxonomy.situations["organic"] == "I am comparing suppliers online"
    assert {"order_online", "procurement_order"} <= eng.taxonomy.role_tasks["procurement"]
    assert {"order_online", "procurement_order"} <= eng.taxonomy.role_tasks["research_scientist"]

    analysis = eng.analyze()
    job = next(j for j in analysis["jobs"] if j["id"] == "acquire_reagents")
    assert job["visitors"] == 5 and job["success_rate"] == 0.8 and job["satisfaction"] == 8.0
    assert job["opportunity"] == 10.0 and job["job_dimension"] == "social"
    assert any(t["id"] == "order_online" for t in job["tasks"])
    assert any(p["jtbd"] and any(x["id"] == "acquire_reagents" and x["fits_role"] for x in p["jtbd"])
               for p in analysis["personas"])

    for bad in (
        {"jobs": [{**payload["jobs"][0], "dimension": "magical"}]},
        {"jobs": [{**payload["jobs"][0], "importance": 0}]},
        {"jobs": [{**payload["jobs"][0], "importance": 11}]},
        {"jobs": [{**payload["jobs"][0], "roles": ["wizard"]}]},
        {"jobs": [{**payload["jobs"][0], "task_ids": ["missing_task"]}]},
        {"jobs": [{**payload["jobs"][0], "motivation": "diagnose health condition"}]},
    ):
        assert client.put("/api/settings/jtbd", json=bad).status_code == 400, bad

    reset = client.put("/api/settings/jtbd", json={"jobs": None, "situations": None})
    assert reset.status_code == 200 and reset.json()["customised"] is False


def test_custom_pages_preserve_roles_and_needs():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    client = TestClient(create_app(eng))

    res = client.put("/api/settings/pages", json={
        "custom_pages": [{"pattern": "^/resources/technical-documents", "topic": "compliance docs", "stage": "decision"}],
    })
    assert res.status_code == 200, res.text
    rule = eng.taxonomy.page("/resources/technical-documents")
    assert rule is not None and rule.source == "custom"
    assert rule.topic == "compliance docs" and rule.stage == "decision"
    assert rule.roles == {"qa_regulatory": 2.5, "cgt_manufacturing": 0.5}
    assert rule.needs == ["get certificates and SDS for compliance documentation"]

    res2 = client.put("/api/settings/pages", json={
        "custom_pages": [{"pattern": "^/custom-zone", "topic": "custom zone", "stage": "awareness",
                          "roles": {"procurement": 1.5}, "needs": ["check supplier terms"]}],
    })
    assert res2.status_code == 200, res2.text
    first_rule = res2.json()["rules"][0]
    assert first_rule["roles"] == {"procurement": 1.5} and first_rule["needs"] == ["check supplier terms"]

    assert client.put("/api/settings/pages", json={
        "custom_pages": [{"pattern": "^/bad", "topic": "x", "stage": "awareness", "roles": {"wizard": 1.0}}],
    }).status_code == 400
    assert client.put("/api/settings/pages", json={
        "custom_pages": [{"pattern": "^/bad", "topic": "x", "stage": "awareness", "needs": ["religious belief"]}],
    }).status_code == 400


def test_goal_page_rename_cascades_to_tasks_and_completes_tasks_exposed():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=200)
    r = eng.analyze()
    assert r["tracker"] == {"tool": ""}
    goals = {g["goal"]: g for g in r["trends"]["periods"]["current"]["goals"]}
    assert {"id": "order_online", "label": "Order products in the webshop"} in goals["Online order placed"]["completes_tasks"]
    assert {"id": "procurement_order", "label": "Order through procurement"} in goals["Purchase order sent"]["completes_tasks"]

    client = TestClient(create_app(eng))
    current_gp = client.get("/api/settings/goals").json()["goal_pages"]
    renamed_gp = [
        {**g, "label": "Webshop order confirmed"} if g["label"] == "Online order placed" else g
        for g in current_gp
    ]
    res = client.put("/api/settings/goals", json={"goal_pages": renamed_gp})
    assert res.status_code == 200, res.text
    assert eng.taxonomy.task("order_online").success_goals == ["Webshop order confirmed"]
    assert eng.taxonomy.goal_page("/shop/checkout/confirmation/123") == "Webshop order confirmed"
