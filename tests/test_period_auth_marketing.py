"""The reporting period, one definition per metric, the JTBD opportunity, the Marketing view,
CSV downloads, logged events, and accounts with roles."""
import csv
import io
from datetime import date, datetime, timezone

import pytest
from fastapi.testclient import TestClient

from uxa import auth
from uxa.analysis.aggregate import task_success_rate
from uxa.analysis.trends import period_bounds
from uxa.api import create_app
from uxa.engine import Engine, Settings

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"


@pytest.fixture(scope="module")
def eng():
    e = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    e.load_demo(("ga4",), visitors=600)
    return e


@pytest.fixture(scope="module")
def r(eng):
    return eng.analyze()


# ------------------------------------------------------------------ period
def test_parse_period_presets(eng):
    assert eng.parse_period("7d")[:2] == (date(2026, 11, 25), date(2026, 12, 1))
    assert eng.parse_period("month")[:2] == (date(2026, 12, 1), date(2026, 12, 1))
    assert eng.parse_period("month:2026-11")[:2] == (date(2026, 11, 1), date(2026, 11, 30))
    assert eng.parse_period("month:2026-02")[1] == date(2026, 2, 28)
    with pytest.raises(ValueError):
        eng.parse_period("lately")


def test_previous_period_has_the_same_length():
    prev, cur, end = period_bounds(date(2026, 11, 1), date(2026, 11, 30))
    assert (cur - prev).days == 30 and cur.date() == date(2026, 11, 1)


def test_default_period_is_the_last_30_days(r):
    p = r["period"]
    assert p["to"] == "2026-12-01" and p["days"] == 30
    assert p["previous"]["to"] == "2026-11-01"


def test_one_number_per_metric_across_pages(r):
    """Overview, Trends and Journeys show the same conversion rate; Jobs and Trends the same success."""
    cur = r["trends"]["periods"]["current"]
    assert r["metrics"]["conversion_rate"] == pytest.approx(cur["conversion_rate"], abs=0.005)
    assert r["metrics"]["task_success_rate"] == pytest.approx(cur["task_success_rate"], abs=0.005)
    by_id = {t["id"]: t for t in r["trends"]["tasks"]}
    for t in r["tasks"]:
        if t["id"] in by_id and by_id[t["id"]].get("current") is not None:
            assert t["success_rate"] == pytest.approx(by_id[t["id"]]["current"], abs=0.005)


def test_shorter_period_counts_fewer_visitors(eng, r):
    short = eng.analyze(*eng.parse_period("7d")[:2])
    assert 0 < short["metrics"]["visitors"] < r["metrics"]["visitors"]
    assert short["period"]["days"] == 7


def test_task_success_counts_visitor_task_pairs():
    class A:
        def __init__(self, v, t, ok):
            self.visitor_id, self.task_id, self.success = v, t, ok
    # one visitor fails twice, then succeeds: one pair, succeeded
    attempts = [A("a", "x", False), A("a", "x", False), A("a", "x", True), A("b", "x", False)]
    assert task_success_rate(attempts) == pytest.approx(0.5)


# ------------------------------------------------------------------ jobs to be done
def test_opportunity_follows_importance_not_traffic(r):
    for t in r["tasks"]:
        sat = t["satisfaction"]
        assert t["opportunity"] == pytest.approx(t["importance"] + max(t["importance"] - sat, 0), abs=0.11)
        assert t["importance_source"] in ("team", "default")
    assert any(t["importance_source"] == "team" for t in r["tasks"])


def test_reaching_another_goal_is_not_a_drop_off(r):
    for t in r["tasks"]:
        assert "other_goal_visitors" in t and "failing_visitors" in t


# ------------------------------------------------------------------ marketing
def test_marketing_rows_are_k_anonymous(r):
    m = r["marketing"]
    k = r["k_anonymity"]
    assert m["channels"], "the demo has channels"
    for table in ("channels", "sources", "campaigns", "landing_pages"):
        for row in m[table]:
            assert row["visitors"] >= k
            assert 0 <= row["conversion_rate"] <= 1
            for p in row["personas"]:
                assert round(p["share"] * row["visitors"]) >= k - 0.5


# ------------------------------------------------------------------ open app: export and events
@pytest.fixture(scope="module")
def open_client(eng):
    return TestClient(create_app(eng))


def test_csv_export(open_client):
    res = open_client.get("/api/export/marketing.csv?period=30d&sep=;")
    assert res.status_code == 200 and "attachment" in res.headers["content-disposition"]
    text = res.text.lstrip("﻿")
    rows = list(csv.reader(io.StringIO(text), delimiter=";"))
    assert rows[0][0].startswith("UX Analytics") and ["Channels"] in rows
    assert open_client.get("/api/export/nothing.csv").status_code == 404
    for s in ("overview", "personas", "journeys", "jobs", "pains", "trends"):
        assert open_client.get(f"/api/export/{s}.csv").status_code == 200, s


def test_logged_events_round_trip(open_client):
    ev = {"label": "Spring promotion", "kind": "campaign", "start": "2026-11-10", "end": "2026-11-20"}
    res = open_client.put("/api/events", json={"events": [ev]})
    assert res.status_code == 200
    mine = [e for e in res.json()["events"] if e.get("editable")]
    assert [e["label"] for e in mine] == ["Spring promotion"]
    labels = [a["label"] for a in open_client.get("/api/analysis").json()["trends"]["annotations"]]
    assert "Spring promotion" in labels
    assert open_client.put("/api/events", json={"events": [{**ev, "start": "soon"}]}).status_code == 400
    open_client.put("/api/events", json={"events": []})


