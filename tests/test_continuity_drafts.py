"""Persona continuity, drafted hypotheses (rules and Claude, mocked) and the daily sync."""
import json
import sys
import types
from datetime import date, datetime, timezone

import pytest
from fastapi.testclient import TestClient

from uxa.analysis import drafting
from uxa.analysis.continuity import update_registry
from uxa.api import create_app
from uxa.engine import Engine, Settings, _next_run

# The demo data, its back-filled snapshots and the trends are all dated relative to "now". Pin it, so the
# groups the demo forms (and whether one of them is new) are the same at every time of day.
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


@pytest.fixture(scope="module")
def engine():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret="test-secret-0123456789"),
                 clock=lambda: NOW)
    eng.load_demo(["ga4", "ga4_demographics"], visitors=2500)
    return eng


@pytest.fixture(scope="module")
def result(engine):
    return engine.analyze()


def fp(topics, roles):
    return {"topics": topics, "roles": roles}


def test_registry_keeps_keys_and_flags_new_groups():
    g1 = {"id": "p0", "fp": fp({"a": .8, "b": .2}, {"x": 1}), "alias": "Ann", "title": "t", "identity_source": "assumption", "visitors": 50, "share": .5}
    reg, rec = update_registry(None, [g1], date(2026, 11, 1))
    assert rec["p0"]["key"] == "pk1" and not rec["p0"]["emerging"]          # first run is the baseline
    g1b = {**g1, "id": "p7", "fp": fp({"a": .75, "b": .25}, {"x": 1})}       # same group, new cluster id
    g2 = {"id": "p3", "fp": fp({"z": 1}, {"y": 1}), "alias": "Bo", "title": "u", "identity_source": "unexplained", "visitors": 20, "share": .2}
    reg, rec = update_registry(reg, [g1b, g2], date(2026, 11, 8))
    assert rec["p7"]["key"] == "pk1" and len(rec["p7"]["history"]) == 2
    assert rec["p3"]["key"] == "pk2" and rec["p3"]["emerging"]


def test_unexplained_group_never_inherits_hypothesis_or_duplicate_alias():
    # Run 1: pk1 is Charlie (matched hypothesis).
    charlie_old = {"id": "p0", "fp": fp({"a": .8, "b": .2}, {"r": 1}), "alias": "Charlie", "title": "bench scientist",
                   "identity_source": "assumption", "visitors": 80, "share": .8}
    reg, _ = update_registry(None, [charlie_old], date(2026, 11, 1))

    # Run 2: Charlie moves to a new fingerprint while a smaller unexplained group matches pk1.
    charlie_new = {"id": "p0", "fp": fp({"c": .9, "a": .1}, {"r": 1}), "alias": "Charlie", "title": "bench scientist",
                   "identity_source": "assumption", "visitors": 60, "share": .53}
    split_unexp = {"id": "p1", "fp": fp({"a": .8, "b": .2}, {"r": 1}), "alias": "Morgan",
                   "title": "unexplained group, mostly bench scientist", "identity_source": "unexplained",
                   "visitors": 10, "share": .07}
    reg, rec = update_registry(reg, [charlie_new, split_unexp], date(2026, 12, 7))
    assert rec["p0"]["alias"] == "Charlie"
    assert rec["p1"]["alias"] == "Morgan" and rec["p1"]["title"].startswith("unexplained group")

    # Even if an older DB already poisoned pk1 with alias="Charlie" and identity_source="unexplained",
    # the next run heals it because Charlie is claimed by the hypothesis.
    reg["entries"][0]["alias"] = "Charlie"
    reg["entries"][0]["title"] = "bench scientist"
    reg["entries"][0]["identity_source"] = "unexplained"
    reg, rec2 = update_registry(reg, [charlie_new, split_unexp], date(2026, 12, 8))
    assert rec2["p0"]["alias"] == "Charlie"
    assert rec2["p1"]["alias"] != "Charlie" and rec2["p1"]["title"].startswith("unexplained group")

    # Reserved aliases from unmatched hypotheses (e.g. Alex, Robin) are never reused by unexplained groups.
    reg["entries"][0]["alias"] = "Robin"
    reg, rec3 = update_registry(reg, [charlie_new, split_unexp], date(2026, 12, 9), reserved={"Charlie", "Robin", "Alex"})
    assert rec3["p1"]["alias"] not in {"Charlie", "Robin", "Alex"}


