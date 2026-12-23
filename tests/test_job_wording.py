"""Package 3c: the word "task" is gone from what people read (alerts, exports, evidence texts, share pages),
the job page explains how job success differs from the goal, and the older ids and keys still work."""
from __future__ import annotations

import csv
import io
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

from uxa import alerts, export
from uxa.analysis.profiles import detect_tasks
from uxa.analysis.task_detail import describe, task_detail
from uxa.analysis.aggregate import FRICTION_LABELS
from uxa.model import Event, Session
from uxa.taxonomy import Taxonomy

ROOT = Path(__file__).resolve().parent.parent
TASKISH = re.compile(r"\btasks?\b", re.I)
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


def test_alert_rules_say_job():
    assert "job" in alerts.RULES["task_drop"].lower() and not TASKISH.search(alerts.RULES["task_drop"])
    assert alerts.DEFAULTS["task_drop_points"] == 10          # the stored key is unchanged: saved alert settings keep working
    for bad in ("abc", 0, 99):
        try:
            alerts.clean_settings({"task_drop_points": bad})
        except alerts.AlertError as e:
            assert not TASKISH.search(str(e))
        else:
            raise AssertionError("expected AlertError")


def test_exports_say_job_success_and_keep_their_columns():
    r = {"site": {"name": "Shop"}, "period": {"label": "Last 30 days", "from": "2026-11-18", "to": "2026-12-17", "days": 30,
         "previous": {"label": "before"}}, "k_anonymity": 5,
         "trends": {"periods": {"current": {"task_success_rate": 0.4, "conversion_rate": 0.2}, "previous": {}},
                    "weeks": [{"week": "2026-11-23", "visitors": 9, "new_visitors": 4, "conversion_rate": 0.2, "task_success_rate": 0.4,
                               "friction_per_session": 1.0, "partial": False}],
                    "tasks": [], "annotations": []},
         "insights": {"groups": [], "items": []}, "who": {}, "personas": [], "dormant_personas": [],
         "journey_map": {"stages": []}, "pains": [], "needs": {}, "marketing": {}, "jobs": [], "tasks": []}
    for section in ("trends",):
        text = export.to_csv(r, section)
        assert not TASKISH.search(text), section
    rows = list(csv.reader(io.StringIO(export.to_csv(r, "trends").lstrip("\ufeff"))))
    header = next(x for x in rows if "Week starting" in x)
    assert "Job success rate (%)" in header and header.index("Job success rate (%)") == header.index("Key conversion rate (%)") + 1


def test_pain_label_and_evidence_texts_say_job():
    assert FRICTION_LABELS["task_fail"] == "Job given up"
    import ast
    from uxa import auth
    tree = ast.parse((ROOT / "uxa/engine_helpers.py").read_text())
    texts = [n.value for fn in ast.walk(tree) if isinstance(fn, ast.FunctionDef) and fn.name in ("_annotate", "_assumptions")
             for n in ast.walk(fn) if isinstance(n, ast.Constant) and isinstance(n.value, str) and " " in n.value]
    assert texts and not [t for t in texts if TASKISH.search(t) and not t.startswith("Attach evidence")]
    assert not TASKISH.search(auth.ROLE_HINT["editor"])


def _visit(vid, *paths):
    evs = [Event(ts=NOW + timedelta(seconds=10 * i), type="pageview", url=f"/US-en{p}") for i, p in enumerate(paths)]
    return Session(session_id=vid, visitor_id=vid, source="mouseflow", started_at=NOW, events=evs, channel="direct",
                   referrer_domain=None, campaign=None, device="desktop", country=None, language=None)


def test_job_page_counts_visitors_who_finished_on_another_goal():
    tax = Taxonomy({
        "site": {"locale_prefix": "^/[A-Z]{2}-[a-z]{2}(?=/|$)"}, "pages": [],
        "goal_pages": [{"pattern": "^/done", "label": "Order placed"}, {"pattern": "^/other", "label": "Quote requested"}],
        "tasks": [{"id": "buy", "label": "Order in the webshop", "start": ["^/cart"], "success_goals": ["Order placed"]}]})
    t = tax.task("buy")
    from uxa.analysis.profiles import build_profiles
    sessions = [_visit(f"ok{i}", "/cart", "/done") for i in range(3)] + [_visit(f"oth{i}", "/cart", "/other") for i in range(6)] \
        + [_visit(f"no{i}", "/cart") for i in range(2)]
    scope = list(build_profiles(sessions, tax).values())
    d = task_detail(t, scope, [], {}, tax, 2)
    assert d["visitors"] == 11 and d["success_rate"] == round(3 / 11, 3)
    assert d["other_goal_visitors"] == 6
    assert not TASKISH.search(" ".join(describe(t, tax)["text"].values()))


def test_old_ids_still_open_the_job_page():
    # /api/tasks/<id> keeps its address: bookmarks and saved links to jobs keep working
    src = (ROOT / "uxa/routers/settings.py").read_text()
    assert '@router.get("/api/tasks/{task_id}")' in src and "No such job or persona." in src


def test_share_pages_and_frontend_copy_say_job():
    for page in ("uxa/web/persona-share.html", "uxa/web/journey-share.html"):
        text = (ROOT / page).read_text()
        shown = re.findall(r'"([^"\n]*)"', text)
        assert not [s for s in shown if TASKISH.search(s) and "col-tasks" not in s], page
    # headings and labels people read in the app; ids, API keys and comments are not counted
    for view in ("overview", "trends", "personas", "alerts", "task-detail", "jobs", "job-context", "releases", "admin-releases"):
        src = (ROOT / f"frontend/src/views/{view}.ts").read_text()
        labels = re.findall(r'(?:label|title|aria-label)[:=]\s*"([^"\n]*)"', src) + re.findall(r'cardHead\("[^"]*", "([^"]*)"', src)
        assert not [s for s in labels if TASKISH.search(s) and s != "task"], (view, labels)
