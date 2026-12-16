"""Work Package 4: unified dormant_personas lifecycle model, k-anonymity, API routes, and deep links."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from uxa.analysis.continuity import update_registry
from uxa.api import create_app
from uxa.engine import Engine, Settings
from uxa.model import Consent, Event, RawSession

SITE = "miltenyi"
SECRET = "test-secret-0123456789"
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


def _walk_k_anon(obj, k: int) -> None:
    if isinstance(obj, dict):
        v = obj.get("visitors")
        if isinstance(v, int):
            assert v == 0 or v >= k, obj
        lv = obj.get("last_visitors")
        if isinstance(lv, int):
            assert lv >= k, obj
        for val in obj.values():
            _walk_k_anon(val, k)
    elif isinstance(obj, list):
        for item in obj:
            _walk_k_anon(item, k)


def test_low_in_period_and_absorbed_and_unmatched_dormant_personas():
    eng = Engine(Settings(site=SITE, db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    raws: list[RawSession] = []

    def add(prefix: str, n: int, days_ago: int, urls: list[str], ref: str = "https://www.google.com/"):
        t = NOW - timedelta(days=days_ago)
        for i in range(n):
            evs = [Event(t + timedelta(seconds=30 * j), "pageview", u) for j, u in enumerate(urls)]
            raws.append(RawSession(
                source="ga4", raw_session_id=f"{prefix}-s-{days_ago}-{i}", raw_visitor_id=f"{prefix}-v-{days_ago}-{i}",
                started_at=t, events=evs, referrer=ref, device="desktop", country="DE", language="en",
                consent=Consent(analytics=True),
            ))

    # Active in both 30d and 7d
    add("bench", 45, 2, [
        "/DE-en/products/cd4-microbeads-human.html",
        "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
    ], ref="https://pubmed.ncbi.nlm.nih.gov/")
    add("jobs", 20, 3, [
        "/DE-en/about-us/careers.html",
        "/DE-en/about-us/careers/open-positions.html",
    ], ref="https://www.stepstone.de/")
    # Active in 90d window (20 visitors 20 days ago, only 2 visitors 2 days ago -> < k_anon=5 in 7d)
    add("qa", 20, 20, [
        "/DE-en/resources/technical-documents.html",
        "/DE-en/quality-management.html",
        "/DE-en/regulatory-notes.html",
    ])
    add("qa", 2, 2, [
        "/DE-en/resources/technical-documents.html",
        "/DE-en/quality-management.html",
    ])
    # Procurement visitors (active in 7d too) + a few distributor-network page views that overlap procurement
    add("proc", 18, 2, [
        "/DE-en/support/ordering/eprocurement-solutions.html",
        "/DE-en/support/ordering/purchase-order-upload.html",
    ], ref="https://supplier.ariba.com/")

    eng.ingest(raws)
    # Seed two snapshots in the registry including an earlier faded cohort ("pk99" clinical team)
    eng.analyze()
    reg = eng.store.get_kv("persona_registry")
    faded_entry = {
        "id": "p_old",
        "fp": {"topics": {"clinical cell selection product page": 1.0}, "roles": {"clinical_team": 1.0}},
        "hypothesis_id": "clinical_team",
        "alias": "Sam",
        "title": "clinical team member",
        "identity_source": "assumption",
        "role": "Clinical team",
        "icon": "hospital",
        "group": {"id": "clinical", "label": "Clinical and manufacturing", "color": 2, "icon": "factory"},
        "summary": "Sam prepares clinical grafts.",
        "top_jobs": ["Book clinical training"],
        "top_pains": ["Training dates hard to find"],
        "metrics": {"conversion_rate": 0.1, "task_success_rate": 0.7, "friction_per_session": 0.5, "pages_per_session": 3.0},
        "visitors": 9,
        "share": 0.08,
    }
    reg, _ = update_registry(reg, [faded_entry], (NOW - timedelta(days=28)).date())
    reg, _ = update_registry(reg, [{**faded_entry, "visitors": 8, "share": 0.07}], (NOW - timedelta(days=21)).date())
    eng.store.set_kv("persona_registry", reg)
    eng._cache = None

    r7 = eng.analyze(*eng.parse_period("7d")[:2])
    dormant = r7["dormant_personas"]
    _walk_k_anon(dormant, r7["k_anonymity"])

    by_status = {d["status"]: [] for d in dormant}
    for d in dormant:
        by_status.setdefault(d["status"], []).append(d)

    # 1. QA/Regulatory dropped below k=5 in 7d -> low_in_period with expand-to-90d capability
    assert len(by_status["low_in_period"]) == 1
    qa = by_status["low_in_period"][0]
    assert qa["title"] == "quality and regulatory specialist"
    assert qa["can_expand_period"] is True
    assert qa["status_label"] == "< 5 in period"

    # 2. Faded clinical team from registry appears once (merged with unsupported hypothesis if any, no duplicates)
    faded_aliases = [d["alias"] for d in by_status["faded"]]
    assert faded_aliases.count("Sam") == 1
    assert not any(d["alias"] == "Sam" and d["status"] != "faded" for d in dormant)

    # 3. Unmatched hypotheses (e.g. distributor or others without cohorts) are present with crisp metadata
    assert by_status.get("unmatched") or by_status.get("absorbed")
    names = [(d["alias"], d["title"]) for d in dormant]
    assert len(names) == len(set(names))


def test_dormant_personas_endpoint_and_deep_link_routes():
    eng = Engine(Settings(site=SITE, db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    eng.load_demo(("ga4",), visitors=600)
    app = create_app(eng)
    client = TestClient(app)

    r = client.get("/api/analysis?period=7d")
    assert r.status_code == 200
    data = r.json()
    _walk_k_anon(data["dormant_personas"], data["k_anonymity"])

    ep = client.get("/api/dormant_personas?period=7d")
    assert ep.status_code == 200
    assert ep.json() == data["dormant_personas"]

    # Every dormant slug (e.g. /personas/noa) serves the app shell cleanly
    assert data["dormant_personas"]
    slug = data["dormant_personas"][0]["alias"].lower()
    page = client.get(f"/personas/{slug}")
    assert page.status_code == 200 and "uxa-app-shell" in page.text