def test_demo_has_history_and_an_emerging_unexplained_group(result):
    assert len(result["snapshots"]) >= 3
    assert all(p["id"].startswith("pk") for p in result["personas"])
    emerging = [p for p in result["personas"] if p["continuity"]["emerging"]]
    assert emerging and any(p["identity_source"] == "unexplained" for p in emerging)


def test_rule_draft_for_unexplained_group(result):
    p = next(p for p in result["personas"] if p["identity_source"] == "unexplained")
    d = p["draft"]
    assert d["drafted_by"] == "rules" and d["title"] and d["summary"] and d["topics"]
    blob = json.dumps(d["profile"])
    assert "visitor_id" not in blob and "@" not in blob             # aggregated profile only


def test_claude_draft_request_shape_and_parsing(result, monkeypatch):
    p = next(p for p in result["personas"] if p["identity_source"] == "unexplained")
    calls = {}

    class Err(Exception):
        pass

    class FakeMessages:
        def create(self, **kw):
            calls.update(kw)
            body = {"alias": "Ezra", "title": "organoid researcher", "role": "research_scientist",
                    "summary": "Builds organoid models.", "jobs": ["Dissociate organoids into single cells"],
                    "topics": [p["content_mix"][0]["topic"], "not a real topic"], "rationale": "70% read stem cell pages.",
                    "validate": "Interview 5 organoid labs.", "uncertainties": "Could be drug discovery."}
            return types.SimpleNamespace(stop_reason="end_turn", model="claude-opus-5-5",
                                         content=[types.SimpleNamespace(type="text", text=json.dumps(body))])

    fake = types.SimpleNamespace(
        Anthropic=lambda **kw: types.SimpleNamespace(beta=types.SimpleNamespace(messages=FakeMessages())),
        AuthenticationError=Err, RateLimitError=Err, APIStatusError=Err, APIConnectionError=Err)
    monkeypatch.setitem(sys.modules, "anthropic", fake)
    monkeypatch.setenv("UXA_AI_DRAFTS", "1")
    from uxa.taxonomy import Taxonomy
    tax = Taxonomy.load("config/sites/miltenyi/taxonomy.yaml")
    d = drafting.draft(p, tax, ["Charlie, bench scientist"], {"Charlie"})
    assert calls["model"] == "claude-opus-5-5" and calls["output_config"]["format"]["type"] == "json_schema"
    assert calls["fallbacks"] == "default" and "visitor" not in json.dumps(calls["messages"]).lower().replace("visitors", "")
    assert d["drafted_by"].startswith("Claude") and d["title"] == "organoid researcher"
    assert "not a real topic" not in d["topics"]                    # only topics that exist in the profile


def test_accepting_a_draft_names_the_group_but_stays_low(engine):
    r = engine.analyze()
    key = next(p["id"] for p in r["personas"] if p.get("draft"))
    engine.accept_draft(key)
    p = next(p for p in engine.analyze()["personas"] if p["id"] == key)
    assert p["identity_source"] == "assumption" and p["claims"]["identity"]["confidence"] == "low"
    assert "circular" in p["claims"]["identity"]["why"]
    engine.remove_accepted(f"draft_{key}")


def test_sync_and_endpoints(engine, monkeypatch):
    monkeypatch.setenv("UXA_DEMO", "0")
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    client = TestClient(create_app(engine))
    run = client.post("/api/sync/run").json()
    assert run["ok"] and run["mode"].startswith("demo")
    status = client.get("/api/sync").json()
    assert status["last"]["trigger"] == "manual" and "next" in status
    a = client.get("/api/analysis").json()
    key = next(p["id"] for p in a["personas"] if p.get("draft"))
    assert client.post(f"/api/drafts/{key}/redraft").json()["ok"]
    assert client.post("/api/drafts/pk999/accept").status_code == 404
    assert any(c["id"] == "ai_drafts" for c in client.get("/api/connectors").json())
    assert client.get("/favicon.ico").status_code == 204
    bg = client.post("/api/sync/run?background=true")
    assert bg.status_code == 202 and "running" in bg.json()
    if engine._sync_thread:
        engine._sync_thread.join(timeout=10)
    assert client.get("/api/sync").json()["running"] is False


def test_next_run_is_in_the_future():
    assert _next_run("06:30") > datetime.now().astimezone()
    morning = datetime(2026, 12, 1, 5, 0).astimezone()
    assert _next_run("06:30", now=morning) == morning.replace(hour=6, minute=30)
    assert _next_run("06:30", now=morning.replace(hour=6, minute=30)) == morning.replace(day=2, hour=6, minute=30)
