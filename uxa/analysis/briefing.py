"""Weekly briefing: Claude turns the last 7 days of one site into a short plain-language read.

What changed, the likely reasons, what to do next, for UX, marketing and product owners. It is written
from the same aggregated, k-anonymous numbers the Overview shows (no visitor ids, no sessions, no URLs with
parameters), so it needs no new privacy decision.

* Model: Claude Sonnet 5.5 (texts at half the price of Opus; see reviews/ai-potential-analysis.md).
* With an older export (no visits in the last 7 days) it covers the last 7 days that have data and says so.
* Made once a week by the daily sync (on the first sync of an ISO week) when AI is on, or on demand by an
  editor. Kept per site in kv "briefings", newest first, the last 12 weeks.
* A briefing is an interpretation: the UI marks it as written by Claude and links every point to the
  page with the numbers.
"""
from __future__ import annotations

import json
import logging
from datetime import date, datetime, timedelta, timezone
from typing import Any, Optional

from .. import ai_service

log = logging.getLogger(__name__)
MODEL = ai_service.SONNET
KV = "briefings"
KEEP = 12

# pages a point may link to (frontend nav ids)
LINKS = ["overview", "trends", "releases", "pages", "marketing", "personas", "journeys", "jobs", "backlog", "pains", "needs"]


def _r(x: Any, n: int = 3) -> Any:
    return round(x, n) if isinstance(x, float) else x


def briefing_input(r: dict) -> dict:
    """The aggregated numbers the briefing is written from: one week against the week before."""
    t = r.get("trends") or {}
    per = t.get("periods") or {}
    cur, prev = per.get("current") or {}, per.get("previous") or {}
    keep = ("visitors", "sessions", "conversion_rate", "task_success_rate", "friction_per_session", "pages_per_session")
    weeks = [w for w in t.get("weeks", []) if not w.get("partial")][-6:]
    return {
        "site": (r.get("site") or {}).get("name") if isinstance(r.get("site"), dict) else r.get("site"),
        "period": {k: (r.get("period") or {}).get(k) for k in ("from", "to", "label")},
        "previous_period": ((r.get("period") or {}).get("previous") or {}).get("label"),
        "this_week": {k: _r(cur.get(k)) for k in keep},
        "week_before": {k: _r(prev.get(k)) for k in keep},
        "goals_this_week": [{"goal": g.get("goal"), "visitors": g.get("visitors"), "share": _r(g.get("share"))}
                            for g in (cur.get("goals") or [])[:6]],
        "last_6_complete_weeks": [{k: _r(w.get(k)) for k in ("week", "visitors", "conversion_rate", "task_success_rate", "friction_per_session")}
                                  for w in weeks],
        "findings_the_app_already_made": [{"area": i.get("group"), "tone": i.get("tone"), "title": i.get("title"), "text": i.get("text"),
                                           "basis": i.get("basis")} for i in (r.get("insights") or {}).get("items", [])[:14]],
        "personas": [{"name": f"{p.get('alias')}, {p.get('title')}", "share": _r(p.get("share")),
                      "visitors": p.get("visitors"), "change_vs_week_before": _r((p.get("trend") or {}).get("change")),
                      "conversion_rate": _r((p.get("metrics") or {}).get("conversion_rate")),
                      "task_success_rate": _r((p.get("metrics") or {}).get("task_success_rate"))}
                     for p in (r.get("personas") or [])[:8]],
        "tasks_changed": [{"task": x.get("label"), "success_now": _r(x.get("current")), "success_before": _r(x.get("previous")),
                           "change_points": _r(x.get("change_points"))} for x in (t.get("tasks") or [])[:8]],
        "top_pains": [{"pain": p.get("statement"), "signal": p.get("signal_label"), "visitors": p.get("visitors"),
                       "share": _r(p.get("share")), "lost_conversions": (p.get("impact") or {}).get("lost_conversions")}
                      for p in sorted(r.get("pains") or [], key=lambda p: -(p.get("severity") or 0))[:6]],
        "pains_changed": [{"pain": p.get("statement"), "share_now": _r(p.get("current_share")), "share_before": _r(p.get("previous_share")),
                           "direction": p.get("direction")} for p in (t.get("pains") or [])[:6]],
        "channels_changed": [{k: _r(c.get(k)) for k in ("channel", "current_share", "previous_share", "change")}
                             for c in (t.get("channels") or [])[:6]],
        "searches_rising": [{k: _r(s.get(k)) for k in ("term", "current", "previous", "change")} for s in (t.get("searches") or [])[:6]],
        "releases_and_campaigns": [{k: a.get(k) for k in ("label", "kind", "start", "end")} for a in (t.get("annotations") or [])[-6:]],
        "k_anonymity": r.get("k_anonymity"),
    }


SYSTEM = (
    "You write the weekly briefing of a UX analytics app for a website team: UX designers, marketing managers "
    "and product owners. They read it in two minutes on Monday morning. You get the site's aggregated numbers for "
    "the last 7 days and the 7 days before, plus findings the app already made with rules.\n\n"
    "Write plainly, in English, in short sentences, without jargon. Lead with what matters most for the business "
    "(conversions, tasks that fail, new or growing pains), not with small moves. Every number you mention must be "
    "in the input; round shares to whole percent. Say 'likely' or 'may' when you explain a cause, because the data "
    "shows behaviour, not reasons. Changes of a few points on small numbers are noise: leave them out. If little "
    "changed, say so in the headline. Actions must be concrete and doable this week, and name who would do them. "
    "Link each point to the page of the app where the team can check it."
)

