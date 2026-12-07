"""Connector file uploads: parsing each tool's export and joining to GA4 visits (no web server needed)."""
import json
from datetime import datetime, timedelta, timezone

import pytest

from uxa.connectors import uploads as up
from uxa.engine import Engine, Settings

NOW = datetime.now(timezone.utc).replace(microsecond=0) - timedelta(days=2)
CID = "1234567890.1700000000"


def ga4_raw(cid=CID, start=NOW, consent="Yes"):
    def row(i, name, **params):
        ps = [{"key": "ga_session_id", "value": {"int_value": 42}}]
        ps += [{"key": k, "value": {"int_value": v} if isinstance(v, int) else {"string_value": v}} for k, v in params.items()]
        return {"event_timestamp": int((start + timedelta(seconds=20 * i)).timestamp() * 1e6), "event_name": name,
                "user_pseudo_id": cid, "event_params": ps, "privacy_info": {"analytics_storage": consent},
                "device": {"category": "desktop", "language": "en-us"}, "geo": {"country": "Germany"},
                "traffic_source": {"source": "google", "medium": "organic", "name": "(organic)"}}
    host = "https://www.miltenyibiotec.com/DE-en"
    return [row(0, "page_view", page_location=f"{host}/products/cell-separation-reagents.html", page_title="Reagents"),
            row(1, "page_view", page_location=f"{host}/support/protocols.html", page_title="Protocols"),
            row(2, "form_start", page_location=f"{host}/support/protocols.html")]


@pytest.fixture
def eng(tmp_path, monkeypatch):
    monkeypatch.setenv("UXA_DAILY_SYNC", "0")
    return Engine(Settings(db_path=str(tmp_path / "t.sqlite")))


def write(tmp_path, name, rows):
    p = tmp_path / name
    p.write_text("\n".join(json.dumps(r) for r in rows) if name.endswith("l") else rows if isinstance(rows, str) else json.dumps(rows))
    return p


def test_ga4_raw_export_rows_become_visits(tmp_path):
    sessions = up.ga4_sessions(write(tmp_path, "e.jsonl", ga4_raw()))
    assert len(sessions) == 1 and sessions[0].raw_visitor_id == CID
    assert [e.type for e in sessions[0].events] == ["pageview", "pageview", "form_start"]
    assert sessions[0].events[0].props["title"] == "Reagents" and sessions[0].consent.analytics


def test_ga4_flattened_csv_with_bigquery_timestamps(tmp_path):
    csv_text = ("user_pseudo_id,session_id,ts,event_name,page_location,analytics_storage\n"
                f"{CID},7,{NOW:%Y-%m-%d %H:%M:%S} UTC,page_view,https://x.com/a.html,Yes\n")
    s = up.ga4_sessions(write(tmp_path, "e.csv", csv_text))
    assert s[0].started_at == NOW


def test_wrong_file_gives_readable_error(tmp_path):
    with pytest.raises(up.UploadError, match="No GA4 events"):
        up.ga4_sessions(write(tmp_path, "e.csv", "name,role\nLena,postdoc\n"))


def test_ga4_report_csv_demographics(tmp_path):
    text = "# ---\n# Demographic details: Age\n# ---\n\nAge,Active users,New users\n25-34,\"1,204\",3\n35-44,800,2\nunknown,999,1\n"
    t = up.demographics_table(write(tmp_path, "age.csv", text))
    assert t["site"] == {"age": {"25-34": 1204, "35-44": 800}}
    merged = up.merge_demographics({"site": {"gender": {"female": 5}}, "pages": {}}, t)
    assert set(merged["site"]) == {"gender", "age"}


def test_client_id_from_ga_cookie_and_custom_variables():
    assert up.client_id_of({"ga_client_id": f"GA1.1.{CID}"}) == CID
    assert up.client_id_of({"customVariables": [{"key": "ga_client_id", "value": CID}]}) == CID


