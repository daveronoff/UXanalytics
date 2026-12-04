"""Mouseflow live API: the connector against recorded response shapes, and the engine's daily pull."""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

import httpx
import pytest

from uxa.connectors import mouseflow as mfmod
from uxa.connectors import uploads as up
from uxa.connectors.mouseflow import MouseflowConnector, MouseflowError
from uxa.engine import Engine, Settings

FIX = json.loads((Path(__file__).parent / "fixtures" / "mouseflow_api.json").read_text())
SITE = FIX["websites"][0]["id"]
CID = "1234567890.1700000000"
NOW = datetime.now(timezone.utc).replace(microsecond=0) - timedelta(days=1)


def shifted_recordings():
    """The fixture's recordings, moved to yesterday so retention never drops them."""
    first = datetime.fromisoformat(FIX["recordings"]["recordings"][0]["created"])
    delta = NOW - first

    def mv(v):
        return (datetime.fromisoformat(v) + delta).isoformat()
    recs = json.loads(json.dumps(FIX["recordings"]["recordings"]))
    for r in recs:
        r["created"] = mv(r["created"])
        for pv in r["pageViews"]:
            pv["startTime"], pv["endTime"] = mv(pv["startTime"]), mv(pv["endTime"])
    return recs


class FakeMouseflow:
    """Answers like api-eu.mouseflow.com; records every request."""

    def __init__(self, fail_first=0, status=None):
        self.requests, self.fail_first, self.status = [], fail_first, status

    def __call__(self, req: httpx.Request) -> httpx.Response:
        self.requests.append(req)
        if self.status:
            return httpx.Response(self.status)
        if self.fail_first:
            self.fail_first -= 1
            return httpx.Response(429)
        p = req.url.path
        if p == "/websites":
            return httpx.Response(200, json=FIX["websites"])
        if p.endswith("/stats"):
            day = NOW.date().isoformat()
            return httpx.Response(200, json={**FIX["stats"], "sessionChart": {f"{day}T00:00:00": 5236}})
        if p.endswith("/recordings"):
            day = req.url.params["fromdate"]
            return httpx.Response(200, json={"recordings": [r for r in shifted_recordings() if r["created"][:10] == day]})
        return httpx.Response(404)

    def connector(self, website="www.miltenyibiotec.com", **kw):
        return MouseflowConnector("ux@example.com", "test-key", website, client=httpx.Client(transport=httpx.MockTransport(self)),
                                  sleep=lambda s: None, **kw)


def test_finds_website_by_domain_and_a_sample_is_one_call_per_day():
    fake = FakeMouseflow()
    conn = fake.connector(per_day=50)
    recs = conn.fetch_records(NOW.date() - timedelta(days=2), NOW.date())
    assert conn.website_id == SITE and len(recs) == 2
    rec_calls = [r for r in fake.requests if r.url.path.endswith("/recordings")]
    assert len(rec_calls) == 3                                      # one per day, no detail calls
    busy = [r for r in rec_calls if r.url.params["fromdate"] == NOW.date().isoformat()][0]
    assert busy.url.params["limit"] == "50" and "offset" in busy.url.params   # random block within a busy day
    quiet = [r for r in rec_calls if r.url.params["fromdate"] != NOW.date().isoformat()]
    assert all("offset" not in r.url.params for r in quiet)
    assert conn.calls == len(fake.requests) == 5                    # websites + stats + 3 days
    assert fake.requests[0].headers["authorization"].startswith("Basic ")


def test_personal_fields_never_leave_the_connector():
    recs = FakeMouseflow().connector().fetch_records(NOW.date(), NOW.date())
    for r in recs:
        assert not set(mfmod.PERSONAL_FIELDS) & set(r)
    assert recs[0]["country"] == "DE" and recs[0]["pageViews"]


def test_api_tags_variables_and_client_id():
    rec = shifted_recordings()[0]
    assert up.client_id_of(rec) == CID
    s = MouseflowConnector.recording_to_session(rec)
    assert s.utm == {"utm_source": "newsletter"}
    assert {e.type for e in s.events} >= {"pageview", "dead_click"}
    rage = MouseflowConnector.recording_to_session(shifted_recordings()[1])
    assert any(e.type == "rage_click" for e in rage.events)


