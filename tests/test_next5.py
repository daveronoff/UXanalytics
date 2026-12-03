"""The second round: Mouseflow linked to GA4, "why" recordings per pain, the page explorer, lost
conversions and a status per pain, and alerts."""
import csv
import io
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from uxa import alerts
from uxa.analysis.aggregate import pain_id
from uxa.api import create_app
from uxa.engine import Engine, Settings
from test_mouseflow_live import FakeMouseflow, NOW as MF_NOW, SITE

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"


@pytest.fixture(scope="module")
def eng():
    e = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    e.load_demo(("ga4", "mouseflow"), visitors=600)
    return e


@pytest.fixture(scope="module")
def client(eng):
    return TestClient(create_app(eng))


# ------------------------------------------------------------------ pains: id, impact, status
def test_pains_carry_a_stable_id_page_and_impact(eng):
    r = eng.analyze()
    assert r["pains"]
    for p in r["pains"]:
        assert p["id"] == pain_id(p["signal"], p["where"])
        if not p["where"].startswith("search: "):
            assert p["path"] and p["path"].startswith("/")
        i = p["impact"]
        if i:
            assert i["exposed"] >= p["visitors"] >= r["k_anonymity"]
            expected = p["visitors"] * max(0, i["rate_without"] - i["rate_with"])
            assert i["lost_conversions"] == pytest.approx(expected, abs=1.01)
    assert any((p["impact"] or {}).get("lost_conversions") for p in r["pains"])


def test_pain_status_round_trip_and_export(client, eng):
    pid = eng.analyze()["pains"][0]["id"]
    res = client.put(f"/api/pains/{pid}/status", json={"status": "in_progress"})
    assert res.status_code == 200 and res.json()["pain_status"][pid]["status"] == "in_progress"
    assert client.get("/api/analysis").json()["pain_status"][pid]["since"] == "2026-12-01"
    rows = list(csv.reader(io.StringIO(client.get("/api/export/pains.csv").text.lstrip("﻿"))))
    head = next(r for r in rows if r and r[0] == "Signal")
    assert "Status" in head and "Conversions lost (estimate)" in head
    assert any("in progress" in r for r in rows)
    assert client.put(f"/api/pains/{pid}/status", json={"status": "done"}).status_code == 400
    assert client.put("/api/pains/nonsense/status", json={"status": "fixed"}).status_code == 400
    client.put(f"/api/pains/{pid}/status", json={"status": "open"})
    assert pid not in client.get("/api/analysis").json()["pain_status"]


# ------------------------------------------------------------------ "why": recordings looked up live
def test_why_without_mouseflow_says_how_to_connect(client, eng):
    pid = next(p["id"] for p in eng.analyze()["pains"] if p.get("path"))
    w = client.get(f"/api/pains/{pid}/recordings").json()
    assert w["configured"] is False and w["recordings"] == []
    assert client.get("/api/pains/nothing-0000000000/recordings").status_code == 404


def test_find_recordings_matches_page_and_tag():
    fake = FakeMouseflow()
    conn = fake.connector()
    path = "/products/macs-cell-separation/basic-principle-of-magnetic-cell-separation.html"
    hits = conn.find_recordings(lambda u: path in u, ["click-rage"], MF_NOW.date(), days=2)
    assert len(hits) == 1 and hits[0]["url"].endswith("/play") and hits[0]["day"] == MF_NOW.date().isoformat()
    assert set(hits[0]) == {"url", "day", "seconds", "pages", "device"}          # nothing that names a person
    assert conn.find_recordings(lambda u: path in u, ["form-abandon"], MF_NOW.date(), days=2) == []


def test_engine_why_uses_the_live_connector(eng):
    pain = next(p for p in eng.analyze()["pains"] if p.get("path"))
    fake = FakeMouseflow()
    out = eng.pain_recordings(pain["id"], connector=fake.connector())
    assert out["configured"] and out["path"] == pain["path"] and isinstance(out["recordings"], list)
    assert out["list"] == f"https://app.mouseflow.com/websites/{SITE}/recordings"


# ------------------------------------------------------------------ GA4 link coverage
def test_mouseflow_pull_reports_how_many_recordings_carry_the_ga_client_id(tmp_path):
    e = Engine(Settings(site="miltenyi", db_path=str(tmp_path / "x.sqlite"), secret=SECRET),
               clock=lambda: MF_NOW + timedelta(hours=1))
    out = e.sync_mouseflow(connector=FakeMouseflow().connector())
    assert out["ok"] and out["with_ga_client_id"] >= 1 and out["with_ga_client_id"] <= out["recordings"]


