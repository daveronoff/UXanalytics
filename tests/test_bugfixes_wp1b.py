"""Work package 1b: CSV exports (jobs, journeys, personas, formula safety) and the Backlog/route fixes.

The export tests run on a small hand-made result, so they check the table builders and not the engine.
"""
from __future__ import annotations

import csv
import io

import pytest

from uxa import export


def _result(**extra) -> dict:
    r = {
        "site": {"name": "Shop"},
        "period": {"label": "Last 30 days", "from": "2026-11-18", "to": "2026-12-17", "days": 30,
                   "previous": {"label": "the 30 days before"}},
        "k_anonymity": 5,
        "trends": {"periods": {"current": {}, "previous": {}}, "weeks": [], "tasks": [], "annotations": []},
        "insights": {"groups": [], "items": []},
        "who": {},
        "personas": [],
        "dormant_personas": [],
        "journey_map": {"stages": []},
        "pains": [],
        "needs": {},
        "marketing": {},
        "jobs": [],
        "tasks": [],
    }
    r.update(extra)
    return r


def _rows(text: str) -> list[list[str]]:
    return list(csv.reader(io.StringIO(text.lstrip("\ufeff"))))


def _job(**kw) -> dict:
    base = {"id": "buy", "label": "Buy a book", "job": {"text": "Find a book the child enjoys"}, "job_dimension": "functional",
            "visitors": 40, "success_rate": 0.5, "importance": 7, "importance_source": "team", "satisfaction": 4,
            "opportunity": 6.0, "failing_visitors": 20, "top_exit_pages": [{"url": "/checkout"}]}
    return {**base, **kw}


def test_jobs_csv_exports_first_class_jobs_not_tasks():
    r = _result(jobs=[_job(id="find_book", label="Find a book")], tasks=[_job(id="task_only", label="Task only")])
    rows = _rows(export.to_csv(r, "jobs"))
    labels = [row[0] for row in rows if row]
    assert "Find a book" in labels
    assert "Task only" not in labels


def test_journeys_csv_reach_is_filled_from_stage_share():
    stage = {"stage": "consideration", "visitors": 120, "share": 0.42, "feeling": "good", "emotion": 1,
             "struggle_share": 0.1, "pain": None}
    r = _result(journey_map={"stages": [stage]})
    rows = _rows(export.to_csv(r, "journeys"))
    header = next(row for row in rows if row and row[0] == "Stage")
    data = next(row for row in rows if row and row[0] == "consideration")
    assert data[header.index("Reach (%)")] == "42.0"


def test_personas_csv_works_with_a_dormant_persona_chosen():
    dormant = {"id": "sam", "alias": "Sam", "title": "clinical team member", "identity_source": "assumption",
               "status": "faded", "status_label": "Faded", "group": {"id": "clinical", "label": "Clinical"},
               "last_visitors": 9, "last_share": 0.08, "metrics": {"conversion_rate": 0.1, "task_success_rate": 0.7},
               "top_jobs": ["Book clinical training"], "summary": "Sam prepares grafts."}
    r = _result(dormant_personas=[dormant])
    text = export.to_csv(r, "personas", persona="sam")          # must not raise KeyError (HTTP 404 before)
    rows = _rows(text)
    row = next(x for x in rows if x and x[0] == "Sam")
    assert row[-1] == "Faded"
    assert row[2] == "Clinical"


def test_other_sections_still_refuse_an_unknown_persona():
    with pytest.raises(KeyError):
        export.to_csv(_result(), "pains", persona="nobody")


def test_formula_like_cells_are_neutralised_and_empty_cells_stay_empty():
    r = _result(pains=[{"signal_label": "Rage click", "statement": "=HYPERLINK(\"https://evil\")", "path": "+1",
                        "visitors": 3, "share": 0.1, "severity": 2, "basis": "measured", "impact": None,
                        "id": "p1", "signal": "rage"}],
                needs={})
    text = export.to_csv(r, "pains")
    rows = _rows(text)
    row = next(x for x in rows if x and x[0] == "Rage click")
    assert row[1].startswith("'=HYPERLINK")
    assert row[2] == "'+1"
    assert "None" not in text


def test_jobs_csv_follows_the_chosen_persona_or_group():
    persona = {"id": "p1", "alias": "Mia", "title": "parent", "jobs": ["A sentence for the persona card"],
               "jtbd": [_job(id="find_book", label="Find a book", visitors=9)]}
    group = {"id": "families", "label": "Families", "personas": ["p1"], "jtbd": [_job(id="gift", label="Choose a gift")]}
    r = _result(jobs=[_job(), _job(id="find_book", label="Find a book")], personas=[persona], groups=[group], journeys={})
    def labels(scope):
        return {row[0] for row in _rows(export.to_csv(r, "jobs", persona=scope)) if row} & {"Buy a book", "Find a book", "Choose a gift"}
    assert labels(None) == {"Buy a book", "Find a book"}
    assert labels("p1") == {"Find a book"}
    assert labels("group:families") == {"Choose a gift"}
