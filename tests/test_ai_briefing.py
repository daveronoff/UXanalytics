"""AI base (usage log, monthly budget per site) and the weekly briefing, with Claude mocked."""
from __future__ import annotations

import json
import sys
import types
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from uxa import ai_key, ai_service
from uxa.analysis import briefing
from uxa.engine import Engine, Settings
from uxa.store import Store
from tests.test_admin_routing_rbac import _app

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)

BODY = {"headline": "Conversion slipped while AI assistant traffic grew",
        "summary": "Fewer visitors reached a goal. Cart forms are retried more often since the VAT release.",
        "changes": [{"title": "Conversion 25% (−3 pts)", "text": "Likely the cart form.", "tone": "negative", "link": "trends"},
                    {"title": "Odd link", "text": "x", "tone": "weird", "link": "not-a-page"}],
        "actions": [{"title": "Check the VAT field on the cart", "why": "Form retries should fall.", "owner": "UX", "link": "pains"}],
        "watch": "Purchase order uploads."}


class _Err(Exception):
    def __init__(self, *a, status_code=500, **kw):
        super().__init__(*a)
        self.status_code = status_code


def _fake(monkeypatch, body=BODY, stop="end_turn", usage=(20_000, 3_000)):
    calls: list[dict] = []

    class Messages:
        def create(self, **kw):
            calls.append(kw)
            return types.SimpleNamespace(
                stop_reason=stop, model=kw["model"],
                usage=types.SimpleNamespace(input_tokens=usage[0], output_tokens=usage[1],
                                            cache_read_input_tokens=0, cache_creation_input_tokens=0),
                content=[types.SimpleNamespace(type="text", text=json.dumps(body))])

    mod = types.SimpleNamespace(
        Anthropic=lambda **kw: types.SimpleNamespace(beta=types.SimpleNamespace(messages=Messages())),
        AuthenticationError=type("AuthenticationError", (_Err,), {}), RateLimitError=type("RateLimitError", (_Err,), {}),
        APIStatusError=_Err, APIConnectionError=type("APIConnectionError", (Exception,), {}))
    monkeypatch.setitem(sys.modules, "anthropic", mod)
    monkeypatch.setenv("UXA_AI_DRAFTS", "1")
    return calls


@pytest.fixture(autouse=True)
def _clean(monkeypatch):
    for k in ("ANTHROPIC_API_KEY", "UXA_AI_DRAFTS", "UXA_AI_BUDGET_USD"):
        monkeypatch.delenv(k, raising=False)
    yield
    ai_key.use(None)
    ai_service.use(None)


@pytest.fixture(scope="module")
def engine():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret="test-secret-0123456789"), clock=lambda: NOW)
    eng.load_demo(["ga4", "ga4_demographics"], visitors=1500)
    return eng


def test_cost_from_list_prices():
    assert ai_service.cost_usd("claude-sonnet-5-5", 20_000, 3_000) == pytest.approx(0.07)
    assert ai_service.cost_usd("claude-opus-5-5", 1_000_000, 0, cache_read=1_000_000) == pytest.approx(4.20)
    assert ai_service.cost_usd("claude-haiku-5-5", 3_000, 250) == pytest.approx(0.000425)


def test_calls_are_logged_and_stop_at_the_budget(monkeypatch, tmp_path):
    calls = _fake(monkeypatch)
    svc = ai_service.AIService(Store(tmp_path / "u.sqlite"), clock=lambda: NOW)
    args = dict(feature="weekly_briefing", site="a", model=ai_service.SONNET, system="s", prompt="p",
                schema={"type": "object"})
    res = svc.call(**args)
    assert res.data["headline"].startswith("Conversion") and res.cost_usd == pytest.approx(0.07)
    assert calls[0]["output_config"]["effort"] == "medium" and calls[0]["fallbacks"] == "default"
    row = svc.store.ai_usage()[0]
    assert row["site"] == "a" and row["feature"] == "weekly_briefing" and row["input_tokens"] == 20_000
    assert "p" not in (row["note"] or "")                     # no prompt text in the log
    assert svc.spent("a") == pytest.approx(0.07) and svc.spent("b") == 0
    svc.set_budget(0.10, "a")
    svc.call(**args)                                          # 0.07 spent < 0.10: still allowed
    with pytest.raises(ai_service.AIUnavailable) as e:        # 0.14 spent: stopped
        svc.call(**args)
    assert e.value.reason == "budget" and len(calls) == 2
    svc.call(**{**args, "site": "b"})                         # other sites keep the default budget
    u = svc.usage([{"id": "a", "name": "Site A"}, {"id": "b", "name": "Site B"}, {"id": "c", "name": "Site C"}])
    assert u["calls"] == 3 and u["sites"][0]["name"] == "Site A" and u["sites"][0]["budget_usd"] == 0.10
    assert {s["site"] for s in u["sites"]} == {"a", "b", "c"} and u["recent"][0]["label"] == "Weekly briefing"


def test_off_and_refusals_are_aiunavailable(monkeypatch, tmp_path):
    svc = ai_service.AIService(Store(tmp_path / "u.sqlite"))
    args = dict(feature="weekly_briefing", site="a", model=ai_service.SONNET, system="s", prompt="p")
    with pytest.raises(ai_service.AIUnavailable) as e:
        svc.call(**args)
    assert e.value.reason == "off"
    _fake(monkeypatch, stop="refusal")
    with pytest.raises(ai_service.AIUnavailable) as e:
        svc.call(**args)
    assert e.value.reason == "refused" and svc.store.ai_usage()[0]["ok"] is False   # billed tokens still logged

    def no_credential(**kw):                                   # what the SDK does when it finds no key at all
        raise TypeError("Could not resolve authentication method")
    monkeypatch.setattr(sys.modules["anthropic"], "Anthropic", no_credential)
    with pytest.raises(ai_service.AIUnavailable) as e:
        svc.call(**args)
    assert e.value.reason == "failed"


