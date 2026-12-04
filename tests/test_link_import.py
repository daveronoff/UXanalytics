"""Import a GA4 export from a Google Drive link: link parsing, streamed download, on-the-fly sampling."""
import csv
import gzip
import io
from datetime import datetime, timedelta, timezone

import httpx
import pytest

from uxa.connectors import remote
from uxa.connectors import uploads as up
from uxa.engine import Engine, Settings

FID = "1AbCdEfGhIjKlMnOpQrStUv"


@pytest.mark.parametrize("url", [
    f"https://drive.google.com/file/d/{FID}/view?usp=sharing",
    f"https://drive.google.com/open?id={FID}",
    f"https://drive.google.com/uc?id={FID}&export=download",
    f"https://docs.google.com/uc?export=download&id={FID}",
])
def test_drive_links_go_to_direct_download(url):
    assert remote.download_url(url) == f"https://drive.usercontent.google.com/download?id={FID}&export=download&confirm=t"


@pytest.mark.parametrize("url", ["http://drive.google.com/file/d/x", "https://example.com/file.csv",
                                 "https://169.254.169.254/latest", "https://drive.google.com/drive/folders/abcdefghijkl",
                                 "https://drive.google.com/file/view", ""])
def test_other_links_are_refused(url):
    with pytest.raises(up.UploadError):
        remote.download_url(url)


def ga4_csv(sessions: int, gz: bool = True) -> bytes:
    start = datetime.now(timezone.utc) - timedelta(days=5)
    out = io.StringIO()
    w = csv.writer(out)
    w.writerow(["user_pseudo_id", "session_id", "ts", "event_name", "page_location", "page_title", "device", "country", "analytics_storage"])
    for i in range(sessions):
        t = start + timedelta(minutes=i)
        uid = f"{1000 + i}.{2000 + i}"
        w.writerow([uid, i, t.isoformat(), "page_view", "https://www.example.com/products/a?x=1", "A", "desktop", "Germany", "Yes"])
        w.writerow([uid, i, (t + timedelta(seconds=20)).isoformat(), "scroll", "https://www.example.com/products/a", "", "", "", ""])
        w.writerow([uid, i, (t + timedelta(seconds=25)).isoformat(), "session_start", "", "", "", "", ""])
    data = out.getvalue().encode()
    return gzip.compress(data) if gz else data


def drive(body: bytes, ctype="application/octet-stream", status=200, name="ga4-export.csv.gz"):
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.host == "drive.usercontent.google.com"
        return httpx.Response(status, content=body, headers={"content-type": ctype,
                                                             "content-disposition": f'attachment; filename="{name}"'})
    return httpx.Client(transport=httpx.MockTransport(handler))


def test_sampling_keeps_memory_bounded_and_whole_visits():
    stats: dict = {}
    rows = up.records_from_stream(io.BytesIO(ga4_csv(5000)), "x.csv.gz")
    sessions = up.ga4_sessions(rows, max_sessions=1000, stats=stats)
    assert 500 <= len(sessions) <= 1000 and stats["sampled_share"] < 1
    assert stats["rows_read"] == 15000
    assert all([e.type for e in s.events] == ["pageview", "scroll"] for s in sessions)   # session_start skipped
    assert all(s.events[0].url == "/products/a?x=1" for s in sessions)


def test_gzip_is_recognised_without_a_name():
    rows = list(up.records_from_stream(io.BytesIO(ga4_csv(3)), ""))
    assert len(rows) == 9 and rows[0]["event_name"] == "page_view"


@pytest.fixture
def eng(tmp_path, monkeypatch):
    monkeypatch.setenv("UXA_PSEUDONYM_SECRET", "test-secret-test-secret")
    return Engine(Settings(db_path=str(tmp_path / "t.sqlite")))


def test_import_from_drive_link(eng, monkeypatch):
    monkeypatch.setenv("UXA_GA4_MAX_SESSIONS", "200")
    r = eng.import_link("ga4", f"https://drive.google.com/file/d/{FID}/view", client=drive(ga4_csv(600)))
    assert r["ok"], r
    assert 100 <= r["summary"]["stored"] <= 200 and r["summary"]["sampled_share"] < 1
    assert eng.data_mode == "uploaded"
    assert eng.uploads()["ga4"][0]["file"] == "ga4-export.csv.gz"
    assert eng.link_import_status()["step"] == "done"


