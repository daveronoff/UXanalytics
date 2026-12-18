"""Package 4: the admin studio. New admin URLs, the site-wide share-link overview, the audit log filter, DSAR rights by role."""
from __future__ import annotations

import shutil
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.schemas import ADMIN_PATHS
from uxa.sites import Sites

ROOT = Path(__file__).resolve().parent.parent
SECRET = "test-secret-0123456789"


@pytest.fixture
def clients(monkeypatch, tmp_path):
    monkeypatch.setenv("UXA_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    monkeypatch.setenv("UXA_PSEUDONYM_SECRET", SECRET)
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-password-1")
    for k in ("UXA_DB", "UXA_USERS", "UXA_ADMIN_TOKEN", "RAILWAY_VOLUME_MOUNT_PATH"):
        monkeypatch.delenv(k, raising=False)
    builtin = tmp_path / "builtin"
    shutil.copytree(ROOT / "config/sites/miltenyi", builtin / "miltenyi")
    import uxa.connectors.demo as demo
    monkeypatch.setattr(demo, "demo_path", lambda site: builtin / site / "demo.yaml")
    app = create_app(sites=Sites(default="miltenyi", builtin_dir=builtin, user_dir=tmp_path / "sites"))

    def login(email, pw):
        c = TestClient(app)
        assert c.post("/api/auth/login", json={"email": email, "password": pw}).status_code == 200
        return c

    admin = login("admin@example.com", "admin-password-1")
    for email, role in (("viewer@example.com", "viewer"), ("editor@example.com", "editor")):
        assert admin.post("/api/users", json={"email": email, "name": role, "role": role, "password": f"{role}-pass-123"}).status_code == 200
    return {"anon": TestClient(app), "admin": admin, "editor": login("editor@example.com", "editor-pass-123"),
            "viewer": login("viewer@example.com", "viewer-pass-123")}


def test_new_admin_urls_exist():
    assert {"personas", "releases", "privacy"} <= ADMIN_PATHS


def test_admin_pages_by_role(clients):
    for seg in ("personas", "releases", "privacy", "jtbd"):
        assert clients["admin"].get(f"/admin/{seg}", follow_redirects=False).status_code == 200, seg
        assert clients["editor"].get(f"/admin/{seg}", follow_redirects=False).status_code == 200, seg
        assert clients["viewer"].get(f"/admin/{seg}", follow_redirects=False).status_code == 303, seg   # viewers have no admin area


def _persona_id(c) -> str:
    return c.get("/api/analysis").json()["personas"][0]["id"]


def test_share_link_overview_and_revoke_rules(clients):
    admin, editor, viewer, anon = clients["admin"], clients["editor"], clients["viewer"], clients["anon"]
    pid = _persona_id(admin)
    made = viewer.post(f"/api/personas/{pid}/share-links", json={}).json()          # viewers may create links
    token = made["token"]
    assert anon.get("/api/share-links").status_code == 401
    assert viewer.get("/api/share-links").status_code == 403                          # the overview is for editors and admins
    for who in (editor, admin):
        links = who.get("/api/share-links").json()["links"]
        mine = [x for x in links if x["token"] == token]
        assert mine and mine[0]["created_by"] == "viewer@example.com" and mine[0]["persona_alias"]
    # a viewer revokes only their own links; an editor revokes any
    other = admin.post(f"/api/personas/{pid}/share-links", json={"fresh": True}).json()["token"]
    assert viewer.delete(f"/api/personas/{pid}/share-links/{other}").status_code == 403
    assert editor.delete(f"/api/personas/{pid}/share-links/{other}").status_code == 200
    assert viewer.delete(f"/api/personas/{pid}/share-links/{token}").status_code == 200
    assert not [x for x in admin.get("/api/share-links").json()["links"] if x["token"] in (token, other)]


def test_accepted_hypotheses_listing_is_editor_only(clients):
    assert clients["viewer"].get("/api/hypotheses/accepted").status_code == 403
    assert clients["editor"].get("/api/hypotheses/accepted").json() == {"hypotheses": []}


def test_dsar_and_audit_are_admin_only_and_logged(clients):
    admin, editor, viewer = clients["admin"], clients["editor"], clients["viewer"]
    body = {"source": "ga4", "visitor_id": "123.456"}
    for who in (editor, viewer):
        assert who.post("/api/dsar/export", json=body).status_code == 403
        assert who.post("/api/dsar/erase", json=body).status_code == 403
        assert who.get("/api/privacy/audit").status_code == 403
    r = admin.post("/api/dsar/export", json=body)
    assert r.status_code == 200 and r.json()["sessions"] == []
    assert admin.post("/api/dsar/erase", json=body).json() == {"sessions_deleted": 0}
    entries = admin.get("/api/privacy/audit").json()
    assert {"dsar_export", "dsar_erase"} <= {e["action"] for e in entries}
    assert "123.456" not in str(entries)                                              # the raw id is never logged
    only = admin.get("/api/privacy/audit?action=dsar_erase").json()
    assert only and {e["action"] for e in only} == {"dsar_erase"}
    assert len(admin.get("/api/privacy/audit?limit=1").json()) == 1
    assert len(admin.get("/api/privacy/audit?limit=0").json()) == 1                   # clamped, not an error
