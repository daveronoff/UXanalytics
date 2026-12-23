"""Package 2: the admin area lives under /admin, old setup URLs redirect there, and viewers have no admin area."""
from __future__ import annotations

import shutil
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.schemas import ADMIN_PATHS, LEGACY_ADMIN, UI_SECTIONS
from uxa.sites import Sites

ROOT = Path(__file__).resolve().parent.parent
SECRET = "test-secret-0123456789"


def _app(monkeypatch, tmp_path, accounts: bool):
    monkeypatch.setenv("UXA_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    monkeypatch.setenv("UXA_PSEUDONYM_SECRET", SECRET)
    for k in ("UXA_DB", "UXA_USERS", "UXA_ADMIN_TOKEN", "RAILWAY_VOLUME_MOUNT_PATH", "UXA_ADMIN_EMAIL", "UXA_ADMIN_PASSWORD"):
        monkeypatch.delenv(k, raising=False)
    if accounts:
        monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
        monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-password-1")
    builtin = tmp_path / "builtin"
    shutil.copytree(ROOT / "config/sites/miltenyi", builtin / "miltenyi")
    import uxa.connectors.demo as demo
    monkeypatch.setattr(demo, "demo_path", lambda site: builtin / site / "demo.yaml")
    return create_app(sites=Sites(default="miltenyi", builtin_dir=builtin, user_dir=tmp_path / "sites"))


@pytest.fixture
def open_client(monkeypatch, tmp_path):
    return TestClient(_app(monkeypatch, tmp_path, accounts=False))


def _html(r) -> bool:
    return r.status_code == 200 and r.headers["content-type"].startswith("text/html")


def test_admin_area_has_its_own_urls(open_client):
    c = open_client
    assert _html(c.get("/admin"))
    for seg in ADMIN_PATHS:
        assert _html(c.get(f"/admin/{seg}")), seg
    for seg in ("tasks", "jtbd", "sites"):           # one item inside an admin view
        assert _html(c.get(f"/admin/{seg}/procurement_order")), seg
    assert c.get("/admin/nonsense").status_code == 404
    assert c.get("/admin/alerts/x").status_code == 404
    # the issue tracker is left out of the admin area for now
    r = c.get("/admin/tracker", follow_redirects=False)
    assert r.status_code == 301 and r.headers["location"] == "/admin"


@pytest.mark.parametrize("old,new", [
    ("/connectors", "/admin/connectors"), ("/goals", "/admin/goals"), ("/page-mapping", "/admin/page-mapping"),
    ("/jtbd-setup", "/admin/jtbd"), ("/tasks-setup", "/admin/jtbd"), ("/sites", "/admin/sites"),
    ("/users", "/admin/users"), ("/alerts", "/admin/alerts"), ("/tracker", "/admin"),
    ("/tasks-setup/procurement_order", "/admin/jtbd/procurement_order"), ("/admin/tasks/procurement_order", "/admin/jtbd/procurement_order"), ("/admin/tasks", "/admin/jtbd"),
    ("/jtbd-setup/find_reagent", "/admin/jtbd/find_reagent"), ("/sites/new", "/admin/sites/new"),
    ("/connectors?x=1", "/admin/connectors?x=1"),
])
def test_old_setup_urls_redirect_permanently(open_client, old, new):
    r = open_client.get(old, follow_redirects=False)
    assert r.status_code == 301, old
    assert r.headers["location"] == new
    assert _html(open_client.get(old))                # and the redirect lands on the app


def test_insights_sections_stay_where_they_are(open_client):
    # every Insights view keeps its own URL; Privacy is part of Trust & GDPR, open to every role
    assert not UI_SECTIONS & set(LEGACY_ADMIN)
    for s in ("overview", "trends", "trends/impact", "traffic", "traffic/channels", "traffic/organisations", "personas", "journeys",
              "jobs", "pains", "pains/signals", "pains/needs", "trust", "trust/privacy", "conversions"):
        assert _html(open_client.get(f"/{s}")), s
    assert _html(open_client.get("/jobs/procurement_order"))
    assert open_client.get("/pains/x").status_code == 404
    assert open_client.get("/traffic/x").status_code == 404
    assert open_client.get("/nonsense").status_code == 404


def test_viewers_have_no_admin_area(monkeypatch, tmp_path):
    app = _app(monkeypatch, tmp_path, accounts=True)

    def login(email, pw):
        c = TestClient(app)
        assert c.post("/api/auth/login", json={"email": email, "password": pw}).status_code == 200
        return c

    admin = login("admin@example.com", "admin-password-1")
    for email, role in (("viewer@example.com", "viewer"), ("editor@example.com", "editor")):
        assert admin.post("/api/users", json={"email": email, "name": role.title(), "role": role,
                                              "password": f"{role}-pass-1234"}).status_code == 200
    viewer, editor = login("viewer@example.com", "viewer-pass-1234"), login("editor@example.com", "editor-pass-1234")

    for path in ("/admin", "/admin/goals", "/admin/connectors", "/admin/jtbd/procurement_order", "/admin/goals/form_sent"):
        r = viewer.get(path, follow_redirects=False)
        assert r.status_code == 303 and r.headers["location"] == "/", path
        assert _html(editor.get(path)), path       # the page; the admin-only views say so in the app
        assert _html(admin.get(path)), path
    # an old setup link still ends on the Overview for a viewer, without a dead end
    r = viewer.get("/goals")
    assert _html(r) and str(r.url).endswith("/")
    # signed out: the sign-in page, which brings the person back to the admin page afterwards
    r = TestClient(app).get("/admin/goals", follow_redirects=False)
    assert r.status_code == 303 and r.headers["location"] == "/login?next=/admin/goals"
    # viewers keep reading-level views, Privacy included, and the record of processing
    assert _html(viewer.get("/privacy"))
    assert viewer.get("/api/privacy/ropa").status_code == 200
    # and the admin APIs behind the pages stay locked as before
    assert viewer.get("/api/settings/goals").status_code == 403
    assert editor.get("/api/settings/goals").status_code == 200
    assert editor.get("/api/users").status_code == 403


@pytest.mark.parametrize("old,new", [
    ("/pages", "/traffic"), ("/marketing", "/traffic/channels"), ("/orgs", "/traffic/organisations"),
    ("/releases", "/trends/impact"), ("/assumptions", "/trust"), ("/privacy", "/trust/privacy"),
    ("/backlog", "/pains"), ("/backlog?persona=charlie", "/pains?persona=charlie"),
])
def test_merged_views_redirect_to_their_tab(open_client, old, new):
    r = open_client.get(old, follow_redirects=False)
    assert r.status_code == 301, old
    assert r.headers["location"] == new
    assert _html(open_client.get(old))