# ------------------------------------------------------------------ accounts and roles
def test_password_hashes_and_tokens():
    h = auth.hash_password("correct horse")
    assert auth.check_password("correct horse", h) and not auth.check_password("wrong", h)


@pytest.fixture()
def signed(monkeypatch):
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-pass-123")
    e = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    e.load_demo(("ga4",), visitors=200)
    app = create_app(e)

    def login(email, pw):
        c = TestClient(app)
        res = c.post("/api/auth/login", json={"email": email, "password": pw})
        return c, res
    return app, login


def test_signed_out_requests_are_refused(signed):
    app, _ = signed
    c = TestClient(app)
    assert c.get("/api/analysis").status_code == 401
    res = c.get("/", follow_redirects=False)
    assert res.status_code == 303 and res.headers["location"].startswith("/login")
    assert c.get("/healthz").status_code == 200
    assert c.get("/api/auth/me").json()["user"] is None


def test_roles_decide_what_an_account_may_change(signed):
    app, login = signed
    admin, res = login("admin@example.com", "admin-pass-123")
    assert res.status_code == 200 and auth.COOKIE in admin.cookies
    for email, role in (("vi@example.com", "viewer"), ("ed@example.com", "editor")):
        assert admin.post("/api/users", json={"email": email, "name": role, "role": role,
                                              "password": "first-pass-123"}).status_code == 200
    viewer, _ = login("vi@example.com", "first-pass-123")
    editor, _ = login("ed@example.com", "first-pass-123")
    assert viewer.get("/api/analysis").status_code == 200
    assert viewer.put("/api/events", json={"events": []}).status_code == 403
    assert editor.put("/api/events", json={"events": []}).status_code == 200
    assert editor.get("/api/users").status_code == 403
    assert admin.get("/api/users").status_code == 200


def test_last_admin_and_self_demotion_are_refused(signed):
    app, login = signed
    admin, _ = login("admin@example.com", "admin-pass-123")
    me = admin.get("/api/auth/me").json()["user"]
    assert admin.patch(f"/api/users/{me['id']}", json={"role": "viewer"}).status_code == 400
    assert admin.delete(f"/api/users/{me['id']}").status_code == 400


def test_new_password_signs_out_other_browsers(signed):
    app, login = signed
    admin, _ = login("admin@example.com", "admin-pass-123")
    admin.post("/api/users", json={"email": "x@example.com", "name": "X", "role": "viewer", "password": "first-pass-123"})
    uid = next(u["id"] for u in admin.get("/api/users").json()["users"] if u["email"] == "x@example.com")
    x, _ = login("x@example.com", "first-pass-123")
    assert x.get("/api/analysis").status_code == 200
    assert admin.patch(f"/api/users/{uid}", json={"password": "second-pass-123"}).status_code == 200
    assert x.get("/api/analysis").status_code == 401


def test_wrong_passwords_are_throttled(signed):
    app, login = signed
    for _ in range(5):
        _, res = login("admin@example.com", "nope-nope-nope")
        assert res.status_code == 401
    _, res = login("admin@example.com", "admin-pass-123")
    assert res.status_code == 429


def test_changes_from_another_site_are_refused(signed):
    app, login = signed
    admin, _ = login("admin@example.com", "admin-pass-123")
    res = admin.put("/api/events", json={"events": []}, headers={"Origin": "https://evil.example"})
    assert res.status_code == 403


def test_accounts_survive_a_rebuilt_database_through_uxa_users(signed, monkeypatch):
    """Without a volume, the admin copies the accounts into UXA_USERS; a fresh database reads them back,
    with the same ids, so existing sign-ins keep working."""
    app, login = signed
    admin, _ = login("admin@example.com", "admin-pass-123")
    admin.post("/api/users", json={"email": "kept@example.com", "name": "Kept", "role": "editor", "password": "kept-pass-123"})
    listing = admin.get("/api/users").json()
    assert listing["persistent"] is False and listing["env_up_to_date"] is False
    value = admin.get("/api/users/env").json()["value"]
    assert "kept-pass-123" not in value and "scrypt$" in value
    kept, _ = login("kept@example.com", "kept-pass-123")

    monkeypatch.setenv("UXA_USERS", value)
    fresh = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    fresh.load_demo(("ga4",), visitors=200)
    app2 = create_app(fresh)
    c = TestClient(app2)
    c.cookies.update(kept.cookies)
    assert c.get("/api/auth/me").json()["user"]["email"] == "kept@example.com"
    res = c.post("/api/auth/login", json={"email": "kept@example.com", "password": "kept-pass-123"})
    assert res.status_code == 200 and res.json()["user"]["role"] == "editor"
    a2 = TestClient(app2)
    a2.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin-pass-123"})
    assert a2.get("/api/users").json()["env_up_to_date"] is True


def test_a_railway_volume_is_used_automatically(monkeypatch, tmp_path):
    monkeypatch.delenv("UXA_DB", raising=False)
    monkeypatch.setenv("RAILWAY_VOLUME_MOUNT_PATH", str(tmp_path))
    assert Settings(site="miltenyi", secret=SECRET).db_path == str(tmp_path / "uxa-miltenyi.sqlite")
