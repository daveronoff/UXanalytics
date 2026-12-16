"""Pre-WP3 legacy continuity registry migration (schema v1 -> v2)."""
from __future__ import annotations

import copy
from datetime import datetime, timedelta, timezone

from uxa.analysis.continuity import REGISTRY_SCHEMA_VERSION, migrate_registry
from uxa.engine import Engine, Settings
from uxa.model import Consent, Event, RawSession

SITE = "miltenyi"
SECRET = "test-secret-0123456789"
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


def test_legacy_v1_registry_migrates_seamlessly_without_spurious_emerging_or_faded():
    eng = Engine(Settings(site=SITE, db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    raws: list[RawSession] = []

    def add(prefix: str, n: int, days_ago: int, urls: list[str], ref: str):
        t = NOW - timedelta(days=days_ago)
        for i in range(n):
            evs = [Event(t + timedelta(seconds=25 * j), "pageview", u) for j, u in enumerate(urls)]
            raws.append(RawSession(
                source="ga4", raw_session_id=f"{prefix}-s-{i}", raw_visitor_id=f"{prefix}-v-{i}",
                started_at=t, events=evs, referrer=ref, device="desktop", country="DE", language="en",
                consent=Consent(analytics=True),
            ))

    add("bench", 55, 5, [
        "/DE-en/products/cd4-microbeads-human.html",
        "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
    ], "https://pubmed.ncbi.nlm.nih.gov/")
    add("proc", 25, 6, [
        "/DE-en/support/ordering/eprocurement-solutions.html",
        "/DE-en/support/ordering/purchase-order-upload.html",
    ], "https://supplier.ariba.com/")
    add("jobs", 20, 4, [
        "/DE-en/about-us/careers.html",
        "/DE-en/about-us/careers/open-positions.html",
    ], "https://www.stepstone.de/")

    eng.ingest(raws)

    # Inject a realistic pre-WP3 v1 registry (no schema_version, no hypothesis_id, no anchor_fp, no prev_fp/fp_day)
    legacy_reg = {
        "next": 4,
        "snapshots": ["2026-11-10", "2026-11-24"],
        "entries": [
            {
                "key": "pk1",
                "first_seen": "2026-11-10",
                "last_seen": "2026-11-24",
                "fp": {
                    "topics": {"cell separation reagent product page": 0.6, "protocols and MACS Handbook": 0.4},
                    "roles": {"research_scientist": 0.9},
                },
                "alias": "Charlie",
                "title": "bench scientist",
                "identity_source": "assumption",
                "history": [
                    {"date": "2026-11-10", "visitors": 50, "share": 0.50},
                    {"date": "2026-11-24", "visitors": 52, "share": 0.52},
                ],
            },
            {
                "key": "pk2",
                "first_seen": "2026-11-10",
                "last_seen": "2026-11-24",
                "fp": {
                    "topics": {"e-procurement and purchase orders": 0.7, "ordering and webshop help": 0.3},
                    "roles": {"procurement": 0.85},
                },
                "alias": "Robin",
                "title": "procurement specialist",
                "identity_source": "assumption",
                "history": [
                    {"date": "2026-11-10", "visitors": 22, "share": 0.22},
                    {"date": "2026-11-24", "visitors": 24, "share": 0.24},
                ],
            },
            {
                "key": "pk3",
                "first_seen": "2026-11-10",
                "last_seen": "2026-11-24",
                "fp": {
                    "topics": {"careers": 0.95},
                    "roles": {"job_seeker": 1.0},
                },
                "alias": "Luca",
                "title": "job seeker",
                "identity_source": "assumption",
                "history": [
                    {"date": "2026-11-10", "visitors": 18, "share": 0.18},
                    {"date": "2026-11-24", "visitors": 19, "share": 0.19},
                ],
            },
        ],
    }
    eng.store.set_kv("persona_registry", copy.deepcopy(legacy_reg))

    res = eng.analyze()

    migrated = eng.store.get_kv("persona_registry")
    assert migrated["schema_version"] == REGISTRY_SCHEMA_VERSION
    by_key = {e["key"]: e for e in migrated["entries"]}
    assert by_key["pk1"]["hypothesis_id"] == "bench_scientist" and by_key["pk1"]["anchor_fp"]
    assert by_key["pk2"]["hypothesis_id"] == "procurement" and by_key["pk2"]["anchor_fp"]
    assert by_key["pk3"]["hypothesis_id"] == "job_seeker" and by_key["pk3"]["anchor_fp"]

    # Established personas kept their exact pk* keys, were not flagged emerging, and created zero faded ghosts
    p_by_alias = {p["alias"]: p for p in res["personas"]}
    assert p_by_alias["Charlie"]["id"] == "pk1" and not p_by_alias["Charlie"]["continuity"]["emerging"]
    assert p_by_alias["Robin"]["id"] == "pk2" and not p_by_alias["Robin"]["continuity"]["emerging"]
    assert p_by_alias["Luca"]["id"] == "pk3" and not p_by_alias["Luca"]["continuity"]["emerging"]
    assert len(p_by_alias["Charlie"]["continuity"]["history"]) == 3
    assert res["faded_personas"] == []

    # Idempotence: running migrate_registry again is a clean no-op
    again, info = migrate_registry(migrated, eng.hypotheses, tax=eng.taxonomy)
    assert info["migrated"] is False
    assert again["schema_version"] == REGISTRY_SCHEMA_VERSION