# ------------------------------------------------------------------ page explorer
def test_pages_are_k_anonymous_and_segments_narrow_them(client, eng):
    all_ = client.get("/api/pages").json()
    k = all_["k_anonymity"]
    assert all_["pages"] and all(p["visitors"] >= k for p in all_["pages"])
    assert {"device", "country", "channel", "visitor"} <= set(all_["options"])
    for opts in all_["options"].values():
        assert all(o["visitors"] >= k for o in opts)
    mobile = client.get("/api/pages?device=mobile").json()
    assert mobile["segment"] == {"device": "mobile"}
    assert mobile["visitors"] is None or mobile["visitors"] < all_["visitors"]
    regions = [o["value"] for o in all_["options"]["region"]]            # every regional version of the site
    assert {"DE-en", "US-en"} <= set(regions)
    us = client.get("/api/pages?region=US-en").json()
    assert us["segment"] == {"region": "US-en"} and us["visitors"] < all_["visitors"]
    tiny = client.get("/api/pages?country=ZZ").json()
    assert tiny["visitors"] is None and tiny["pages"] == []
    row = all_["pages"][0]
    assert 0 <= row["struggle_rate"] <= 1 and 0 <= row["converted_rate"] <= 1
    persona = eng.analyze()["personas"][0]["id"]
    assert client.get(f"/api/pages?persona={persona}").json()["visitors"] <= all_["visitors"]
    assert client.get("/api/pages?persona=nobody").status_code == 404


# ------------------------------------------------------------------ alerts
def test_alert_settings_are_checked():
    assert alerts.clean_settings({"recipients": "a@example.com; b@example.com"})["recipients"] == ["a@example.com", "b@example.com"]
    with pytest.raises(alerts.AlertError):
        alerts.clean_settings({"recipients": "not-an-address"})
    with pytest.raises(alerts.AlertError):
        alerts.clean_settings({"task_drop_points": 90})


def test_rules_find_new_pains_broken_pages_and_task_drops():
    r = {"pains": [{"id": "not_found-1", "signal": "not_found", "where": "/a", "path": "/a", "signal_label": "Pages not found (404)",
                    "statement": "Links lead to a page that no longer exists: /a.", "visitors": 9, "share": 0.02},
                   {"id": "u_turn-2", "signal": "u_turn", "where": "/b", "path": "/b", "signal_label": "U-turns (straight back)",
                    "statement": "/b isn't what people expected.", "visitors": 12, "share": 0.03}],
         "trends": {"pains": [{"signal": "not_found", "where": "/a", "direction": "new", "change": None},
                              {"signal": "u_turn", "where": "/b", "direction": "new", "change": None},
                              {"signal": "rage_click", "where": "/c", "direction": "new", "change": None}],   # under k: no alert
                    "tasks": [{"id": "t", "label": "Order", "current": 0.4, "previous": 0.6, "change_points": -0.2}]},
         "tasks": [{"id": "t", "visitors": 40}]}
    found = alerts.find(r, alerts.DEFAULTS)
    assert sorted(a["rule"] for a in found) == ["broken_page", "new_pain", "task_drop"]
    off = {**alerts.DEFAULTS, "rules": {"new_pain": False, "task_drop": True, "broken_page": False}}
    assert [a["rule"] for a in alerts.find(r, off)] == ["task_drop"]
    sent = [{"key": found[0]["key"], "day": "2026-11-28", "sent": True}]
    assert found[0] not in alerts.fresh(found, sent, datetime(2026, 12, 1).date())


def test_alerts_are_sent_once_by_every_channel(eng, monkeypatch):
    monkeypatch.setenv("UXA_TEAMS_WEBHOOK", "https://example.invalid/hook")
    monkeypatch.setenv("UXA_SMTP_HOST", "smtp.example.invalid")
    monkeypatch.setenv("UXA_SMTP_FROM", "uxa@example.com")
    eng.save_alert_settings({"enabled": True, "recipients": ["team@example.com"], "task_drop_points": 1})
    posts, mails = [], []
    first = eng.check_alerts("test", post=lambda url, payload: posts.append(payload), send_mail=lambda *a: mails.append(a))
    if not first["new"]:
        pytest.skip("the demo data has nothing to alert on this week")
    assert first["delivery"] == {"email": "sent", "teams": "sent"}
    card = posts[0]["attachments"][0]["content"]
    assert card["type"] == "AdaptiveCard" and len(card["body"]) == 1 + 2 * len(first["new"])
    assert mails[0][0] == ["team@example.com"]
    again = eng.check_alerts("test", post=lambda url, payload: posts.append(payload), send_mail=lambda *a: mails.append(a))
    assert again["new"] == [] and len(posts) == 1
    eng.save_alert_settings({"enabled": False})


def test_alerts_need_an_admin(monkeypatch):
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-pass-123")
    e = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    e.load_demo(("ga4",), visitors=200)
    app = create_app(e)
    admin = TestClient(app)
    admin.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin-pass-123"})
    admin.post("/api/users", json={"email": "ed@example.com", "name": "Ed", "role": "editor", "password": "first-pass-123"})
    ed = TestClient(app)
    ed.post("/api/auth/login", json={"email": "ed@example.com", "password": "first-pass-123"})
    assert ed.get("/api/alerts").status_code == 403
    assert admin.get("/api/alerts").json()["channels"] == {"email": False, "teams": False}
    assert admin.post("/api/alerts/test").status_code == 400                   # no channel set up
    pid = e.analyze()["pains"][0]["id"]
    assert ed.put(f"/api/pains/{pid}/status", json={"status": "fixed"}).status_code == 200