def test_full_flow_joins_mouseflow_and_survey_to_ga4(eng, tmp_path):
    with pytest.raises(up.UploadError, match="GA4 export first"):
        eng.upload("survey", write(tmp_path, "s.csv", f"ga_client_id,submitted_at,role\n{CID},{NOW.isoformat()},Postdoc\n"), "s.csv")
    r = eng.upload("ga4", write(tmp_path, "e.jsonl", ga4_raw() + ga4_raw(cid="1.2", consent="No")), "e.jsonl")
    assert r["replaced_demo"] and r["summary"]["stored"] == 1 and r["summary"]["dropped_no_consent"] == 1
    assert eng.data_mode == "uploaded"

    rec = {"id": "r1", "created": NOW.isoformat(), "customVariables": {"ga_client_id": f"GA1.1.{CID}"},
           "pageViews": [{"url": "https://www.miltenyibiotec.com/DE-en/support/protocols.html",
                          "startTime": (NOW + timedelta(seconds=20)).isoformat(), "tags": ["click-rage", "form-abandon"]}]}
    r = eng.upload("mouseflow", write(tmp_path, "m.json", {"recordings": [rec]}), "m.json")
    assert r["summary"]["joined_to_ga4_visits"] == 1 and r["summary"]["own_visits"] == 0
    s = eng.store.all()[0]
    mf = [e.type for e in s.events if e.props.get("source") == "mouseflow"]
    assert sorted(mf) == ["form_abandon", "rage_click"]
    assert not any(e.type == "form_abandon" and e.props.get("derived") for e in s.events)   # measured beats derived

    csv_text = (f"ga_client_id,submitted_at,role,task_success,consent_research\n{CID},{NOW.isoformat()},Postdoc,partly,yes\n"
                f"9.9,{NOW.isoformat()},PI,yes,yes\n{CID},{NOW.isoformat()},PI,no,no\n")
    r = eng.upload("survey", write(tmp_path, "s.csv", csv_text), "s.csv")
    assert r["summary"] == {"matched": 1, "unmatched": 1, "without_client_id": 0, "dropped_no_consent": 1}
    assert eng.store.all()[0].declared == {"role": "Postdoc", "task_success": "partly"}

    cs = {c["id"]: c for c in eng.connectors()}
    assert cs["mouseflow"]["status"] == "connected" and cs["mouseflow"]["mode"] == "uploaded file"
    assert "no_export" in cs["ip_company"] and "export" not in cs["ip_company"]
    with pytest.raises(ValueError):
        eng.set_source("mouseflow", True)
    assert eng.run_sync("test")["ok"] and eng.store.count() == 1          # nightly sync keeps uploads


def test_company_lookup_has_no_upload(eng, tmp_path):
    with pytest.raises(up.UploadError, match="IP address"):
        eng.upload("ip_company", write(tmp_path, "x.csv", "a\n1\n"), "x.csv")


def test_mouseflow_api_tag_names_map_to_friction(tmp_path):
    # Shape and tag names as Mouseflow's EU API returns them (recordings.json from the export script)
    rec = {"id": "r2", "created": NOW.isoformat(), "visitorId": "v2", "device": "Desktop", "pages": 1,
           "tags": ["dead-click", "mouse-out"],
           "pageViews": [{"uri": "https://www.miltenyibiotec.com/US-en/products.html",
                          "startTime": (NOW + timedelta(seconds=5)).isoformat(),
                          "tags": ["dead-click", "click-rage", "productDetailView"]}]}
    recs = up.mouseflow_recordings(write(tmp_path, "recordings.json", [rec]))
    s = up.mouseflow_session(recs[0])
    assert sorted(e.type for e in s.events if e.props.get("source") == "mouseflow") == ["dead_click", "rage_click"]


def test_ga4_slim_gzip_csv_with_session_fields_on_first_row_only(tmp_path):
    """The slim BigQuery export: gzipped CSV, URL paths, session fields only on the first event."""
    import csv
    import gzip
    cols = ["user_pseudo_id", "session_id", "ts", "event_name", "page_location", "page_title",
            "engagement_time_msec", "page_referrer", "utm_source", "utm_medium", "device", "country",
            "analytics_storage"]
    rows = [
        ["111.222", "17", "2026-11-03T10:00:01.000Z", "scroll", "/products/a", "", "", "", "", "", "", "", ""],
        ["111.222", "17", "2026-11-03T10:00:00.000Z", "page_view", "/products/a", "A", "", "chatgpt.com",
         "chatgpt.com", "referral", "mobile", "Germany", "Yes"],
        ["111.222", "17", "2026-11-03T10:00:40.000Z", "user_engagement", "/products/a", "", "4000", "", "", "", "", "", ""],
    ]
    p = tmp_path / "ga4-export.csv.gz"
    with gzip.open(p, "wt", newline="") as f:
        w = csv.writer(f)
        w.writerow(cols)
        w.writerows(rows)
    [s] = up.ga4_sessions(p)
    assert [e.type for e in s.events] == ["pageview", "scroll", "engagement"]
    assert s.consent.analytics and s.device == "mobile" and s.country == "Germany"
    assert s.referrer == "chatgpt.com" and s.utm == {"utm_source": "chatgpt.com", "utm_medium": "referral"}