def test_briefing_input_is_aggregated_only(engine):
    s, e, n = engine.parse_period("7d")
    data = briefing.briefing_input(engine.analyze(s, e, n))
    text = json.dumps(data, default=str)
    assert data["this_week"]["visitors"] and data["week_before"]["visitors"] and data["personas"]
    assert "visitor_id" not in text and "session_id" not in text and "?" not in "".join(p["pain"] or "" for p in data["top_pains"])
    assert len(text) < 40_000                                   # ~10k tokens: one Sonnet call stays near 5 cents


def test_generate_stores_a_clean_briefing_once_a_week(engine, monkeypatch):
    calls = _fake(monkeypatch)
    ai_service.use(ai_service.AIService(engine.store, clock=lambda: NOW))
    engine.store.set_kv(briefing.KV, [])
    assert briefing.due(engine)
    b = briefing.generate(engine)
    assert calls[0]["model"] == "claude-sonnet-5-5" and calls[0]["output_config"]["format"]["type"] == "json_schema"
    assert b["week"] == "2026-W49" and b["model_name"] == "Claude Sonnet 5.5" and b["cost_usd"] > 0
    assert b["changes"][1]["tone"] == "neutral" and b["changes"][1]["link"] == "overview"   # unknown values cleaned
    assert not briefing.due(engine) and briefing.latest(engine.store)["headline"] == BODY["headline"]
    briefing.generate(engine)                                   # same week again: replaced, not added
    assert len(briefing.history(engine.store)) == 1


def test_routes(monkeypatch, tmp_path):
    c = TestClient(_app(monkeypatch, tmp_path, accounts=False))
    r = c.get("/api/briefing").json()
    assert r["ai_on"] is False and r["latest"] is None
    off = c.post("/api/briefing")
    assert off.status_code == 400 and off.json()["detail"]["reason"] == "off"
    _fake(monkeypatch)
    b = c.post("/api/briefing").json()
    assert b["headline"] == BODY["headline"]
    r = c.get("/api/briefing").json()
    assert r["ai_on"] and r["latest"]["week"] == b["week"] and r["weeks"][0]["week"] == b["week"]
    assert c.get(f"/api/briefing/{b['week']}").json()["summary"] == b["summary"]
    u = c.get("/api/admin/ai-usage").json()
    assert u["calls"] == 1 and u["sites"][0]["features"][0]["feature"] == "weekly_briefing"
    assert c.put("/api/admin/ai-budget", json={"usd": 0}).status_code == 200
    stop = c.post("/api/briefing")
    assert stop.status_code == 400 and stop.json()["detail"]["reason"] == "budget"
    assert c.put("/api/admin/ai-budget", json={"usd": 5, "site": "nope"}).status_code == 400


STORY = {"title": "Cart accepts valid VAT numbers on the first try", "story": "As a lab buyer, I want to check out once, so that my order goes through.",
         "context": "37% of cart visitors start the form twice.", "hypothesis": "The VAT field rejects valid numbers.",
         "validate_first": "Try 5 real VAT numbers.", "acceptance_criteria": ["Valid EU VAT numbers pass", "Errors say what is wrong", "x"],
         "measure": {"metric": "Forms started twice on Cart", "baseline": "37%", "target": "15%"}, "effort_guess": "XL",
         "open_questions": ["Which countries fail?"]}


def test_briefing_on_an_older_export_uses_the_newest_week_with_data(engine, monkeypatch):
    calls = _fake(monkeypatch)
    later = datetime(2027, 1, 20, 12, 0, tzinfo=timezone.utc)          # 7 weeks after the newest demo visit
    monkeypatch.setattr(engine, "clock", lambda: later)
    ai_service.use(ai_service.AIService(engine.store, clock=lambda: later))
    try:
        b = briefing.generate(engine)
    finally:
        monkeypatch.setattr(engine, "clock", lambda: NOW)
        engine._cache = None
    sent = json.loads(calls[0]["messages"][0]["content"].split("\n\n", 1)[1])
    assert b["data_to"] == "2026-12-01" and b["period"]["to"] == "2026-12-01"
    assert sent["this_week"]["visitors"] and "older export" in sent["note"]


def test_user_story_from_a_pain_works_on_any_period(monkeypatch, tmp_path):
    c = TestClient(_app(monkeypatch, tmp_path, accounts=False))
    pains = c.get("/api/pains?period=90d").json()
    pid = pains[0]["id"]
    r = c.get("/api/backlog/stories").json()
    assert r["ai_on"] is False and r["stories"] == {}
    assert c.post("/api/backlog/stories", json={"pain_id": pid}).json()["detail"]["reason"] == "off"
    calls = _fake(monkeypatch, body=STORY, usage=(3_000, 1_200))
    st = c.post("/api/backlog/stories?period=90d", json={"pain_id": pid}).json()
    assert st["title"].startswith("Cart") and st["pain_id"] == pid and st["effort_guess"] == ""   # XL isn't S/M/L
    assert st["model_name"] == "Claude Sonnet 5.5" and st["cost_usd"] == pytest.approx(0.018)
    sent = json.loads(calls[0]["messages"][0]["content"].split("\n\n", 1)[1])
    assert sent["pain"]["statement"] == pains[0]["statement"] and "visitor_id" not in json.dumps(sent)
    assert c.get("/api/backlog/stories").json()["stories"][pid]["story"] == STORY["story"]
    assert c.post("/api/backlog/stories", json={"pain_id": "nope"}).status_code == 404
    u = c.get("/api/admin/ai-usage").json()
    assert u["sites"][0]["features"][0]["label"] == "User stories"
