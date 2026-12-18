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


def test_share_link_expiry_stops_the_public_link_after_its_last_day(monkeypatch):
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=400)
    c = TestClient(create_app(engine=eng))
    pid = eng.analyze()["personas"][0]["id"]

    open_ended = c.post(f"/api/personas/{pid}/share-links", json={"fresh": True}).json()
    assert open_ended["expires_at"] is None

    short = c.post(f"/api/personas/{pid}/share-links", json={"fresh": True, "expires_in_days": 30}).json()
    assert short["expires_at"] == "2026-12-31"
    assert c.get(f"/api/public/share/{short['token']}").status_code == 200

    def set_expiry(day):
        links = eng.store.get_kv("persona_share_links")
        links[short["token"]]["expires_at"] = day
        eng.store.set_kv("persona_share_links", links)

    set_expiry("2026-12-01")                                           # today is still the last day
    assert c.get(f"/api/public/share/{short['token']}").status_code == 200
    set_expiry("2026-11-30")
    r = c.get(f"/api/public/share/{short['token']}")
    assert r.status_code == 410 and "expired" in r.json()["detail"]
    assert c.get(f"/api/public/share/{open_ended['token']}").status_code == 200

    for bad in (-1, 4000, "x"):
        assert c.post(f"/api/personas/{pid}/share-links", json={"expires_in_days": bad}).status_code == 400


def test_share_link_default_expiry_comes_from_the_environment(monkeypatch):
    monkeypatch.setenv("UXA_SHARE_DEFAULT_EXPIRY_DAYS", "90")
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=400)
    c = TestClient(create_app(engine=eng))
    pid = eng.analyze()["personas"][0]["id"]
    assert c.post(f"/api/personas/{pid}/share-links", json={"fresh": True}).json()["expires_at"] == "2027-03-01"
    never = c.post(f"/api/personas/{pid}/share-links", json={"fresh": True, "expires_in_days": 0}).json()
    assert never["expires_at"] is None


def test_a_persona_group_can_be_shared_and_a_dormant_persona_gets_a_clear_answer():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=400)
    c = TestClient(create_app(engine=eng))
    rep = eng.analyze()
    g = rep["groups"][0]
    gid = f"group:{g['id']}"

    link = c.post(f"/api/personas/{gid}/share-links", json={"fresh": True}).json()
    assert link["persona_id"] == gid
    body = TestClient(create_app(engine=eng)).get(f"/api/public/share/{link['token']}").json()
    p = body["persona"]
    assert p["alias"] == g["label"] and p["title"] == "Persona group"
    assert p["kpis"]["visitors"] == g["visitors"] and p["journey_stages"]
    assert any(l["persona_id"] == gid and l["persona_alias"].endswith("(group)") for l in c.get("/api/share-links").json()["links"])
    assert c.get(f"/api/personas/{gid}/share-links").json()["links"]
    assert c.post("/api/personas/group:nobody/share-links", json={}).status_code == 404

    dormant = rep.get("dormant_personas") or []
    if dormant:
        r = c.post(f"/api/personas/{dormant[0]['id']}/share-links", json={})
        assert r.status_code == 400 and "too few visitors" in r.json()["detail"]


def test_journey_brief_link_and_payload(app_with_demo):
    """A journey brief is its own link kind: /share/j/, listed apart from persona briefs, with a micro persona and every stage."""
    app, eng = app_with_demo
    client = TestClient(app)
    pid = eng.analyze()["personas"][0]["id"]

    persona_link = client.post(f"/api/personas/{pid}/share-links", json={"period": "30d"}).json()
    r = client.post(f"/api/personas/{pid}/share-links", json={"period": "30d", "kind": "journey"})
    assert r.status_code == 200
    link = r.json()
    assert link["kind"] == "journey" and link["url"] == f"/share/j/{link['token']}"
    assert link["token"] != persona_link["token"]           # a journey brief never reuses the persona link
    again = client.post(f"/api/personas/{pid}/share-links", json={"period": "30d", "kind": "journey"}).json()
    assert again["token"] == link["token"]

    assert [x["token"] for x in client.get(f"/api/personas/{pid}/share-links?kind=journey").json()["links"]] == [link["token"]]
    assert [x["token"] for x in client.get(f"/api/personas/{pid}/share-links").json()["links"]] == [persona_link["token"]]
    assert {x["kind"] for x in client.get("/api/share-links").json()["links"]} == {"persona", "journey"}

    page = client.get(link["url"])
    assert page.status_code == 200 and "Journey Brief" in page.text
    assert "noindex" in page.headers.get("x-robots-tag", "")

    data = client.get(f"/api/public/share/{link['token']}").json()
    assert data["kind"] == "journey"
    micro = data["micro"]
    assert micro["situation"] and micro["motivation"] and micro["needs"]
    j = data["journey"]
    assert j["stages"] and all({"stage", "share", "doing", "feeling", "next", "converted_later", "pain"} <= set(s) for s in j["stages"])
    assert j["top_paths"] and j["conversion_rate"] is not None
    assert all(a["statement"] for a in j["act_on"])
    assert "_members" not in str(data) and "visitor_id" not in str(data)

    # the persona link still gets the persona brief only
    assert "journey" not in client.get(f"/api/public/share/{persona_link['token']}").json()

    assert client.post(f"/api/personas/{pid}/share-links", json={"kind": "sankey"}).status_code == 400


def test_journey_brief_for_a_group(app_with_demo):
    app, eng = app_with_demo
    client = TestClient(app)
    g = next(x for x in eng.analyze()["groups"] if len(x["personas"]) > 1)
    link = client.post(f"/api/personas/group:{g['id']}/share-links", json={"kind": "journey"}).json()
    data = client.get(f"/api/public/share/{link['token']}").json()
    assert data["persona"]["id"] == f"group:{g['id']}"
    assert data["journey"]["stages"] and data["journey"]["top_paths"]


def test_listing_links_does_not_reanalyse(app_with_demo, monkeypatch):
    """The share dialog lists links right after making one. With one analysed period in memory, an
    extra analysis of the default period would evict the page's period and make the dialog hang."""
    app, eng = app_with_demo
    client = TestClient(app)
    pid = eng.analyze()["personas"][0]["id"]
    client.post(f"/api/personas/{pid}/share-links", json={"period": "90d", "kind": "journey"})
    calls = []
    real = eng.analyze
    monkeypatch.setattr(eng, "analyze", lambda *a, **k: calls.append(1) or real(*a, **k))
    assert client.get(f"/api/personas/{pid}/share-links?kind=journey").json()["links"]
    assert calls == []