SCHEMA = {
    "type": "object",
    "properties": {
        "headline": {"type": "string", "description": "One sentence, at most 14 words: the main story of the week"},
        "summary": {"type": "string", "description": "2 or 3 sentences that a manager could forward as is"},
        "changes": {"type": "array", "description": "3 to 5 changes that matter, most important first",
                    "items": {"type": "object", "properties": {
                        "title": {"type": "string", "description": "At most 8 words, with the number"},
                        "text": {"type": "string", "description": "1 or 2 sentences: what changed and the likely reason"},
                        "tone": {"type": "string", "enum": ["positive", "negative", "neutral"]},
                        "link": {"type": "string", "enum": LINKS}},
                        "required": ["title", "text", "tone", "link"], "additionalProperties": False}},
        "actions": {"type": "array", "description": "2 to 4 next steps",
                    "items": {"type": "object", "properties": {
                        "title": {"type": "string", "description": "Imperative, at most 10 words"},
                        "why": {"type": "string", "description": "One sentence: which number it should move"},
                        "owner": {"type": "string", "enum": ["UX", "Marketing", "Product", "Content", "Analytics"]},
                        "link": {"type": "string", "enum": LINKS}},
                        "required": ["title", "why", "owner", "link"], "additionalProperties": False}},
        "watch": {"type": "string", "description": "One sentence on what to keep an eye on next week, or empty"},
    },
    "required": ["headline", "summary", "changes", "actions", "watch"],
    "additionalProperties": False,
}


def _week_of(iso_date: Optional[str]) -> str:
    d = datetime.fromisoformat(iso_date).date() if iso_date else datetime.now(timezone.utc).date()
    y, w, _ = d.isocalendar()
    return f"{y}-W{w:02d}"


def _clean(d: dict) -> dict:
    def s(x: Any, n: int) -> str:
        return str(x or "")[:n]
    return {
        "headline": s(d.get("headline"), 160),
        "summary": s(d.get("summary"), 700),
        "changes": [{"title": s(c.get("title"), 90), "text": s(c.get("text"), 400),
                     "tone": c.get("tone") if c.get("tone") in ("positive", "negative", "neutral") else "neutral",
                     "link": c.get("link") if c.get("link") in LINKS else "overview"} for c in (d.get("changes") or [])[:5]],
        "actions": [{"title": s(a.get("title"), 100), "why": s(a.get("why"), 300), "owner": s(a.get("owner"), 20),
                     "link": a.get("link") if a.get("link") in LINKS else "backlog"} for a in (d.get("actions") or [])[:4]],
        "watch": s(d.get("watch"), 300),
    }


def history(store) -> list[dict]:
    return store.get_kv(KV, []) or []


def latest(store) -> Optional[dict]:
    h = history(store)
    return h[0] if h else None


def generate(engine, trigger: str = "manual") -> dict:
    """Write this week's briefing for the engine's site and store it. Raises ai_service.AIUnavailable."""
    start, end, name = engine.parse_period("7d")
    r = engine.analyze(start, end, name)
    data = briefing_input(r)
    stale_from = None
    if not (data["this_week"].get("visitors") or 0):
        # an older export (or a stalled sync): brief the last 7 days that have data instead of an empty week
        last = (r.get("period") or {}).get("data_to")
        if last:
            end = date.fromisoformat(str(last))
            r = engine.analyze(end - timedelta(days=6), end, None)
            data = briefing_input(r)
            stale_from = str(last)
        if not (data["this_week"].get("visitors") or 0):
            raise ai_service.AIUnavailable("no_data", "There are no stored visits to write a briefing about yet.")
    if stale_from:
        data["note"] = (f"The newest stored data is from {stale_from}, "
                        f"{(engine.clock().date() - date.fromisoformat(stale_from)).days} days ago (an older export). "
                        "Write about that week as it was; don't call it 'this week'.")
    res = ai_service.current().call(
        feature="weekly_briefing", site=engine.settings.site, model=MODEL, system=SYSTEM, schema=SCHEMA,
        max_tokens=8000, effort="medium",
        prompt="Write this week's briefing from these numbers.\n\n" + json.dumps(data, indent=1, default=str))
    item = {
        **_clean(res.data if isinstance(res.data, dict) else {}),
        "week": _week_of(engine.clock().date().isoformat()),
        "period": data["period"],
        "previous_period": data["previous_period"],
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "trigger": trigger,
        "model": res.model,
        "model_name": ai_service.MODEL_NAMES.get(res.model, res.model),
        "cost_usd": round(res.cost_usd, 4),
        "data_to": stale_from,          # set when the briefing covers an older export, not the last 7 days
    }
    engine.store.set_kv(KV, ([item] + [b for b in history(engine.store) if b.get("week") != item["week"]])[:KEEP])
    engine.store.audit("briefing_created", {"week": item["week"], "model": res.model, "trigger": trigger})
    return item


def due(engine) -> bool:
    """True when AI is on and this ISO week has no briefing yet (the daily sync then writes one)."""
    if not ai_service.current().on():
        return False
    last = latest(engine.store)
    return not last or last.get("week") != _week_of(engine.clock().date().isoformat())
