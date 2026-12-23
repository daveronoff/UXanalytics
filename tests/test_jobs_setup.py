"""Setup › Jobs: a job and how it is measured are read and saved together, and nothing gets lost on the way."""
from __future__ import annotations

import copy
import json
from datetime import datetime, timezone

import pytest
import yaml
from fastapi.testclient import TestClient

from uxa import site_settings, site_setup
from uxa.api import create_app
from uxa.engine import Engine, Settings
from uxa.jtbd import expand_jobs
from uxa.taxonomy import Taxonomy

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
URL = "/api/settings/jobs"


@pytest.fixture()
def env(monkeypatch):
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret="s" * 32), clock=lambda: NOW)
    monkeypatch.setattr(eng, "analyze", lambda *a, **k: {"jobs": [], "tasks": []})     # the setup is tested here, not the numbers
    return TestClient(create_app(eng)), eng


def setup_of(eng) -> dict:
    """Everything that decides what is measured, comparable before and after a save."""
    t = eng.taxonomy
    return json.loads(json.dumps({
        "tasks": {x.id: [x.label, [p.pattern for p in x.start], x.success_goals, x.success_events, [p.pattern for p in x.success_pages],
                         [[s.label, s.pattern.pattern] for s in x.steps], x.importance, x.job] for x in t.tasks},
        "jobs": {j.id: [j.label, j.situation, j.motivation, j.outcome, j.dimension, j.importance, sorted(j.roles), j.task_ids] for j in t.jobs},
        "roles": {k: sorted(v) for k, v in t.role_tasks.items()}, "situations": t.situations}))


def job(doc: dict, jid: str) -> dict:
    return next(j for j in doc["jobs"] if j["id"] == jid)


def put(c, doc: dict, **more) -> dict:
    r = c.put(URL, json={"jobs": doc["jobs"], **more})
    assert r.status_code == 200, r.text
    return r.json()


def test_saving_without_a_change_changes_nothing(env):
    c, eng = env
    before, doc = setup_of(eng), c.get(URL).json()
    assert all(len(j["ways"]) == 1 for j in doc["jobs"]) and not doc["unused_ways"] and not doc["customised"]
    put(c, doc)
    assert setup_of(eng) == before and eng.site_overrides() == {}


def test_every_job_can_be_edited_alone(env):
    """Rename, rate and re-measure each job in turn: only that job changes, and a reset brings all of it back."""
    c, eng = env
    start = setup_of(eng)
    for jid in start["jobs"]:
        doc = c.get(URL).json()
        j = job(doc, jid)
        j["importance"], j["outcome"] = 3, "check this job"
        j["ways"][0]["start"] = [*j["ways"][0]["start"], "^/extra"]
        j["ways"][0]["steps"] = [*j["ways"][0]["steps"], {"label": "Extra", "pattern": "^/extra"}]
        put(c, doc)
        want = copy.deepcopy(start)
        t, w = want["tasks"][jid], want["jobs"][jid]
        t[1], t[5], t[6] = [*t[1], "^/extra"], [*t[5], ["Extra", "^/extra"]], 3
        t[7] = {**t[7], "outcome": "check this job"}
        w[3], w[5] = "check this job", 3
        assert setup_of(eng) == want, jid
        put(c, {"jobs": None})
        assert setup_of(eng) == start and eng.site_overrides() == {}


def test_only_a_rating_leaves_the_measurement_to_the_site_file(env):
    c, eng = env
    doc = c.get(URL).json()
    job(doc, "order_online")["importance"] = 2
    put(c, doc)
    assert set(eng.site_overrides()) == {"jobs"} and [j["id"] for j in eng.site_overrides()["jobs"]] == ["order_online"]
    assert eng.taxonomy.task("order_online").importance == 2
    # and back to the value of the file, also after the measurement was saved
    doc = c.get(URL).json()
    job(doc, "find_job")["ways"][0]["start"].append("^/careers-new")
    put(c, doc)
    doc = c.get(URL).json()
    job(doc, "order_online")["importance"] = None
    put(c, doc)
    assert eng.taxonomy.task("order_online").importance is None and job(c.get(URL).json(), "order_online")["importance"] is None