def test_gzip_without_inner_suffix_is_sniffed(tmp_path):
    import gzip
    p = tmp_path / "export.gz"
    with gzip.open(p, "wt") as f:
        f.write('{"a": 1}\n{"a": 2}\n')
    assert [r["a"] for r in up.read_records(p)] == [1, 2]


def test_broken_gzip_is_a_readable_error(tmp_path):
    p = tmp_path / "x.csv.gz"
    p.write_bytes(b"not gzip")
    with pytest.raises(up.UploadError):
        list(up.read_records(p))


def test_unlinked_mouseflow_overlays_pains_without_inflating_ga4_visitors(eng, tmp_path):
    rows = []
    for i in range(6):
        rows.extend(ga4_raw(cid=f"1000.{i}", start=NOW - timedelta(minutes=i)))
    eng.upload("ga4", write(tmp_path, "ga4.jsonl", rows), "ga4.jsonl")
    recs = [
        {"id": f"mf-{i}", "created": (NOW - timedelta(minutes=i)).isoformat(), "visitorId": f"mfv-{i}",
         "device": "Desktop",
         "pageViews": [{"uri": "https://www.miltenyibiotec.com/DE-en/support/protocols.html",
                        "startTime": (NOW - timedelta(minutes=i)).isoformat(),
                        "tags": ["click-rage"]}]}
        for i in range(6)
    ]
    res = eng.upload("mouseflow", write(tmp_path, "mf.json", recs), "mf.json")
    assert res["summary"]["joined_to_ga4_visits"] == 0 and res["summary"]["own_visits"] == 6
    a = eng.analyze()
    assert a["metrics"]["visitors"] == 6
    assert a["metrics"]["engaged_visitors"] == 6 and a["metrics"]["bounced_visitors"] == 0
    assert a["available"]["unlinked_mouseflow_mode"] == "overlay"
    assert a["available"]["unlinked_mouseflow_sessions"] == 6
    rage = next(p for p in a["pains"] if p["signal"] == "rage_click")
    assert rage["overlay_only"] is True and rage["impact"] is None
    pg = next(r for r in eng.pages()["pages"] if r["path"] == "/support/protocols.html")
    assert pg["visitors"] == 6 and pg["click_signal"] == "rage_click" and pg["click_friction_rate"] == 1.0


def test_cross_url_form_submit_does_not_emit_form_abandon():
    from uxa.enrichment.derived import derive_signals
    from uxa.model import Event, Session
    t = NOW
    s = Session("s", "v", "ga4", t, [
        Event(t, "pageview", "/contact"),
        Event(t + timedelta(seconds=5), "form_start", "/contact"),
        Event(t + timedelta(seconds=20), "pageview", "/contact/thank-you"),
        Event(t + timedelta(seconds=21), "form_submit", "/contact/thank-you"),
    ], "direct", None, None, "desktop", "DE", "en")
    assert not any(e.type == "form_abandon" for e in derive_signals(s).events)


