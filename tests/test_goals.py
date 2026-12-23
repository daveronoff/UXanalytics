"""Goals: one list of named finish lines, read from the new format, the older one and settings saved before it."""
from __future__ import annotations

import copy
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from uxa import goals, site_settings
from uxa.analysis.profiles import detect_tasks
from uxa.api import create_app
from uxa.engine import Engine, Settings
from uxa.model import Event, Session
from uxa.taxonomy import Taxonomy

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"
OLD = {
    "key_conversions": ["purchase", "generate_lead"],
    "goal_pages": [{"pattern": "^/checkout/done", "label": "Order placed"}, {"pattern": "thank-you", "label": "Form sent"}],
    "tasks": [
        {"id": "order", "label": "Order", "start": ["^/cart"], "success_goals": ["Order placed"], "success_events": ["conversion:purchase"]},
        {"id": "quote", "label": "Ask for a quote", "start": ["^/quote"], "success_pages": ["thank-you"], "success_events": ["conversion:generate_lead"]},
        {"id": "docs", "label": "Get documents", "start": ["^/docs"], "success_events": ["download"]}],
}
NEW = {
    "goals": [
        {"label": "Order placed", "key": True, "pages": ["^/checkout/done"], "events": ["conversion:purchase"]},
        {"label": "Form sent", "key": True, "pages": ["thank-you"]},
        {"label": "Lead sent", "key": True, "events": ["conversion:generate_lead"]},
        {"label": "Document downloaded", "key": False, "events": ["download"]}],
    "tasks": [
        {"id": "order", "label": "Order", "start": ["^/cart"], "success_goals": ["Order placed"]},
        {"id": "quote", "label": "Ask for a quote", "start": ["^/quote"], "success_goals": ["Form sent", "Lead sent"]},
        {"id": "docs", "label": "Get documents", "start": ["^/docs"], "success_goals": ["Document downloaded"]}],
}


def ev(t, url="", **props):
    return Event(ts=NOW, type=t, url=url, props=props)


def visit(*events):
    return Session(session_id="s", visitor_id="v", source="ga4", started_at=NOW, events=list(events), channel="direct",
                   referrer_domain=None, campaign=None, device="desktop", country=None, language=None)


def done(tax, *events):
    return {a.task_id: a.success for a in detect_tasks(visit(*events), tax)}


def by_label(gs):
    return {g["label"]: g for g in gs}


VISITS = [
    (ev("pageview", "/cart"), ev("pageview", "/checkout/done")),
    (ev("pageview", "/cart"), ev("conversion", goal="purchase")),
    (ev("pageview", "/quote"), ev("pageview", "/quote/thank-you")),
    (ev("pageview", "/quote"), ev("conversion", goal="generate_lead")),
    (ev("pageview", "/docs"), ev("download", file="x.pdf")),
    (ev("pageview", "/docs"), ev("conversion", goal="sign_up")),
]


def test_old_and_new_format_measure_the_same():
    old, new = Taxonomy(copy.deepcopy(OLD)), Taxonomy(copy.deepcopy(NEW))
    for v in VISITS:
        assert done(old, *v) == done(new, *v)
        assert [bool(old.goal(e)) for e in v] == [bool(new.goal(e)) for e in v]      # the key conversion rate
    assert old.key_conversions == new.key_conversions == {"purchase", "generate_lead"}


def test_a_goal_that_is_no_key_conversion_finishes_a_job_but_does_not_convert():
    tax = Taxonomy(copy.deepcopy(NEW))
    assert done(tax, *VISITS[4]) == {"docs": True}
    assert tax.goal(ev("download", file="x.pdf")) is None
    on = copy.deepcopy(NEW)
    on["goals"][3]["key"] = True
    assert Taxonomy(on).goal(ev("download", file="x.pdf")) == "Document downloaded"


def test_page_and_event_of_one_outcome_are_one_goal():
    tax = Taxonomy(copy.deepcopy(NEW))
    assert tax.goal(ev("pageview", "/checkout/done")) == tax.goal(ev("conversion", goal="purchase")) == "Order placed"