def test_private_file_gives_a_readable_error(eng):
    r = eng.import_link("ga4", f"https://drive.google.com/file/d/{FID}/view",
                        client=drive(b"<html>Sign in</html>", ctype="text/html; charset=utf-8"))
    assert not r["ok"] and "Anyone with the link" in r["error"]
    assert eng.data_mode != "uploaded"


def test_size_cap(eng, monkeypatch):
    monkeypatch.setenv("UXA_MAX_IMPORT_MB", "0")
    r = eng.import_link("ga4", f"https://drive.google.com/file/d/{FID}/view", client=drive(ga4_csv(50)))
    assert not r["ok"] and "larger than" in r["error"]


def test_only_ga4_and_bad_links_fail_at_once(eng):
    with pytest.raises(up.UploadError):
        eng.start_link_import("mouseflow", f"https://drive.google.com/file/d/{FID}/view")
    with pytest.raises(up.UploadError):
        eng.start_link_import("ga4", "https://example.com/x.csv")


def test_line_wrapped_in_quotes_by_a_spreadsheet_app_is_read():
    text = ('user_pseudo_id,session_id,ts,event_name,page_location,analytics_storage\r\n'
            '1.2,5,2026-11-03 10:00:00 UTC,page_view,https://www.example.com/a,Yes\r\n'
            '"1.2,5,2026-11-03 10:00:30 UTC,download,""https://www.example.com/a?x=1,2"",Yes"\r\n')
    rows = list(up.records_from_stream(io.BytesIO(text.encode()), "export.csv"))
    assert [r["event_name"] for r in rows] == ["page_view", "download"]
    assert rows[1]["page_location"] == "https://www.example.com/a?x=1,2"


def test_engagement_summed_per_visit_becomes_one_engagement_event():
    text = ('user_pseudo_id,session_id,ts,event_name,page_location,session_engagement_msec,analytics_storage\n'
            '1.2,5,2026-11-03T10:00:00.000Z,page_view,/a,8400,Yes\n'
            '1.2,5,2026-11-03T10:00:30.000Z,page_view,/b,,\n')
    [s] = up.ga4_sessions(list(up.records_from_stream(io.BytesIO(text.encode()), "x.csv")))
    assert [e.type for e in s.events] == ["pageview", "pageview", "engagement"]
    assert s.events[-1].props == {"seconds": 8} and s.consent.analytics


def test_api_takes_the_link_as_json_body(tmp_path, monkeypatch):
    """The endpoint must read {"url": ...} from the body (a 422 here showed as “[object Object]”)."""
    from fastapi.testclient import TestClient
    from uxa.api import create_app
    monkeypatch.setenv("UXA_PSEUDONYM_SECRET", "test-secret-test-secret")
    client = TestClient(create_app(Engine(Settings(db_path=str(tmp_path / "a.sqlite")))))
    r = client.post("/api/connectors/ga4/import-link", json={"url": "https://example.com/x.csv"})
    assert r.status_code == 400 and "Google Drive" in r.json()["detail"]
    started = []
    monkeypatch.setattr(Engine, "import_link", lambda self, cid, url, client=None: started.append(url) or {"ok": True})
    r = client.post("/api/connectors/ga4/import-link", json={"url": f"https://drive.google.com/file/d/{FID}/view"})
    assert r.status_code == 202 and r.json()["started"]
    assert client.get("/api/connectors/import-link/status").status_code == 200


def test_miltenyi_event_names_are_mapped():
    text = ('user_pseudo_id,session_id,ts,event_name,page_location,analytics_storage\n'
            '1.2,5,2026-11-03T10:00:00.000Z,page_view,/shop/cart,Yes\n'
            '1.2,5,2026-11-03T10:00:10.000Z,javascript_error,/shop/cart,\n'
            '1.2,5,2026-11-03T10:00:20.000Z,download,/a,\n'
            '1.2,5,2026-11-03T10:00:30.000Z,link,/a,\n'
            '1.2,5,2026-11-03T10:00:40.000Z,click_begin_checkout,/shop/cart,\n')
    [s] = up.ga4_sessions(list(up.records_from_stream(io.BytesIO(text.encode()), "x.csv")))
    assert [e.type for e in s.events] == ["pageview", "error", "download", "conversion"]
