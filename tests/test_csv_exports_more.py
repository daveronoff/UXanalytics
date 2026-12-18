"""The CSV exports of Pages, Organisations, Assumptions and Releases, so every Insights page can be downloaded."""
import csv
import io
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.engine import Engine, Settings

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


@pytest.fixture(scope="module")
def client():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret="test-csv-secret-0123456789"), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=400)
    return TestClient(create_app(engine=eng)), eng


def rows(resp):
    assert resp.status_code == 200, resp.text
    assert resp.headers["content-type"].startswith("text/csv")
    return list(csv.reader(io.StringIO(resp.text.lstrip("\ufeff"))))


def table(all_rows, title):
    i = next(n for n, r in enumerate(all_rows) if r == [title])
    header = all_rows[i + 1]
    body = []
    for r in all_rows[i + 2:]:
        if not r:
            break
        body.append(dict(zip(header, r)))
    return header, body


def test_pages_csv_lists_pages_and_follows_the_segment(client):
    c, _ = client
    all_rows = rows(c.get("/api/export/pages.csv"))
    header, body = table(all_rows, "Pages")
    assert header[:3] == ["Page", "Name", "Topic"] and body and int(body[0]["Visitors"]) > 0
    narrowed = table(rows(c.get("/api/export/pages.csv?device=mobile")), "Pages")[1]
    assert sum(int(r["Visitors"]) for r in narrowed) <= sum(int(r["Visitors"]) for r in body)


def test_orgs_and_assumptions_csv(client):
    c, eng = client
    header, _ = table(rows(c.get("/api/export/orgs.csv")), "Organisations")
    assert header[0] == "Organisation"
    _, body = table(rows(c.get("/api/export/assumptions.csv")), "Assumptions")
    assert len(body) == len(eng.analyze()["assumptions"])
    pid = eng.analyze()["personas"][0]["id"]
    scoped = table(rows(c.get(f"/api/export/assumptions.csv?persona={pid}")), "Assumptions")[1]
    assert len(scoped) <= len(body) and all(r["Claim"] for r in scoped)


def test_releases_csv_has_before_and_after_per_measure(client):
    c, _ = client
    _, body = table(rows(c.get("/api/export/releases.csv")), "Releases and campaigns, before and after")
    assert body and {"Event", "Measure", "Before (%)", "After (%)", "Verdict"} <= set(body[0])
    assert any(r["Measure"] == "Key conversion rate" for r in body)


def test_unknown_persona_still_404(client):
    c, _ = client
    assert c.get("/api/export/pages.csv?persona=nobody").status_code == 404