def test_settings_saved_in_the_old_format_keep_what_counts():
    # a team that renamed a page goal, dropped one and chose its own events before the new format
    ov = {"key_conversions": ["purchase", "sign_up"], "goal_pages": [{"id": "order_placed", "pattern": "^/checkout/done", "label": "Order done"}]}
    data = site_settings.merge(NEW, ov)
    got = by_label(data["goals"])
    assert {k for k, g in got.items() if g["key"]} == {"Order done", "sign_up"}
    assert got["Order done"]["events"] == ["conversion:purchase"] and got["Order done"]["pages"] == ["^/checkout/done"]
    assert not got["Document downloaded"]["key"]
    tax = site_settings.build(NEW, ov)
    assert tax.goal(ev("conversion", goal="generate_lead")) is None and tax.goal(ev("pageview", "/quote/thank-you")) is None
    # the jobs still succeed the way the site file says, although two of its goals are gone or renamed
    assert [done(tax, *v) for v in VISITS] == [done(Taxonomy(copy.deepcopy(NEW)), *v) for v in VISITS]


def test_sites_that_never_named_conversions_still_count_all_of_them():
    base = {"goal_pages": [{"pattern": "thank-you", "label": "Form sent"}]}
    for tax in (Taxonomy(dict(base)), site_settings.build(base, {})):
        assert tax.key_conversions is None and tax.goal(ev("conversion", goal="anything")) == "anything"
    assert site_settings.build(base, {"goals": []}).goal(ev("conversion", goal="anything")) is None


def test_jobs_follow_a_renamed_goal_and_keep_a_removed_ones_rules():
    before = Taxonomy(copy.deepcopy(NEW)).raw["goals"]
    after = [{**g, "label": "Order received"} if g["label"] == "Order placed" else g for g in before if g["label"] != "Document downloaded"]
    order, quote, docs = goals.follow_goals(before, after, NEW["tasks"])
    assert order["success_goals"] == ["Order received"] and quote == NEW["tasks"][1]
    assert docs["success_goals"] == [] and docs["success_events"] == ["download"]
    assert goals.follow_goals(before, before, NEW["tasks"]) is None


@pytest.mark.parametrize("bad, says", [
    ([{"label": "", "events": ["download"]}], "name"),
    ([{"label": "A"}], "at least one page or event"),
    ([{"label": "A", "pages": ["(["]}], "not a valid pattern"),
    ([{"label": "A", "events": ["has space"]}], "event names"),
    ([{"label": "A", "events": ["download"]}, {"label": "a", "events": ["search"]}], "own name"),
])
def test_invalid_goals_are_refused(bad, says):
    with pytest.raises(site_settings.SettingsError, match=says):
        site_settings.clean({"goals": bad})


def test_goals_api_saves_renames_and_resets():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    c = TestClient(create_app(eng))
    # settings from before the new format
    assert c.put("/api/settings/goals", json={"key_conversions": ["purchase"], "goal_pages": [
        {"pattern": "^/(shop/)?checkout/confirmation", "label": "Online order placed"}]}).status_code == 200
    legacy = eng.site_overrides()
    body = c.get("/api/settings/goals").json()
    got = by_label(body["goals"])
    assert [k for k, g in got.items() if g["key"]] == ["Online order placed"]
    assert got["Online order placed"]["used_by"] == ["Order products in the webshop"]

    send = [{**g, "label": "Order received"} if g["label"] == "Online order placed" else g for g in body["goals"]]
    r = c.put("/api/settings/goals", json={"goals": [*send, {"label": "Demo booked", "key": True, "events": ["book_demo"]}]})
    assert r.status_code == 200, r.text
    ov = eng.site_overrides()
    assert "goals" in ov and "key_conversions" not in ov and "goal_pages" not in ov
    assert eng.store.get_kv("site_settings_before_goals") == legacy       # the way back
    assert eng.taxonomy.task("order_online").success_goals == ["Order received"]
    assert by_label(r.json()["goals"])["Demo booked"]["events"] == ["conversion:book_demo"]
    assert "book_demo" in eng.taxonomy.conversion_names                   # imports read it from now on

    r = c.put("/api/settings/goals", json={"goals": None})
    assert not r.json()["customised"] and eng.taxonomy.task("order_online").success_goals == ["Online order placed"]
    assert len(r.json()["goals"]) == 12