def test_rate_limit_backs_off_and_bad_credentials_are_readable():
    fake = FakeMouseflow(fail_first=2)
    conn = fake.connector()
    assert conn.test()["website"]["domain"] == "www.miltenyibiotec.com"
    assert conn.calls == 3
    with pytest.raises(MouseflowError, match="refused the credentials"):
        FakeMouseflow(status=401).connector().test()
    with pytest.raises(MouseflowError, match="No Mouseflow website called www.example.org") as e:
        FakeMouseflow().connector(website="www.example.org").test()
    assert "Testing MB PreProd: 11111111" in e.value.detail
    for given in ("miltenyibiotec.com", "https://www.miltenyibiotec.com/", SITE):
        assert FakeMouseflow().connector(website=given).test()["website"]["id"] == SITE


def test_call_budget_stops_a_run_and_says_where_to_go_on():
    conn = FakeMouseflow().connector(max_calls=3)              # websites + stats + one day
    recs = conn.fetch_records(NOW.date() - timedelta(days=5), NOW.date())
    assert len(recs) == 2 and conn.incomplete_from == NOW.date() - timedelta(days=1)


class BusyMouseflow(FakeMouseflow):
    """A day with 2,350 recordings, served 1,000 at a time like the real API."""
    N = 2350

    def __call__(self, req):
        if req.url.path.endswith("/recordings"):
            self.requests.append(req)
            day, off, lim = req.url.params["fromdate"], int(req.url.params.get("offset", 0)), int(req.url.params["limit"])
            ids = range(off, min(self.N, off + lim)) if day == NOW.date().isoformat() else []
            base = shifted_recordings()[0]
            return httpx.Response(200, json={"recordings": [{**base, "id": f"r{day}-{i}"} for i in ids]})
        if req.url.path.endswith("/stats"):
            self.requests.append(req)
            return httpx.Response(200, json={"sessionChart": {f"{NOW.date().isoformat()}T00:00:00": self.N}})
        return super().__call__(req)


def test_reads_every_recording_page_by_page():
    fake = BusyMouseflow()
    conn = fake.connector()
    assert conn.per_day == 0                                         # every recording by default
    recs = conn.fetch_records(NOW.date() - timedelta(days=1), NOW.date())
    assert len(recs) == 2350
    busy = [r.url.params.get("offset", "0") for r in fake.requests
            if r.url.path.endswith("/recordings") and r.url.params["fromdate"] == NOW.date().isoformat()]
    assert busy == ["0", "1000", "2000"]
    assert conn.day_totals[NOW.date().isoformat()] == conn.day_pulled[NOW.date().isoformat()] == 2350


def test_per_day_setting(monkeypatch):
    for v, want in (("", 0), ("all", 0), ("0", 0), ("200", 200)):
        monkeypatch.setenv("MOUSEFLOW_PER_DAY", v)
        assert mfmod.per_day_from_env() == want


@pytest.fixture
def eng(tmp_path, monkeypatch):
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    for k in ("MOUSEFLOW_EMAIL", "MOUSEFLOW_API_KEY", "MOUSEFLOW_WEBSITE_ID", "GA4_BQ_PROJECT", "GA4_BQ_DATASET"):
        monkeypatch.delenv(k, raising=False)
    return Engine(Settings(db_path=str(tmp_path / "t.sqlite")))


def ga4_rows(cid=CID, start=NOW):
    def row(i, name, **params):
        ps = [{"key": "ga_session_id", "value": {"int_value": 7}}]
        ps += [{"key": k, "value": {"string_value": v}} for k, v in params.items()]
        return {"event_timestamp": int((start + timedelta(seconds=20 * i)).timestamp() * 1e6), "event_name": name,
                "user_pseudo_id": cid, "event_params": ps, "privacy_info": {"analytics_storage": "Yes"},
                "device": {"category": "desktop", "language": "de-de"}, "geo": {"country": "Germany"},
                "traffic_source": {"source": "google", "medium": "organic", "name": "(organic)"}}
    return [row(0, "page_view", page_location="https://www.miltenyibiotec.com/DE-en/support/protocols.html", page_title="Protocols")]


