"""Backend pieces of the Setup UX: deleting custom jobs, Tasks edits winning over older Jobs edits,
and testing an address against page rules that are not saved yet."""
from __future__ import annotations

from datetime import datetime, timezone

from fastapi.testclient import TestClient

from uxa.api import create_app
from uxa.engine import Engine, Settings

NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"


def _client():
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret=SECRET), clock=lambda: NOW)
    return eng, TestClient(create_app(eng))


def test_custom_job_is_deleted_when_left_out_of_the_saved_list():
    eng, c = _client()
    site_ids = {j["id"] for j in c.get("/api/settings/jtbd").json()["jobs"]}
    task_id = next(iter(site_ids))
    custom = {"id": "keep_lab_running", "label": "Keep the lab running", "motivation": "restock on time",
              "outcome": "no stalled experiments", "dimension": "emotional", "importance": 8, "task_ids": [task_id]}
    res = c.put("/api/settings/jtbd", json={"jobs": [custom]})
    assert res.status_code == 200, res.text
    jobs = {j["id"]: j for j in res.json()["jobs"]}
    assert jobs["keep_lab_running"]["source"] == "custom" and not jobs["keep_lab_running"]["in_file"]
    assert site_ids <= set(jobs)

    res = c.put("/api/settings/jtbd", json={"jobs": []})
    assert res.status_code == 200, res.text
    ids = {j["id"] for j in res.json()["jobs"]}
    assert "keep_lab_running" not in ids and site_ids <= ids


def test_saving_tasks_updates_older_jobs_edits_of_the_same_task():
    eng, c = _client()
    job = next(j for j in c.get("/api/settings/jtbd").json()["jobs"] if j["task_ids"] == [j["id"]])
    roles = job["roles"][:1] or []
    edited = {**job, "importance": 3, "roles": roles}
    assert c.put("/api/settings/jtbd", json={"jobs": [edited]}).status_code == 200

    tasks = c.get("/api/settings/tasks").json()["tasks"]
    for t in tasks:
        if t["id"] == job["id"]:
            t["importance"] = 9
            t["job"] = {**(t.get("job") or {}), "motivation": "do it faster", "dimension": "social"}
    assert c.put("/api/settings/tasks", json={"tasks": tasks}).status_code == 200, "tasks save"

    after = next(j for j in c.get("/api/settings/jtbd").json()["jobs"] if j["id"] == job["id"])
    assert after["importance"] == 9 and after["motivation"] == "do it faster" and after["dimension"] == "social"
    assert after["roles"] == roles      # the role choice made under Jobs stays
    assert eng.taxonomy.task(job["id"]).importance == 9


def test_draft_page_rules_can_be_tested_without_saving():
    eng, c = _client()
    before = c.get("/api/settings/pages").json()["rules"]
    draft = [{"pattern": "^/zz-draft/", "topic": "draft zone", "stage": "decision"}]
    res = c.post("/api/settings/pages/test", json={"url": "https://www.example.com/DE-en/zz-draft/page", "custom_pages": draft})
    assert res.status_code == 200, res.text
    out = res.json()
    assert out["path"] == "/zz-draft/page"
    assert out["rule"]["topic"] == "draft zone" and out["rule"]["source"] == "custom"
    assert c.get("/api/settings/pages").json()["rules"] == before      # nothing was saved
    assert eng.taxonomy.page("/zz-draft/page") is None or eng.taxonomy.page("/zz-draft/page").topic != "draft zone"

    bad = c.post("/api/settings/pages/test", json={"url": "/x", "custom_pages": [{"pattern": "(", "topic": "t", "stage": "decision"}]})
    assert bad.status_code == 400
    plain = c.post("/api/settings/pages/test", json={"url": "/zz-draft/page"})
    assert plain.status_code == 200 and (plain.json()["rule"] or {}).get("topic") != "draft zone"


def test_task_detail_names_pages_and_resolves_single_task_jobs():
    eng, c = _client()
    eng.load_demo(("ga4",), visitors=300)
    d = c.get("/api/tasks/order_online").json()
    assert d["pages"] and all(p.get("name") for p in d["pages"])
    assert all(e.get("name") for e in d["exits"])

    custom = {"id": "keep_stock", "label": "Keep stock", "motivation": "restock", "outcome": "no gaps", "task_ids": ["order_online"]}
    assert c.put("/api/settings/jtbd", json={"jobs": [custom]}).status_code == 200
    via_job = c.get("/api/tasks/keep_stock")
    assert via_job.status_code == 200 and via_job.json()["id"] == "order_online"

    two = {**custom, "id": "two_tasks", "task_ids": ["order_online", "procurement_order"]}
    assert c.put("/api/settings/jtbd", json={"jobs": [two]}).status_code == 200
    assert c.get("/api/tasks/two_tasks").status_code == 404     # a job with several tasks has no single task page


def test_pages_mark_goal_and_task_pages():
    eng, c = _client()
    eng.load_demo(("ga4",), visitors=300)
    rows = c.get("/api/pages").json()["pages"]
    assert rows and all("goal" in r and "tasks" in r for r in rows)
    tasks = {t.id: t for t in eng.taxonomy.tasks}
    marked = [r for r in rows if r["tasks"]]
    assert marked, "some page starts, steps or completes a task"
    for r in marked:
        for m in r["tasks"]:
            t = tasks[m["id"]]
            hit = {"start": t.start, "success": t.success_pages, "step": [s.pattern for s in t.steps]}[m["role"]]
            assert any(rx.search(r["path"]) for rx in hit)
    if eng.taxonomy.goal_pages:
        assert all(isinstance(r["goal"], (str, type(None))) for r in rows)


def test_saving_tasks_without_job_fields_keeps_the_rating_made_under_jobs():
    eng, c = _client()
    job = next(j for j in c.get("/api/settings/jtbd").json()["jobs"] if j["task_ids"] == [j["id"]])
    tasks = c.get("/api/settings/tasks").json()["tasks"]      # loaded before the job is changed, like an open page
    edited = {**job, "importance": 3, "motivation": "do it faster", "dimension": "social"}
    assert c.put("/api/settings/jtbd", json={"jobs": [edited]}).status_code == 200

    for t in tasks:
        del t["importance"], t["job"]
        if t["id"] == job["id"]:
            t["label"] = "A clearer name"
    assert c.put("/api/settings/tasks", json={"tasks": tasks}).status_code == 200

    after = {j["id"]: j for j in c.get("/api/settings/jtbd").json()["jobs"]}
    got = after[job["id"]]
    assert (got["importance"], got["motivation"], got["dimension"]) == (3, "do it faster", "social")
    assert got["label"] == "A clearer name"
    assert eng.taxonomy.task(job["id"]).importance == 3