def test_ga4_custom_events_raw_and_slim_export(tmp_path):
    """Miltenyi GA4 BigQuery events: download action/label, copy_sku, copy_product_identifier,
    filter, product_finder (step & match), and teaser (click_cta kept, click_box dropped)."""
    def raw_row(sec, name, **params):
        ps = [{"key": "ga_session_id", "value": {"int_value": 99}},
              {"key": "page_location", "value": {"string_value": "https://www.miltenyibiotec.com/US-en/products/ls-columns.html"}}]
        ps += [{"key": k, "value": {"int_value": v} if isinstance(v, int) else {"string_value": v}} for k, v in params.items()]
        return {"event_timestamp": int((NOW + timedelta(seconds=sec)).timestamp() * 1e6), "event_name": name,
                "user_pseudo_id": CID, "event_params": ps, "privacy_info": {"analytics_storage": "Yes"},
                "device": {"category": "desktop", "language": "en-us"}, "geo": {"country": "United States"},
                "traffic_source": {"source": "google", "medium": "organic", "name": "(organic)"}}

    rows = [
        raw_row(0, "page_view", page_title="LS Columns"),
        raw_row(5, "download", action="COA", label="COA_130-042-401"),
        raw_row(10, "copy_sku", label="130-042-401"),
        raw_row(15, "copy_product_identifier", label="LS Columns"),
        raw_row(20, "filter", action="add_filter", filter_group="Species", label="human"),
        raw_row(25, "product_finder", action="answer_tile", product_finder_step="Species", label="Human"),
        raw_row(30, "product_finder", label="Human, Tumor"),
        raw_row(35, "teaser", action="click_box", variant="teaser_box_media", label="Certificates"),
        raw_row(40, "teaser", action="click_cta", variant="slash_header", label="Request a quote", title="CliniMACS Prodigy"),
    ]
    [s] = up.ga4_sessions(write(tmp_path, "custom.jsonl", rows))
    assert [e.type for e in s.events] == [
        "pageview", "download", "copy", "copy", "filter", "product_finder", "product_finder", "teaser_cta"
    ]
    assert s.events[1].props == {"file": "COA_130-042-401", "action": "COA"}
    assert s.events[2].props == {"kind": "sku", "label": "130-042-401"}
    assert s.events[3].props == {"kind": "product_identifier", "label": "LS Columns"}
    assert s.events[4].props == {"action": "add_filter", "group": "Species", "label": "human"}
    assert s.events[5].props == {"kind": "step", "action": "answer_tile", "step": "Species", "label": "Human"}
    assert s.events[6].props == {"kind": "match", "label": "Human, Tumor"}
    assert s.events[7].props == {"action": "click_cta", "variant": "slash_header",
                                 "label": "Request a quote", "title": "CliniMACS Prodigy"}


def test_filter_derived_friction_and_event_role_signals():
    from uxa.analysis.profiles import build_profiles
    from uxa.enrichment.derived import derive_signals
    from uxa.model import Event, Session
    from uxa.taxonomy import Taxonomy

    tax = Taxonomy.load("config/sites/miltenyi/taxonomy.yaml")
    t = NOW
    # 1. Filter struggle (repeated remove_filter) + filter_exit (visit ends after filters)
    s_fric = derive_signals(Session("s1", "v1", "ga4", t, [
        Event(t, "pageview", "/US-en/search/MDSC"),
        Event(t + timedelta(seconds=5), "filter", "/US-en/search/MDSC", {"action": "open_filter_group", "group": "Species"}),
        Event(t + timedelta(seconds=8), "filter", "/US-en/search/MDSC", {"action": "add_filter", "group": "Species", "label": "human"}),
        Event(t + timedelta(seconds=12), "filter", "/US-en/search/MDSC", {"action": "remove_filter", "group": "Species", "label": "human"}),
        Event(t + timedelta(seconds=16), "filter", "/US-en/search/MDSC", {"action": "remove_filter", "group": "Cell type", "label": "T cells"}),
    ], "organic", None, None, "desktop", "US", "en"))
    derived_types = {e.type for e in s_fric.events if e.props.get("derived")}
    assert {"filter_struggle", "filter_exit"} <= derived_types

    # 2. Successful reagent find via copy_sku + COA download -> no filter_exit, task succeeds, QA role & intent boosted
    s_ok = derive_signals(Session("s2", "v2", "ga4", t, [
        Event(t, "pageview", "/US-en/search"),
        Event(t + timedelta(seconds=5), "filter", "/US-en/search", {"action": "open_filter_group", "group": "Species"}),
        Event(t + timedelta(seconds=8), "filter", "/US-en/search", {"action": "add_filter", "group": "Species", "label": "human"}),
        Event(t + timedelta(seconds=15), "copy", "/US-en/search", {"kind": "sku", "label": "130-042-401"}),
        Event(t + timedelta(seconds=20), "download", "/US-en/search", {"action": "COA", "file": "COA_130-042-401"}),
    ], "organic", None, None, "desktop", "US", "en"))
    assert not any(e.type in ("filter_struggle", "filter_exit") for e in s_ok.events)
    profs = build_profiles([s_ok], tax)
    p = profs["v2"]
    assert p.role_scores.get("qa_regulatory", 0) > 0
    assert "get certificates and SDS for compliance documentation" in p.needs
    assert p.intent > 30
    find_task = next(a for a in p.tasks if a.task_id == "find_reagent")
    assert find_task.success is True