def test_engine_pull_joins_ga4_is_idempotent_and_shows_in_connectors(eng, tmp_path, monkeypatch):
    p = tmp_path / "ga4.jsonl"
    p.write_text("\n".join(json.dumps(r) for r in ga4_rows()))
    eng.upload("ga4", p, "ga4.jsonl")

    fake = FakeMouseflow()
    first = eng.sync_mouseflow("test", connector=fake.connector())
    assert first["ok"] and first["days"] == 65 and first["recordings"] == 2
    assert first["joined_to_ga4_visits"] == 1 and first["own_visits"] == 1
    count = eng.store.count()

    again = eng.sync_mouseflow("test", connector=fake.connector())
    assert again["ok"] and again["days"] == 2 and eng.store.count() == count   # same recordings, no duplicates
    ga4 = [s for s in eng.store.all() if s.source == "ga4"][0]
    assert sum(e.type == "dead_click" for e in ga4.events) == 2               # friction not added twice

    monkeypatch.setenv("MOUSEFLOW_EMAIL", "ux@example.com")
    monkeypatch.setenv("MOUSEFLOW_API_KEY", "test-key")
    monkeypatch.setenv("MOUSEFLOW_WEBSITE_ID", "www.miltenyibiotec.com")
    mf = {c["id"]: c for c in eng.connectors()}["mouseflow"]
    assert mf["status"] == "connected" and mf["mode"] == "live API"
    assert mf["live"]["calls_this_month"] == first["calls"] + again["calls"]
    assert "test-key" not in json.dumps(mf)
    assert mf["live"]["website"]["name"] == "www.miltenyibiotec.com"


def test_a_run_out_of_calls_carries_on_next_time(eng):
    first = eng.sync_mouseflow("test", connector=FakeMouseflow().connector(max_calls=12))   # 10 of 65 days
    assert first["ok"] and first["pending"]["until"] == (eng.clock().date() - timedelta(days=10)).isoformat()
    assert first["coverage"] == {"reported": 5236, "pulled": 2, "sample": None}     # what Mouseflow says vs. what came
    second = eng.sync_mouseflow("test", connector=FakeMouseflow().connector())
    assert second["ok"] and second["pending"] is None and second["days"] == 2 + 55
    assert eng.mouseflow_status()["pending"] is None


def test_failed_pull_keeps_the_app_running(eng):
    out = eng.sync_mouseflow("test", connector=FakeMouseflow(status=401).connector())
    assert not out["ok"] and out["error"] == "Mouseflow refused the credentials." and "MOUSEFLOW_API_KEY" in out["detail"]
    assert eng.mouseflow_status()["last"]["ok"] is False


def test_daily_sync_pulls_mouseflow_when_configured(eng, monkeypatch):
    fake = FakeMouseflow()
    monkeypatch.setattr(Engine, "mf_configured", lambda self: True)
    monkeypatch.setattr(MouseflowConnector, "from_env", classmethod(lambda cls, **kw: fake.connector()))
    entry = eng.run_sync("test")
    assert entry["ok"] and entry["mouseflow"]["ok"] and entry["mouseflow"]["recordings"] == 2
    assert eng.data_mode == "uploaded"                       # real recordings replace the demo data


def test_pull_runs_in_the_background_once(eng, monkeypatch):
    import threading
    gate = threading.Event()
    monkeypatch.setattr(Engine, "sync_mouseflow", lambda self, trigger="manual", connector=None: gate.wait(5) or {"ok": True})
    assert eng.start_mouseflow_pull()["started"] is True
    assert eng.start_mouseflow_pull() == {"started": False, "running": True}   # no second pull while one runs
    assert eng.mouseflow_status()["running"] is True
    gate.set()
    eng._mf_thread.join(5)
    assert eng.mouseflow_status()["running"] is False


def test_pull_reports_progress_per_day(eng):
    seen = []
    fake = FakeMouseflow()
    conn = fake.connector()
    orig = conn.fetch_records

    def spy(since, until, progress=None):
        def p(done, total, n):
            seen.append(dict(eng.mouseflow_status()["progress"] or {}))
            progress(done, total, n)
        return orig(since, until, progress=p)
    conn.fetch_records = spy
    eng.sync_mouseflow("test", connector=conn)
    assert seen[0]["days"] == 65 and seen[-1]["days_done"] == 64       # updated after every day
    assert eng.mouseflow_status()["progress"] is None                   # cleared when done
