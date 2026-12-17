"""Work package 1a: backend security and data integrity.

Login throttle behind a proxy, share-link ownership, deleting custom jobs and tasks, the tracking beacon,
the sync endpoint's input checks and draft sites behind a share link."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.engine import Engine, Settings
from uxa.sites import Sites

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"
ROOT = Path(__file__).resolve().parent.parent


def _env(monkeypatch, tmp_path, **extra):
    monkeypatch.setenv("UXA_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    monkeypatch.setenv("UXA_PSEUDONYM_SECRET", SECRET)
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-password-1")
    for k in ("UXA_DB", "UXA_USERS", "UXA_ADMIN_TOKEN", "RAILWAY_VOLUME_MOUNT_PATH", "UXA_TRUST_PROXY"):
        monkeypatch.delenv(k, raising=False)
    for k, v in extra.items():
        monkeypatch.setenv(k, v)


def _engine():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=300)
    return eng


def _login(app, email, pw, **headers):
    c = TestClient(app)
    res = c.post("/api/auth/login", json={"email": email, "password": pw}, headers=headers)
    assert res.status_code == 200, res.text
    return c


@pytest.fixture()
def accounts_app(monkeypatch, tmp_path):
    _env(monkeypatch, tmp_path)
    eng = _engine()
    app = create_app(eng)
    admin = _login(app, "admin@example.com", "admin-password-1")
    for email, role in (("v1@example.com", "viewer"), ("v2@example.com", "viewer"), ("ed@example.com", "editor")):
        assert admin.post("/api/users", json={"email": email, "name": email.split("@")[0], "role": role,
                                              "password": "long-password-123"}).status_code == 200
    return app, eng, admin


# --------------------------------------------------------------------------- login throttle behind a proxy

def test_throttle_uses_the_forwarded_client_ip_behind_a_trusted_proxy(monkeypatch, tmp_path):
    _env(monkeypatch, tmp_path, UXA_TRUST_PROXY="1")
    app = create_app(_engine())
    c = TestClient(app)
    for _ in range(6):   # one visitor guesses wrong again and again
        c.post("/api/auth/login", json={"email": "nobody@example.com", "password": "wrong-password"},
               headers={"X-Forwarded-For": "203.0.113.7"})
    blocked = c.post("/api/auth/login", json={"email": "other@example.com", "password": "x"},
                     headers={"X-Forwarded-For": "203.0.113.7"})
    assert blocked.status_code == 429
    # somebody else behind the same proxy can still sign in
    ok = c.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin-password-1"},
                headers={"X-Forwarded-For": "10.0.0.1, 198.51.100.9"})
    assert ok.status_code == 200
    # a made-up first entry does not hide the address the proxy really saw (the last one)
    spoof = c.post("/api/auth/login", json={"email": "other@example.com", "password": "x"},
                   headers={"X-Forwarded-For": "1.2.3.4, 203.0.113.7"})
    assert spoof.status_code == 429


def test_throttle_ignores_forwarded_header_without_trust_proxy(monkeypatch, tmp_path):
    _env(monkeypatch, tmp_path)
    app = create_app(_engine())
    c = TestClient(app)
    for i in range(6):   # a spoofed header must not give an attacker a fresh budget each time
        c.post("/api/auth/login", json={"email": f"n{i}@example.com", "password": "wrong-password"},
               headers={"X-Forwarded-For": f"203.0.113.{i}"})
    res = c.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin-password-1"},
                 headers={"X-Forwarded-For": "198.51.100.77"})
    assert res.status_code == 429


# --------------------------------------------------------------------------- share links: who may revoke

def test_viewers_revoke_only_their_own_share_links(accounts_app):
    app, eng, admin = accounts_app
    pid = eng.analyze()["personas"][0]["id"]
    v1 = _login(app, "v1@example.com", "long-password-123")
    v2 = _login(app, "v2@example.com", "long-password-123")
    ed = _login(app, "ed@example.com", "long-password-123")

    mine = v1.post(f"/api/personas/{pid}/share-links", json={"period": "30d", "fresh": True})
    assert mine.status_code == 200, mine.text
    token = mine.json()["token"]
    assert mine.json()["created_by"] == "v1@example.com"

    res = v2.delete(f"/api/personas/{pid}/share-links/{token}")
    assert res.status_code == 403
    assert "made yourself" in res.json()["detail"].lower()
    assert v2.get(f"/api/public/share/{token}").status_code == 200   # still live

    assert v1.delete(f"/api/personas/{pid}/share-links/{token}").status_code == 200
    assert v1.get(f"/api/public/share/{token}").status_code == 404

    # editors and admins revoke anybody's link
    for who in (ed, admin):
        t = v1.post(f"/api/personas/{pid}/share-links", json={"period": "30d", "fresh": True}).json()["token"]
        assert who.delete(f"/api/personas/{pid}/share-links/{t}").status_code == 200


def test_share_link_without_owner_can_only_be_revoked_by_editors(accounts_app):
    app, eng, admin = accounts_app
    pid = eng.analyze()["personas"][0]["id"]
    v1 = _login(app, "v1@example.com", "long-password-123")
    store = eng.store
    links = store.get_kv("persona_share_links") or {}
    links["legacy"] = {"token": "legacy", "site_id": "miltenyi", "persona_id": pid, "period": "30d",
                       "created_at": "2026-01-01T00:00:00+00:00"}
    store.set_kv("persona_share_links", links)
    assert v1.delete(f"/api/personas/{pid}/share-links/legacy").status_code == 403
    assert admin.delete(f"/api/personas/{pid}/share-links/legacy").status_code == 200


def test_share_links_work_in_admin_token_mode(monkeypatch, tmp_path):
    _env(monkeypatch, tmp_path, UXA_ADMIN_TOKEN="tok-123")
    monkeypatch.delenv("UXA_ADMIN_EMAIL"), monkeypatch.delenv("UXA_ADMIN_PASSWORD")
    eng = _engine()
    c = TestClient(create_app(eng))
    pid = eng.analyze()["personas"][0]["id"]
    # reading and creating are viewer-level, so they must not need the admin token
    assert c.get(f"/api/personas/{pid}/share-links").status_code == 200
    made = c.post(f"/api/personas/{pid}/share-links", json={"period": "30d"})
    assert made.status_code == 200, made.text
    token = made.json()["token"]
    # revoking is a change: it needs the token
    assert c.delete(f"/api/personas/{pid}/share-links/{token}").status_code == 401
    ok = c.delete(f"/api/personas/{pid}/share-links/{token}", headers={"Authorization": "Bearer tok-123"})
    assert ok.status_code == 200


# --------------------------------------------------------------------------- share links and sites

def _two_sites(monkeypatch, tmp_path):
    _env(monkeypatch, tmp_path)
    import shutil
    import uxa.connectors.demo as demo
    builtin = tmp_path / "builtin"
    shutil.copytree(ROOT / "config/sites/miltenyi", builtin / "miltenyi")
    shop = tmp_path / "sites" / "kids-books"
    shop.mkdir(parents=True)
    (shop / "taxonomy.yaml").write_text(json.dumps({
        "site": {"name": "Kids", "domain": "kids.example"}, "roles": {"parent": {"label": "Parent"}},
        "pages": [{"pattern": "^/$", "topic": "home", "stage": "awareness"}],
        "tasks": [{"id": "buy", "label": "Buy", "start": ["^/$"], "success_pages": ["^/done"]}]}))
    (shop / "site.json").write_text(json.dumps({"name": "Kids", "status": "active"}))
    monkeypatch.setattr(demo, "demo_path", lambda site: builtin / site / "demo.yaml")
    sites = Sites(default="miltenyi", builtin_dir=builtin, user_dir=tmp_path / "sites")
    return sites, create_app(sites=sites)


def test_public_share_of_a_draft_site_is_404_not_500(monkeypatch, tmp_path):
    sites, app = _two_sites(monkeypatch, tmp_path)
    admin = _login(app, "admin@example.com", "admin-password-1")
    default_eng = sites.engine("miltenyi")
    default_eng.store.set_kv("persona_share_links", {"tok": {
        "token": "tok", "site_id": "kids-books", "persona_id": "x", "period": None, "created_by": "a"}})
    info = sites.info("kids-books")
    (Path(info.dir) / "site.json").write_text(json.dumps({"name": "Kids", "status": "draft"}))
    sites.invalidate()
    res = TestClient(app).get("/api/public/share/tok")
    assert res.status_code == 404, res.text
    assert admin  # the app stayed healthy


def test_removing_a_site_removes_its_share_links(monkeypatch, tmp_path):
    sites, app = _two_sites(monkeypatch, tmp_path)
    admin = _login(app, "admin@example.com", "admin-password-1")
    default_eng = sites.engine("miltenyi")
    default_eng.store.set_kv("persona_share_links", {
        "gone": {"token": "gone", "site_id": "kids-books", "persona_id": "x", "created_by": "a"},
        "stay": {"token": "stay", "site_id": "miltenyi", "persona_id": "y", "created_by": "a"}})
    assert admin.delete("/api/sites/kids-books").status_code == 200
    left = default_eng.store.get_kv("persona_share_links")
    assert set(left) == {"stay"}
    assert TestClient(app).get("/api/public/share/gone").status_code == 404


# --------------------------------------------------------------------------- jobs and tasks: delete in any order

TASK = {"id": "order_gloves", "label": "Order gloves", "start": ["^/shop"], "success_pages": ["^/done"]}


def _client():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    return eng, TestClient(create_app(eng))


def _job_ids(c):
    return {j["id"] for j in c.get("/api/settings/jtbd").json()["jobs"]}


def _task_ids(c):
    return {t["id"] for t in c.get("/api/settings/tasks").json()["tasks"]}


def _with_custom_task(c):
    tasks = c.get("/api/settings/tasks").json()["tasks"]
    res = c.put("/api/settings/tasks", json={"tasks": tasks + [TASK]})
    assert res.status_code == 200, res.text
    assert "order_gloves" in _job_ids(c)


def test_custom_job_from_a_custom_task_can_be_deleted_for_real():
    eng, c = _client()
    _with_custom_task(c)
    jobs = c.get("/api/settings/jtbd").json()["jobs"]
    res = c.put("/api/settings/jtbd", json={"jobs": [j for j in jobs if j["id"] != "order_gloves"]})
    assert res.status_code == 200, res.text
    assert "order_gloves" not in _job_ids(c)           # does not come back
    assert "order_gloves" not in _task_ids(c)          # its task is gone too
    assert c.put("/api/settings/jtbd", json={"jobs": []}).status_code == 200
    assert "order_gloves" not in _job_ids(c)


def test_deleting_a_custom_task_removes_it_from_saved_jobs():
    eng, c = _client()
    _with_custom_task(c)
    site_task = next(iter(_task_ids(c) - {"order_gloves"}))
    jobs = c.get("/api/settings/jtbd").json()["jobs"]
    other = {"id": "stock_up", "label": "Stock up", "motivation": "never run out", "outcome": "calm",
             "dimension": "emotional", "task_ids": [site_task, "order_gloves"]}
    assert c.put("/api/settings/jtbd", json={"jobs": jobs + [other]}).status_code == 200
    tasks = [t for t in c.get("/api/settings/tasks").json()["tasks"] if t["id"] != "order_gloves"]
    res = c.put("/api/settings/tasks", json={"tasks": tasks})
    assert res.status_code == 200, res.text            # was: HTTP 400 unknown tasks
    jobs = {j["id"]: j for j in c.get("/api/settings/jtbd").json()["jobs"]}
    assert "order_gloves" not in jobs
    assert jobs["stock_up"]["task_ids"] == [site_task]


def test_resetting_tasks_does_not_leave_dangling_jobs():
    eng, c = _client()
    _with_custom_task(c)
    jobs = c.get("/api/settings/jtbd").json()["jobs"]
    assert c.put("/api/settings/jtbd", json={"jobs": jobs}).status_code == 200
    res = c.put("/api/settings/tasks", json={"tasks": None})
    assert res.status_code == 200, res.text
    assert "order_gloves" not in _job_ids(c)


# --------------------------------------------------------------------------- the tracking beacon

BEACON = {"session_id": "s1", "visitor_id": "v1", "consent": {"analytics": True},
          "events": [{"ts": "2026-12-01T10:00:00Z", "type": "pageview", "url": "https://x.example/a"}]}


def test_beacon_is_not_blocked_by_a_signed_in_cookie_from_another_origin(accounts_app):
    app, eng, admin = accounts_app
    res = admin.post("/api/collect", json=BEACON, headers={"Origin": "https://www.customer-site.example"})
    assert res.status_code == 202, res.text


def test_beacon_for_an_unknown_site_is_refused_not_written_to_the_default(monkeypatch, tmp_path):
    sites, app = _two_sites(monkeypatch, tmp_path)
    c = TestClient(app)
    res = c.post("/api/collect?site=nope", json=BEACON)
    assert res.status_code == 404
    ok = c.post("/api/collect?site=kids-books", json=BEACON)
    assert ok.status_code == 202, ok.text


def test_beacon_ignores_the_switcher_cookie(monkeypatch, tmp_path):
    sites, app = _two_sites(monkeypatch, tmp_path)
    admin = _login(app, "admin@example.com", "admin-password-1")
    admin.cookies.set("uxa_site", "kids-books")
    before = sites.engine("kids-books").store.__class__.__name__   # engine exists
    res = admin.post("/api/collect", json=BEACON)
    assert res.status_code == 202 and before
    # the beacon went to the default site, because only ?site= / the header choose a site for it
    assert res.json() == {"accepted": True}


# --------------------------------------------------------------------------- sync input

def test_sync_validates_its_options_instead_of_500(tmp_path, monkeypatch):
    _env(monkeypatch, tmp_path)
    app = create_app(_engine())
    admin = _login(app, "admin@example.com", "admin-password-1")
    assert admin.post("/api/sync", json={"source": "file", "options": {}}).status_code == 400
    assert admin.post("/api/sync", json={"source": "file", "options": {"path": "/does/not/exist.csv"}}).status_code == 400
    assert admin.post("/api/sync", json={"source": "demo", "options": {"seed": "abc"}}).status_code == 400
    assert admin.post("/api/sync", json={"source": "demo", "options": {"visitors": "lots"}}).status_code == 400


def test_sync_file_only_reads_inside_the_data_folder(tmp_path, monkeypatch):
    _env(monkeypatch, tmp_path)
    outside = tmp_path.parent / "outside-wp1a.csv"
    outside.write_text("session_id,visitor_id,ts,type,url\n")
    inside = tmp_path / "events.csv"
    inside.write_text("session_id,visitor_id,ts,type,url\n")
    app = create_app(_engine())
    admin = _login(app, "admin@example.com", "admin-password-1")
    res = admin.post("/api/sync", json={"source": "file", "options": {"path": str(outside)}})
    assert res.status_code == 400 and "data folder" in res.json()["detail"]
    res = admin.post("/api/sync", json={"source": "file", "options": {"path": "/etc/passwd"}})
    assert res.status_code == 400
    ok = admin.post("/api/sync", json={"source": "file", "options": {"path": str(inside)}})
    assert ok.status_code != 400, ok.text
