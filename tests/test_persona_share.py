"""Tokenized public share links for single-page manager persona briefs."""
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.engine import Engine, Settings

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-share-secret-0123456789"


@pytest.fixture()
def app_with_demo():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=400)
    app = create_app(engine=eng)
    return app, eng


def test_share_link_lifecycle_and_public_payload(app_with_demo):
    app, eng = app_with_demo
    client = TestClient(app)

    personas = eng.analyze()["personas"]
    assert personas, "Demo data should produce at least one persona"
    pid = personas[0]["id"]

    # Create a tokenized link
    r1 = client.post(f"/api/personas/{pid}/share-links", json={"period": "30d"})
    assert r1.status_code == 200
    link = r1.json()
    token = link["token"]
    assert link["url"] == f"/share/p/{token}"
    assert link["persona_id"] == pid

    # Calling again for the same persona + period reuses the existing link
    r2 = client.post(f"/api/personas/{pid}/share-links", json={"period": "30d"})
    assert r2.status_code == 200
    assert r2.json()["token"] == token

    # fresh=True mints a distinct token
    r3 = client.post(f"/api/personas/{pid}/share-links", json={"period": "30d", "fresh": True})
    assert r3.status_code == 200
    token2 = r3.json()["token"]
    assert token2 != token

    # Listing returns both active links
    listed = client.get(f"/api/personas/{pid}/share-links").json()["links"]
    assert {x["token"] for x in listed} == {token, token2}

    # Public HTML page serves cleanly with noindex header
    page = client.get(f"/share/p/{token}")
    assert page.status_code == 200
    assert "text/html" in page.headers["content-type"]
    assert "noindex" in page.headers.get("x-robots-tag", "")

    # Public JSON payload has strictly curated manager-level fields
    pub = client.get(f"/api/public/share/{token}")
    assert pub.status_code == 200
    assert "noindex" in pub.headers.get("x-robots-tag", "")
    data = pub.json()
    p = data["persona"]
    assert p["id"] == pid
    assert p["alias"] == personas[0]["alias"]
    assert "kpis" in p and "share" in p["kpis"] and "conversion_rate" in p["kpis"]
    assert "journey_stages" in p
    if p["journey_stages"]:
        st0 = p["journey_stages"][0]
        assert "doing" in st0 and "struggle_share" in st0 and "converted_later" in st0
    assert "touchpoints" in p
    assert "tasks" in p and "needs" in p and "obstacles" in p
    assert "_members" not in p

    # Revoking invalidates the token immediately
    rev = client.delete(f"/api/personas/{pid}/share-links/{token}")
    assert rev.status_code == 200
    assert client.get(f"/api/public/share/{token}").status_code == 404

    # Unknown token returns 404
    assert client.get("/api/public/share/does-not-exist").status_code == 404


def test_public_share_works_without_sign_in_when_accounts_enabled(monkeypatch):
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "super-secret-password-123")

    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=400)
    app = create_app(engine=eng)

    authed = TestClient(app)
    anon = TestClient(app)

    # Unauthenticated access to private API is blocked
    assert anon.get("/api/personas").status_code == 401

    # Sign in as admin and mint a public share link
    login = authed.post("/api/auth/login", json={"email": "admin@example.com", "password": "super-secret-password-123"})
    assert login.status_code == 200

    pid = eng.analyze()["personas"][0]["id"]
    created = authed.post(f"/api/personas/{pid}/share-links", json={})
    assert created.status_code == 200
    token = created.json()["token"]

    # Anonymous stakeholder can open both the public HTML brief and public JSON payload
    assert anon.get(f"/share/p/{token}").status_code == 200
    pub = anon.get(f"/api/public/share/{token}")
    assert pub.status_code == 200
    assert pub.json()["persona"]["id"] == pid


def test_public_share_payload_is_not_cached_so_a_revoked_link_stops_at_once(monkeypatch):
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=400)
    c = TestClient(create_app(engine=eng))
    pid = eng.analyze()["personas"][0]["id"]
    token = c.post(f"/api/personas/{pid}/share-links", json={}).json()["token"]
    r = c.get(f"/api/public/share/{token}")
    assert r.status_code == 200
    assert "no-cache" in r.headers["cache-control"] and "max-age" not in r.headers["cache-control"]
