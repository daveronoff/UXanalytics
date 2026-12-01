from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.connectors.demo import DemoConnector, demo_resolver
from uxa.engine import Engine, Settings


@pytest.fixture(scope="module")
def engine():
    eng = Engine(Settings(site="flowboard", db_path=":memory:", secret="test-secret-0123456789"),
                 resolver=demo_resolver("flowboard"))
    eng.sync(DemoConnector("flowboard", visitors=1500, seed=3))
    return eng


@pytest.fixture(scope="module")
def result(engine):
    return engine.analyze()


def test_personas_recover_hidden_archetypes(result):
    names = " ".join(p["name"] for p in result["personas"])
    assert len(result["personas"]) >= 5
    for role in ("Developer", "IT & Security", "Marketing", "Job seeker"):
        assert role in names, names


def test_every_reported_cell_meets_k(result):
    k = result["k_anonymity"]

    def walk(x):
        if isinstance(x, dict):
            if "visitors" in x and isinstance(x["visitors"], int):
                assert x["visitors"] == 0 or x["visitors"] >= k, x
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)

    walk({k_: v for k_, v in result.items() if k_ not in ("metrics", "privacy")})


def test_gender_only_from_declared(result):
    g = result["who"]["gender"]
    assert g["coverage"] < 0.3          # only the survey share, never everyone
    for p in result["personas"]:
        assert p["who"]["gender"]["coverage"] <= 0.5


def test_jtbd_and_pains(result):
    t = result["tasks"][0]
    assert t["job"]["text"].startswith("When ") and ", I want to " in t["job"]["text"]
    assert all(0 <= x["success_rate"] <= 1 for x in result["tasks"])
    assert result["pains"] and result["pains"][0]["severity"] >= result["pains"][-1]["severity"]
    gaps = [g["query"] for g in result["needs"]["content_gaps"]]
    assert "recurring tasks" in gaps


def test_no_pii_in_output(result):
    blob = repr(result)
    assert "@example.com" not in blob and "192.168." not in blob and "10.1." not in blob
    assert "religion" not in blob


def test_dsar_erase(engine):
    before = engine.store.count()
    out = engine.dsar_erase("demo", "demo-v1")
    assert out["sessions_deleted"] >= 0 and engine.store.count() == before - out["sessions_deleted"]
    assert engine.dsar_export("demo", "demo-v1")["sessions"] == []


def test_api(engine, monkeypatch):
    monkeypatch.setenv("UXA_DEMO", "0")
    monkeypatch.setenv("UXA_ADMIN_TOKEN", "t0ken")
    client = TestClient(create_app(engine))
    assert client.get("/api/personas").status_code == 200
    assert client.get("/api/jtbd").json()[0]["opportunity"] >= 0
    assert client.post("/api/dsar/erase", json={"source": "demo", "visitor_id": "x"}).status_code == 401
    assert client.get("/").status_code == 200

    now = datetime.now(timezone.utc)
    ev = [{"ts": (now + timedelta(seconds=i)).isoformat(), "type": "pageview", "url": u} for i, u in enumerate(["/pricing", "/signup"])]
    r = client.post("/api/collect", json={"session_id": "c1", "visitor_id": "cv1", "consent": {"analytics": False}, "events": ev})
    assert r.json()["accepted"] is False
    r = client.post("/api/collect", json={"session_id": "c1", "visitor_id": "cv1", "consent": {"analytics": True}, "events": ev})
    assert r.json()["accepted"] is True
