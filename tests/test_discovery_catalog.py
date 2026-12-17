"""Tests for privacy-safe event/page auto-discovery catalog and RBAC enforcement."""
from __future__ import annotations

import json
import shutil
from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.connectors.ga4 import GA4BigQueryConnector
from uxa.engine import Engine, Settings
from uxa.model import Consent, Event, RawSession
from uxa.site_setup_sitemap import save_paths

ROOT = Path(__file__).resolve().parent.parent
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"


def _make_site(tmp_path: Path, k_anon: int = 2) -> tuple[Engine, Path]:
    site_dir = tmp_path / "site"
    site_dir.mkdir(parents=True)
    shutil.copy(ROOT / "config/sites/miltenyi/taxonomy.yaml", site_dir / "taxonomy.yaml")
    shutil.copy(ROOT / "config/sites/miltenyi/personas.yaml", site_dir / "personas.yaml")
    eng = Engine(
        Settings(site="miltenyi", db_path=str(tmp_path / "uxa.sqlite"),
                 taxonomy_path=str(site_dir / "taxonomy.yaml"), secret=SECRET, k_anon=k_anon),
        clock=lambda: NOW,
    )
    return eng, site_dir


def test_ga4_and_file_raw_unmapped_event_discovery(tmp_path):
    eng, _ = _make_site(tmp_path, k_anon=2)
    client = TestClient(create_app(eng))

    ga4_rows = [
        {"user_pseudo_id": "u1", "session_id": "s1", "ts": (NOW - timedelta(days=1)).isoformat(),
         "event_name": "page_view", "page_location": "https://example.com/DE-en/support/ordering/purchase-order-upload",
         "page_title": "Purchase Order Upload", "analytics_storage": "yes"},
        {"user_pseudo_id": "u1", "session_id": "s1", "ts": (NOW - timedelta(days=1, minutes=-1)).isoformat(),
         "event_name": "form_upload", "page_location": "https://example.com/DE-en/support/ordering/purchase-order-upload",
         "analytics_storage": "yes"},
        {"user_pseudo_id": "u1", "session_id": "s1", "ts": (NOW - timedelta(days=1, minutes=-2)).isoformat(),
         "event_name": "bad event", "page_location": "https://example.com/DE-en/support/ordering/purchase-order-upload",
         "analytics_storage": "yes"},
        {"user_pseudo_id": "u2", "session_id": "s2", "ts": (NOW - timedelta(days=1)).isoformat(),
         "event_name": "purchase", "page_location": "https://example.com/DE-en/checkout/confirmation",
         "analytics_storage": "yes"},
    ]
    ga4_file = tmp_path / "ga4.jsonl"
    ga4_file.write_text("\n".join(json.dumps(r) for r in ga4_rows))
    eng.upload("ga4", ga4_file, "ga4.jsonl")

    unmapped_bq: dict[str, int] = {}
    list(GA4BigQueryConnector.rows_to_sessions(
        [{"user_pseudo_id": "u9", "session_id": "s9", "ts": NOW, "event_name": "bq_custom_upload",
          "page_location": "/upload", "analytics_storage": "yes"}],
        unmapped_events=unmapped_bq,
    ))
    assert unmapped_bq == {"bq_custom_upload": 1}

    file_rows = [
        {"session_id": "fs1", "visitor_id": "fv1", "ts": (NOW - timedelta(hours=5)).isoformat(),
         "type": "pageview", "url": "/products", "consent_analytics": "true"},
        {"session_id": "fs1", "visitor_id": "fv1", "ts": (NOW - timedelta(hours=4)).isoformat(),
         "type": "custom_upload", "url": "/products", "consent_analytics": "true"},
    ]
    ev_file = tmp_path / "events.jsonl"
    ev_file.write_text("\n".join(json.dumps(r) for r in file_rows))
    eng.upload("file_import", ev_file, "events.jsonl")

    res = client.get("/api/settings/catalog")
    assert res.status_code == 200, res.text
    events = {e["name"]: e for e in res.json()["events"]}
    assert "form_upload" in events
    assert events["form_upload"]["kind"] == "raw" and events["form_upload"]["source"] == "ga4"
    assert events["form_upload"]["configured"] is False
    assert "custom_upload" in events and events["custom_upload"]["kind"] == "raw"
    assert "bad event" not in events

    stored_cat = json.dumps(eng.store.get_kv("discovery_catalog"))
    assert "u1" not in stored_cat and "fv1" not in stored_cat


