"""Several sites in one app: separate data and setup per site, the site switcher, roles per site."""
from __future__ import annotations

import json
import shutil
from datetime import datetime, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from uxa import auth
from uxa.api import create_app
from uxa.sites import Sites, slug

ROOT = Path(__file__).resolve().parent.parent
NOW = datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"
SHOP = {"site": {"name": "Kids book shop", "domain": "kids-books.example"},
        "roles": {"parent": {"label": "Parent"}, "teacher": {"label": "Teacher"}},
        "role_groups": {"all": {"label": "Visitors", "color": 1, "roles": ["parent", "teacher"]}},
        "pages": [{"pattern": "^/books/", "topic": "book page", "stage": "consideration", "roles": {"parent": 1}},
                  {"pattern": "^/$", "topic": "home", "stage": "awareness"}],
        "tasks": [{"id": "buy_book", "label": "Buy a book", "start": ["^/books/"], "success_pages": ["^/checkout/done"],
                   "job": {"motivation": "find a book my child enjoys", "outcome": "a happy reader"}}]}


@pytest.fixture()
def env(tmp_path, monkeypatch):
    """Miltenyi (built in, demo data) plus a shop added in the data folder, without demo data."""
    monkeypatch.setenv("UXA_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    monkeypatch.setenv("UXA_PSEUDONYM_SECRET", SECRET)
    for k in ("UXA_DB", "UXA_ADMIN_EMAIL", "UXA_ADMIN_PASSWORD", "UXA_USERS", "UXA_ADMIN_TOKEN", "RAILWAY_VOLUME_MOUNT_PATH",
              "MOUSEFLOW_WEBSITE_ID", "GA4_BQ_DATASET", "GA4_BQ_PROJECT"):
        monkeypatch.delenv(k, raising=False)
    builtin = tmp_path / "builtin"
    shutil.copytree(ROOT / "config/sites/miltenyi", builtin / "miltenyi")
    shop = tmp_path / "sites" / "kids-books"
    shop.mkdir(parents=True)
    (shop / "taxonomy.yaml").write_text(json.dumps(SHOP))
    (shop / "site.json").write_text(json.dumps({"name": "Kids book shop", "status": "active"}))
    import uxa.connectors.demo as demo
    monkeypatch.setattr(demo, "ROOT", tmp_path / "x")          # demo.yaml is read from config/sites/<id>
    monkeypatch.setattr(demo, "demo_path", lambda site: builtin / site / "demo.yaml")
    sites = Sites(default="miltenyi", builtin_dir=builtin, user_dir=tmp_path / "sites")
    return tmp_path, sites


def make(env):
    app = create_app(sites=env[1])
    return TestClient(app), app


def test_slug():
    assert slug("https://www.Kids-Books.example/de/") == "kids-books-example"
    assert slug("  ") == "site"


def test_each_site_has_its_own_data_and_setup(env):
    client, app = make(env)
    tmp, sites = env
    assert [s["id"] for s in client.get("/api/sites").json()["sites"]] == ["miltenyi", "kids-books"]
    # the default site keeps its database name; the shop gets its own file next to it
    assert Path(sites.engine("miltenyi").settings.db_path).name == "uxa-miltenyi.sqlite"
    assert Path(sites.engine("kids-books").settings.db_path) == tmp / "uxa-kids-books.sqlite"

    milt = client.get("/api/analysis").json()
    shop = client.get("/api/analysis", headers={"X-UXA-Site": "kids-books"}).json()
    assert milt["data_mode"] == "demo" and milt["metrics"]["visitors"] > 100
    assert shop["data_mode"] == "uploaded" and shop["has_demo"] is False and shop["metrics"]["visitors"] == 0
    assert shop["site"]["name"] == "Kids book shop"

    # a setup change on one site leaves the other alone
    r = client.put("/api/settings/goals?site=kids-books", json={"goal_pages": [{"pattern": "^/checkout/done", "label": "Order placed"}]})
    assert r.status_code == 200
    assert [g["label"] for g in client.get("/api/settings/goals", cookies={"uxa_site": "kids-books"}).json()["goal_pages"]] == ["Order placed"]
    assert "Order placed" not in [g["label"] for g in client.get("/api/settings/goals").json()["goal_pages"]]

    # no demo data to switch on for a site that has none
    assert client.post("/api/connectors/mouseflow/demo?site=kids-books", json={"enabled": True}).status_code == 400
    assert client.get("/api/analysis?site=nope").status_code == 404


def test_link_with_site_keeps_it_chosen(env):
    client, _ = make(env)
    r = client.get("/overview?site=kids-books")
    assert r.status_code == 200 and r.cookies.get("uxa_site") == "kids-books"
    assert client.get("/api/auth/me").json()["site"] == "kids-books"


def test_live_connector_ids_are_per_site(env, monkeypatch):
    monkeypatch.setenv("MOUSEFLOW_EMAIL", "ux@example.com")
    monkeypatch.setenv("MOUSEFLOW_API_KEY", "k")
    monkeypatch.setenv("MOUSEFLOW_WEBSITE_ID", "www.miltenyibiotec.com")
    monkeypatch.setenv("GA4_BQ_PROJECT", "proj")
    monkeypatch.setenv("GA4_BQ_DATASET", "analytics_1")
    client, _ = make(env)
    assert client.get("/api/sites/live").json()["mouseflow"]["website"] == "www.miltenyibiotec.com"
    shop = client.get("/api/sites/live?site=kids-books").json()
    assert shop["mouseflow"]["configured"] is False and shop["ga4"]["configured"] is False   # the server's ids are Miltenyi's
    r = client.put("/api/sites/live?site=kids-books", json={"mouseflow_website": "kids-books.example", "ga4_dataset": "analytics_2"})
    assert r.status_code == 200 and r.json()["mouseflow"]["configured"] and r.json()["ga4"]["dataset"] == "analytics_2"
    assert client.put("/api/sites/live?site=kids-books", json={"ga4_dataset": "x; drop"}).status_code == 400


def test_roles_per_site(env, monkeypatch):
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-password-1")
    client, app = make(env)
    accounts = app.state.accounts
    login = lambda e, p: client.post("/api/auth/login", json={"email": e, "password": p})
    assert login("admin@example.com", "admin-password-1").status_code == 200
    r = client.post("/api/users", json={"email": "shop@example.com", "name": "Sam", "role": "editor", "password": "shop-password-1",
                                        "sites": {"kids-books": "editor"}})
    assert r.status_code == 200 and r.json()["sites"] == {"kids-books": "editor"}
    uid = r.json()["id"]
    assert client.patch(f"/api/users/{uid}", json={"sites": {"nope": "viewer"}}).status_code == 400
    # accounts live in the default site's database, as before
    assert accounts.store is app.state.sites.engine("miltenyi").store

    client.cookies.clear()
    assert login("shop@example.com", "shop-password-1").status_code == 200
    me = client.get("/api/auth/me").json()
    assert me["site"] == "kids-books" and [s["id"] for s in me["sites"]] == ["kids-books"]   # Miltenyi is hidden
    assert client.get("/api/analysis?site=miltenyi").status_code == 404
    assert client.get("/api/analysis", cookies={"uxa_site": "miltenyi"}).json()["site"]["name"] == "Kids book shop"
    assert client.put("/api/settings/goals", json={"goal_pages": []}).status_code == 200

    # viewer on one site, editor on another; never more than the account's own role
    u = accounts.update(uid, None, sites={"kids-books": "viewer", "miltenyi": "editor"})
    assert auth.site_role(u, "kids-books") == "viewer" and auth.site_role(u, "miltenyi") == "editor"
    assert client.put("/api/settings/goals?site=kids-books", json={"goal_pages": []}).status_code == 403
    u = accounts.update(uid, None, role="viewer")
    assert auth.site_role(u, "miltenyi") == "viewer"
    # admins always have every site
    u = accounts.update(uid, None, role="admin")
    assert u["sites"] is None and auth.site_role(u, "kids-books") == "admin"
    with pytest.raises(auth.AuthError):
        accounts.update(uid, None, role="viewer", sites={})


def test_accounts_variable_keeps_site_limits():
    acc = auth.Accounts(_store(), b"k")
    u = acc.create("v@example.com", "V", "viewer", "viewer-password", sites={"kids-books": "viewer"})
    other = auth.Accounts(_store(), b"k")
    other.load_env(acc.to_env())
    assert other.by_email("v@example.com")["sites"] == {"kids-books": "viewer"}
    assert u["sites"] == {"kids-books": "viewer"}


def _store():
    from uxa.store import Store
    return Store(":memory:")