def test_a_new_job_with_a_new_goal_then_removed(env):
    c, eng = env
    before, doc = setup_of(eng), c.get(URL).json()
    doc["jobs"].append({"label": "Compare instruments", "importance": 6, "roles": [], "motivation": "compare two instruments",
                        "ways": [{"start": ["^/compare"], "success_goals": ["Comparison saved"]}]})
    after = put(c, doc, new_goals=[{"label": "Comparison saved", "key": False, "events": ["conversion:save_compare"], "pages": []}])
    new = job(after, "compare_instruments")
    assert [w["id"] for w in new["ways"]] == ["compare_instruments"] and new["ways"][0]["label"] == "Compare instruments"
    assert [g["label"] for g in after["goals"]][-1] == "Comparison saved" and eng.taxonomy.key_conversions is not None
    assert "save_compare" not in eng.taxonomy.key_conversions
    assert eng.taxonomy.task("compare_instruments").success_goals == ["Comparison saved"]
    after["jobs"] = [j for j in after["jobs"] if j["id"] != "compare_instruments"]
    put(c, after)
    assert setup_of(eng) == before


def test_a_second_way_belongs_to_its_job(env):
    c, eng = env
    n, doc = len(eng.taxonomy.jobs), c.get(URL).json()
    job(doc, "order_online")["ways"].append({"label": "By phone", "start": ["^/call"], "success_goals": ["Lead sent"]})
    after = put(c, doc)
    assert len(after["jobs"]) == n and [w["id"] for w in job(after, "order_online")["ways"]] == ["order_online", "by_phone"]
    job(after, "order_online")["ways"].pop()
    after = put(c, after)
    assert len(after["jobs"]) == n and eng.taxonomy.task("by_phone") is None and not after["unused_ways"]


def test_a_way_no_job_uses_is_kept_and_shown(env):
    c, eng = env
    jobs = c.get("/api/settings/jtbd").json()["jobs"]
    one = next(j for j in jobs if j["id"] == "find_job")
    assert c.put("/api/settings/jtbd", json={"jobs": [{**one, "task_ids": []}]}).status_code == 200
    doc = c.get(URL).json()
    assert [w["id"] for w in doc["unused_ways"]] == ["find_job"] and job(doc, "find_job")["ways"] == []
    job(doc, "find_protocol" if any(j["id"] == "find_protocol" for j in doc["jobs"]) else doc["jobs"][0]["id"])["ways"][0]["start"].append("^/x")
    after = put(c, doc)
    assert [w["id"] for w in after["unused_ways"]] == ["find_job"]
    job(after, "find_job")["ways"] = after["unused_ways"]
    assert not put(c, after)["unused_ways"]


def test_two_new_jobs_with_one_name_and_an_unmeasured_job(env):
    c, _ = env
    doc = c.get(URL).json()
    blank = {"label": "Ask for help", "ways": [{"id": "", "label": "", "start": [], "success_goals": [], "steps": []}]}
    doc["jobs"] += [blank, blank]
    after = put(c, doc)
    assert job(after, "ask_for_help")["ways"] == [] and job(after, "ask_for_help_2")["label"] == "Ask for help"


@pytest.mark.parametrize("ways, says", [
    ([{"start": ["^/x"]}], "choose the goal"),
    ([{"success_goals": ["Lead sent"]}], "start page"),
    ([{"start": ["(["], "success_goals": ["Lead sent"]}], "not a valid pattern"),
])
def test_mistakes_are_explained_and_nothing_is_saved(env, ways, says):
    c, eng = env
    doc = c.get(URL).json()
    r = c.put(URL, json={"jobs": [*doc["jobs"], {"label": "Broken", "ways": ways}]})
    assert r.status_code == 400 and says in r.json()["detail"] and "Broken" in r.json()["detail"] and eng.site_overrides() == {}
    assert c.put(URL, json={"jobs": [{"label": ""}]}).status_code == 400 and c.put(URL, json={"jobs": "x"}).status_code == 400


def test_site_file_with_jobs_that_hold_their_measurement():
    data = yaml.safe_load(site_setup.TEMPLATE)
    tax = Taxonomy(site_settings.merge(expand_jobs(data), {}))
    assert [j.id for j in tax.jobs] == [t.id for t in tax.tasks] == [j["id"] for j in data["jobs"]]
    buy = tax.task("buy_online")
    assert buy.success_goals == ["Order placed"] and len(buy.steps) == 2 and buy.importance == 9 and buy.job["motivation"] == "pay quickly and safely"
    assert tax.role_tasks["parent"] == {"find_book_for_age", "buy_online"} and next(j for j in tax.jobs if j.id == "find_job").roles == ["job_seeker"]
    checked = site_setup.check(site_setup.TEMPLATE, [])
    assert checked["ok"] and not checked["warnings"] and "tasks" not in checked["data"] and checked["stats"]["tasks"] == 4
    data["jobs"][0].pop("goals")
    data["jobs"][1]["start"] = []
    text = " ".join(site_setup.check(yaml.safe_dump(data), [])["errors"])
    assert "jobs › find_book_for_age: add what finishes it (goals)" in text and "jobs › buy_online: add at least one start" in text
