"""User story drafts: Claude turns one pain from the backlog into a story a product team can pick up.

Works on any period the team looks at, also an older export: it only needs the pain's numbers, not
recent data. Input is aggregated and k-anonymous like everything else (the pain, who has it, its trend,
tasks on the same page); no visitor ids or sessions.

* Model: Claude Sonnet 5.5, about 2 cents a story (see reviews/ai-potential-analysis.md, feature 4).
* Kept per site in kv "stories", one per pain (the newest draft wins), so it shows again next time.
* A draft is a starting point: the team edits it in their own tool; the app does no ticket management.
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Optional

from .. import ai_service

MODEL = ai_service.SONNET
KV = "stories"


def _r(x: Any, n: int = 3) -> Any:
    return round(x, n) if isinstance(x, float) else x


def find_pain(r: dict, pain_id: str) -> Optional[dict]:
    """The pain in the site's list, else in a persona's (a pain seen with a persona focus)."""
    lists = [r.get("pains") or []] + [p.get("pains") or [] for p in r.get("personas") or []]
    return next((x for lst in lists for x in lst if x.get("id") == pain_id), None)


def story_input(r: dict, pain: dict) -> dict:
    trend = next((t for t in (r.get("trends") or {}).get("pains", []) if t.get("statement") == pain.get("statement")), {})
    who = []
    for p in r.get("personas") or []:
        mine = next((x for x in p.get("pains") or [] if x.get("id") == pain.get("id")), None)
        if mine:
            who.append({"persona": f"{p.get('alias')}, {p.get('title')}", "role": p.get("role"),
                        "share_of_persona_affected": _r(mine.get("share")), "visitors": mine.get("visitors"),
                        "jobs": (p.get("jobs") or [])[:2]})
    path = pain.get("path") or ""
    tasks = [{"task": t.get("label"), "success_rate": _r(t.get("success_rate")), "visitors": t.get("visitors")}
             for t in r.get("tasks") or []
             if path and any(path in str(x.get("url", "")) for x in t.get("top_exit_pages") or [])][:4]
    i = pain.get("impact") or {}
    cause = ((pain.get("claims") or {}).get("cause") or {})
    site = r.get("site")
    return {
        "site": site.get("name") if isinstance(site, dict) else site,
        "period": (r.get("period") or {}).get("label"),
        "pain": {"statement": pain.get("statement"), "signal": pain.get("signal_label"), "rule": pain.get("rule"),
                 "where": pain.get("where"), "visitors": pain.get("visitors"), "share_of_all_visitors": _r(pain.get("share")),
                 "events": pain.get("events"), "severity": pain.get("severity"), "source": pain.get("source")},
        "conversion_impact": {"visitors_on_the_page": i.get("exposed"), "conversion_with_pain": _r(i.get("rate_with")),
                              "conversion_without_pain": _r(i.get("rate_without")),
                              "conversions_likely_lost": i.get("lost_conversions")} if i else None,
        "trend": {"share_now": _r(trend.get("current_share")), "share_before": _r(trend.get("previous_share")),
                  "direction": trend.get("direction")} if trend else None,
        "who_has_it": who[:4],
        "tasks_that_end_on_this_page": tasks,
        "how_the_app_suggests_to_check_the_cause": cause.get("validate"),
        "k_anonymity": r.get("k_anonymity"),
    }


SYSTEM = (
    "You help a product team turn one usability problem from their analytics backlog into a user story they can "
    "put in their own tracker. You get aggregated numbers about the problem: what visitors do, how many, who they "
    "are, and what it likely costs in conversions.\n\n"
    "Write plainly, in English. The story is about the visitor's goal, not the UI fix: 'As a <persona or role>, I "
    "want <goal>, so that <outcome>'. The data shows behaviour, not reasons, so give your best guess at the cause as "
    "a hypothesis and say how to check it before building. Acceptance criteria are testable and short. The success "
    "measure uses the signal the app already tracks, with today's value from the input as the baseline and a "
    "realistic target. Every number must come from the input; round shares to whole percent."
)

SCHEMA = {
    "type": "object",
    "properties": {
        "title": {"type": "string", "description": "Issue title, at most 12 words"},
        "story": {"type": "string", "description": "As a ..., I want ..., so that ..."},
        "context": {"type": "string", "description": "2 or 3 sentences with the evidence and numbers"},
        "hypothesis": {"type": "string", "description": "The likely cause, as a hypothesis"},
        "validate_first": {"type": "string", "description": "One quick way to confirm the cause before building"},
        "acceptance_criteria": {"type": "array", "items": {"type": "string"}, "description": "3 to 6 testable criteria"},
        "measure": {"type": "object", "properties": {
            "metric": {"type": "string"}, "baseline": {"type": "string"}, "target": {"type": "string"}},
            "required": ["metric", "baseline", "target"], "additionalProperties": False},
        "effort_guess": {"type": "string", "enum": ["S", "M", "L"]},
        "open_questions": {"type": "array", "items": {"type": "string"}, "description": "0 to 3 questions for the team"},
    },
    "required": ["title", "story", "context", "hypothesis", "validate_first", "acceptance_criteria", "measure",
                 "effort_guess", "open_questions"],
    "additionalProperties": False,
}


def _clean(d: dict) -> dict:
    def s(x: Any, n: int) -> str:
        return str(x or "")[:n]
    m = d.get("measure") or {}
    return {
        "title": s(d.get("title"), 120), "story": s(d.get("story"), 400), "context": s(d.get("context"), 700),
        "hypothesis": s(d.get("hypothesis"), 400), "validate_first": s(d.get("validate_first"), 300),
        "acceptance_criteria": [s(x, 250) for x in (d.get("acceptance_criteria") or [])][:6],
        "measure": {"metric": s(m.get("metric"), 120), "baseline": s(m.get("baseline"), 60), "target": s(m.get("target"), 60)},
        "effort_guess": d.get("effort_guess") if d.get("effort_guess") in ("S", "M", "L") else "",
        "open_questions": [s(x, 250) for x in (d.get("open_questions") or [])][:3],
    }


def all_stories(store) -> dict:
    return store.get_kv(KV, {}) or {}


def generate(engine, r: dict, pain_id: str) -> dict:
    """Draft a story for one pain of the analysis `r` and store it. Raises KeyError (unknown pain) or
    ai_service.AIUnavailable."""
    pain = find_pain(r, pain_id)
    if not pain:
        raise KeyError(pain_id)
    data = story_input(r, pain)
    res = ai_service.current().call(
        feature="user_story", site=engine.settings.site, model=MODEL, system=SYSTEM, schema=SCHEMA,
        max_tokens=6000, effort="medium",
        prompt="Write a user story for this problem.\n\n" + json.dumps(data, indent=1, default=str))
    item = {**_clean(res.data if isinstance(res.data, dict) else {}), "pain_id": pain_id, "pain": pain.get("statement"),
            "period": data["period"], "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "model": res.model, "model_name": ai_service.MODEL_NAMES.get(res.model, res.model), "cost_usd": round(res.cost_usd, 4)}
    stories = all_stories(engine.store)
    stories[pain_id] = item
    engine.store.set_kv(KV, stories)
    engine.store.audit("story_drafted", {"pain": pain_id, "model": res.model})
    return item