def test_page_title_extraction_and_sitemap_merging(tmp_path):
    eng, site_dir = _make_site(tmp_path, k_anon=2)
    save_paths(site_dir, ["/products/alpha", "/support/ordering/purchase-order-upload"], "sitemap.xml")

    sessions = [
        RawSession("ga4", f"s{i}", f"v{i}", NOW - timedelta(days=1),
                   [Event(NOW - timedelta(days=1), "pageview", "/DE-en/support/ordering/purchase-order-upload",
                          {"title": "Purchase Order Upload | Miltenyi"})],
                   Consent(analytics=True))
        for i in (1, 2)
    ]
    eng.ingest(sessions)
    client = TestClient(create_app(eng))
    res = client.get("/api/settings/catalog")
    assert res.status_code == 200, res.text
    body = res.json()
    pages = {p["path"]: p for p in body["pages"]}

    po = pages["/support/ordering/purchase-order-upload"]
    assert po["title"] == "Purchase Order Upload | Miltenyi"
    assert po["topic"] == "e-procurement and purchase orders"
    assert po["stage"] == "decision"
    assert po["visitors"] == 2
    assert po["mapped"] is True

    alpha = pages["/products/alpha"]
    assert alpha["source"] == "sitemap"
    assert alpha["visitors"] is None
    assert body["topics"] and body["goals"] and body["stages"]


def test_k_anonymity_suppresses_low_visitor_dynamic_urls(tmp_path):
    eng, site_dir = _make_site(tmp_path, k_anon=5)
    save_paths(site_dir, ["/products/alpha"], "sitemap.xml")

    sessions = [
        RawSession("ga4", "s_priv", "v_priv", NOW - timedelta(days=1),
                   [Event(NOW - timedelta(days=1), "pageview", "/secret-user-slug-999")],
                   Consent(analytics=True)),
        *[RawSession("ga4", f"s_pub_{i}", f"v_pub_{i}", NOW - timedelta(days=1),
                     [Event(NOW - timedelta(days=1), "pageview", "/public-landing")],
                     Consent(analytics=True)) for i in range(5)],
        *[RawSession("ga4", f"s_sm_{i}", f"v_sm_{i}", NOW - timedelta(days=1),
                     [Event(NOW - timedelta(days=1), "pageview", "/products/alpha")],
                     Consent(analytics=True)) for i in range(2)],
    ]
    eng.ingest(sessions)
    client = TestClient(create_app(eng))
    pages = {p["path"]: p for p in client.get("/api/settings/catalog").json()["pages"]}

    assert "/secret-user-slug-999" not in pages
    assert pages["/public-landing"]["visitors"] == 5
    assert pages["/products/alpha"]["visitors"] is None


def test_lazy_backfill_and_reset_on_store_clear(tmp_path):
    eng, _ = _make_site(tmp_path, k_anon=2)
    eng.ingest([
        RawSession("ga4", f"s{i}", f"v{i}", NOW - timedelta(days=1),
                   [Event(NOW - timedelta(days=1), "pageview", "/backfill-page", {"title": "Backfill Title"})],
                   Consent(analytics=True))
        for i in (1, 2)
    ])
    eng.store.set_kv("discovery_catalog", None)
    assert eng.store.get_kv("discovery_catalog") is None

    cat = eng.catalog_settings()
    pages = {p["path"]: p for p in cat["pages"]}
    assert pages["/backfill-page"]["title"] == "Backfill Title"
    assert pages["/backfill-page"]["visitors"] == 2
    assert eng.store.get_kv("discovery_catalog") is not None

    eng.store.clear()
    assert eng.store.get_kv("discovery_catalog") is None


def test_catalog_endpoint_rbac_enforced(monkeypatch, tmp_path):
    monkeypatch.setenv("UXA_ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("UXA_ADMIN_PASSWORD", "admin-password-1")
    eng, _ = _make_site(tmp_path, k_anon=2)
    app = create_app(eng)

    def login(email, pw):
        c = TestClient(app)
        assert c.post("/api/auth/login", json={"email": email, "password": pw}).status_code == 200
        return c

    admin = login("admin@example.com", "admin-password-1")
    assert admin.post("/api/users", json={
        "email": "viewer@example.com", "name": "V", "role": "viewer", "password": "viewer-pass-123",
    }).status_code == 200
    assert admin.post("/api/users", json={
        "email": "editor@example.com", "name": "E", "role": "editor", "password": "editor-pass-123",
    }).status_code == 200

    anon = TestClient(app)
    viewer = login("viewer@example.com", "viewer-pass-123")
    editor = login("editor@example.com", "editor-pass-123")

    assert anon.get("/api/settings/catalog").status_code == 401
    assert viewer.get("/api/settings/catalog").status_code == 403
    ed_res = editor.get("/api/settings/catalog")
    assert ed_res.status_code == 200
    assert {"events", "pages", "topics", "goals", "stages", "k"} <= set(ed_res.json())
    assert admin.get("/api/settings/catalog").status_code == 200