def test_resources_calibrated_taxonomy_urls_and_event_signals():
    from uxa.analysis.profiles import build_profiles
    from uxa.enrichment.derived import derive_signals
    from uxa.model import Event, Session
    from uxa.taxonomy import Taxonomy

    tax = Taxonomy.load("config/sites/miltenyi/taxonomy.yaml")

    # Case-insensitive locale prefixes and verified GA4 URL shapes
    assert tax.page("/de-en/products/dead-cell-removal-kit.html").topic == "cell separation reagent product page"
    assert tax.page("/sg-en/products/viobility-fixable-dyes.html").topic == "flow cytometry reagent product page"
    assert tax.page("/US-en/products/human-il-2-is.html").topic == "cell culture and cytokine product page"
    assert tax.page("/US-en/products/texmacs-gmp-medium.html").topic == "GMP and clinical product page"
    assert tax.page("/US-en/products/macs-cell-separation.html").topic == "cell separation"
    assert tax.page("/US-en/shop/cc/login").topic == "login and registration"
    assert tax.page("/DE-en/impressum.html").topic == "quality, legal, and regulatory"
    assert tax.page("/US-en/130-042-401").topic == "catalog number redirect"
    assert tax.page("/US-en/about-us/locations/distribution.html").topic == "distributor network"
    assert tax.page("/US-en/not-found").topic == "page not found"

    t = NOW
    # /not-found URL emits derived not_found friction even without "404" in title
    s_404 = derive_signals(Session("s404", "v404", "ga4", t, [
        Event(t, "pageview", "/US-en/not-found", {"title": "Miltenyi Biotec"}),
    ], "organic", None, None, "desktop", "US", "en"))
    assert any(e.type == "not_found" and e.props.get("derived") for e in s_404.events)

    # Instrument user manual routes by product family (not blanket qa_regulatory)
    s_manual = Session("sm", "vm", "ga4", t, [
        Event(t, "pageview", "/US-en/resources/technical-documents/manuals.html"),
        Event(t + timedelta(seconds=5), "download", "/US-en/resources/technical-documents/manuals.html",
              {"action": "User manuals", "file": "MACSQuant_Instrument_usermanual"}),
    ], "direct", None, None, "desktop", "US", "en")
    ev_roles, _, _ = tax.event_signals(s_manual)
    assert ev_roles.get("core_facility", 0) > 0 and "qa_regulatory" not in ev_roles

    # CCN download -> qa_regulatory; Conjugate filter -> core_facility; Working time -> job_seeker
    s_ccn = Session("sc", "vc", "ga4", t, [
        Event(t, "download", "/US-en/resources/technical-documents/clinical-changes.html",
              {"action": "CCN", "file": "Change raw material chambers CliniMACS PTS, CC-24-0388"}),
    ], "direct", None, None, "desktop", "US", "en")
    assert tax.event_signals(s_ccn)[0].get("qa_regulatory", 0) >= 2.0

    s_filt = Session("sf", "vf", "ga4", t, [
        Event(t, "filter", "/US-en/search", {"action": "add_filter", "group": "Conjugate", "label": "APC"}),
        Event(t + timedelta(seconds=5), "filter", "/US-en/about-us/careers/open-positions.html",
              {"action": "add_filter", "group": "Working time", "label": "Full Time"}),
        Event(t + timedelta(seconds=10), "filter", "/US-en/search",
              {"action": "add_filter", "group": "Clinical application", "label": "Graft engineering"}),
    ], "organic", None, None, "desktop", "US", "en")
    f_roles = tax.event_signals(s_filt)[0]
    assert f_roles.get("core_facility", 0) > 0
    assert f_roles.get("job_seeker", 0) >= 2.0
    assert f_roles.get("cgt_manufacturing", 0) > 0 and f_roles.get("clinical_team", 0) > 0

    # Teaser CTA title + label matching
    s_teaser = Session("st", "vt", "ga4", t, [
        Event(t, "pageview", "/US-en/"),
        Event(t + timedelta(seconds=5), "teaser_cta", "/US-en/",
              {"action": "click_cta", "variant": "full_width_header",
               "label": "Schedule a demo", "title": "CliniMACS Prodigy® Instrument"}),
    ], "organic", None, None, "desktop", "US", "en")
    t_roles, _, t_intent = tax.event_signals(s_teaser)
    assert t_roles.get("cgt_manufacturing", 0) >= 2.0 and t_intent >= 15

    # role_needs includes needs from event_role_signals
    assert "order quickly" in tax.role_needs("procurement")
    assert build_profiles([s_teaser], tax)["vt"].role == "cgt_manufacturing"
