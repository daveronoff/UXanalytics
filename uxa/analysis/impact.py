"""Release and campaign impact: did the numbers a logged event was meant to change actually change?

For each logged event the app compares the same number of days before and after its start (up to 28,
limited by the stored data). What it compares depends on what the event targets:

- the site's key conversion rate (always),
- the success of the tasks it targets (the one task-success definition: (visitor, task) pairs),
- for each page it targets: visitors, the share who struggled there (a friction signal on that page),
  and the share who reached a goal later in that visit.

Each pair gets a two-proportion z-test. |z| >= 2 with both sides >= MIN_N visitors is a clear change,
anything else is "no clear change" or "too few visitors". Cohort-level and k-anonymous: a side with
fewer than k visitors shows no rate at all. A clear change is still a correlation in time; the app says so.
"""
from __future__ import annotations

import math
from datetime import date, datetime, timedelta, timezone
from typing import Any, Optional

from ..taxonomy import Taxonomy
from .aggregate import task_success_rate
from .profiles import FRICTION_TYPES, build_profiles

MAX_DAYS = 28
MIN_DAYS = 7
MIN_N = 30


def _day(d: date) -> datetime:
    return datetime(d.year, d.month, d.day, tzinfo=timezone.utc)


def _compare(x1: int, n1: int, x2: int, n2: int, k: int, higher_is_better: bool = True) -> dict:
    """One before/after pair: rates, change in points and a plain verdict."""
    out: dict[str, Any] = {"before": {"n": n1, "rate": round(x1 / n1, 4) if n1 >= k else None},
                           "after": {"n": n2, "rate": round(x2 / n2, 4) if n2 >= k else None}}
    if min(n1, n2) < MIN_N:
        out.update(change_points=None, z=None, verdict="too_few")
        return out
    p1, p2 = x1 / n1, x2 / n2
    pool = (x1 + x2) / (n1 + n2)
    se = math.sqrt(pool * (1 - pool) * (1 / n1 + 1 / n2)) or 1e-9
    z = (p2 - p1) / se
    better = (z > 0) == higher_is_better
    out.update(change_points=round(p2 - p1, 4), z=round(z, 1),
               verdict=("better" if better else "worse") if abs(z) >= 2 else "no_clear_change")
    return out


def page_matches(path: str, target: str) -> bool:
    """A target page is a path, or the start of one: "/shop/cart" covers /shop/cart and /shop/cart/edit."""
    t = target.strip().rstrip("/") or "/"
    return path == t or path.startswith(t + "/") or path.startswith(t + ".") or path.startswith(t + "?")


def _window(sessions: list, tax: Taxonomy, start: datetime, end: datetime, task_ids: list[str], pages: list[str]) -> dict:
    ss = [s for s in sessions if start <= s.started_at < end]
    profiles = list(build_profiles(ss, tax).values())
    out: dict[str, Any] = {"visitors": len(profiles), "converted": sum(p.converted for p in profiles), "tasks": {}, "pages": {}}
    for tid in task_ids:
        attempts = [a for p in profiles for a in p.tasks if a.task_id == tid]
        started = {(a.visitor_id, a.task_id) for a in attempts}
        rate = task_success_rate(attempts)
        out["tasks"][tid] = {"n": len(started), "x": round((rate or 0) * len(started))}
    for target in pages:
        seen, struggled, goal_after = set(), set(), set()
        for p in profiles:
            for s in p.sessions:
                hit = False
                for e in s.events:
                    path = tax.normalize(e.url) if e.url else ""
                    on = bool(path) and page_matches(path, target)
                    if e.type == "pageview" and on:
                        seen.add(p.visitor_id)
                        hit = True
                    elif e.type in FRICTION_TYPES and on:
                        struggled.add(p.visitor_id)
                    if hit and tax.goal(e):
                        goal_after.add(p.visitor_id)
        out["pages"][target] = {"n": len(seen), "struggled": len(struggled & seen), "goal": len(goal_after)}
    return out


def event_impact(event: dict, sessions: list, tax: Taxonomy, k: int, first_day: Optional[str], last_day: Optional[str]) -> dict:
    """Before/after numbers for one logged event (see the module docstring)."""
    targets = event.get("targets") or {}
    task_ids = [t for t in targets.get("tasks", []) if tax.task(t)]
    pages = [p for p in targets.get("pages", []) if p]
    start = date.fromisoformat(event["start"])
    first = date.fromisoformat(first_day) if first_day else start
    last = date.fromisoformat(last_day) if last_day else start
    days = min(MAX_DAYS, (start - first).days, (last - start).days + 1)
    base = {"id": event["id"], "label": event["label"], "kind": event.get("kind", "other"), "start": event["start"],
            "end": event.get("end"), "targets": {"tasks": task_ids, "pages": pages}, "days": max(days, 0)}
    if days < MIN_DAYS:
        reason = "too_early" if (last - start).days + 1 < MIN_DAYS else "no_history"
        return {**base, "status": reason}
    s0 = _day(start)
    before = _window(sessions, tax, s0 - timedelta(days=days), s0, task_ids, pages)
    after = _window(sessions, tax, s0, s0 + timedelta(days=days), task_ids, pages)
    rows = [{"kind": "conversion", "label": "Key conversion rate", "unit": "visitors",
             **_compare(before["converted"], before["visitors"], after["converted"], after["visitors"], k)}]
    for tid in task_ids:
        b, a = before["tasks"][tid], after["tasks"][tid]
        rows.append({"kind": "task", "id": tid, "label": f"Job success: {tax.task(tid).label}", "unit": "visitors who started it",
                     **_compare(b["x"], b["n"], a["x"], a["n"], k)})
    for target in pages:
        b, a = before["pages"][target], after["pages"][target]
        r = tax.page(target)
        name = r.topic if r else target
        rows.append({"kind": "page_struggle", "page": target, "label": f"Struggled on {name}", "unit": "visitors on the page",
                     **_compare(b["struggled"], b["n"], a["struggled"], a["n"], k, higher_is_better=False)})
        rows.append({"kind": "page_goal", "page": target, "label": f"Reached a goal after {name}", "unit": "visitors on the page",
                     **_compare(b["goal"], b["n"], a["goal"], a["n"], k)})
    targeted = rows[1:]
    verdicts = [r["verdict"] for r in (targeted or rows)]
    overall = ("better" if "better" in verdicts and "worse" not in verdicts else
               "worse" if "worse" in verdicts and "better" not in verdicts else
               "mixed" if "better" in verdicts else
               "too_few" if all(v == "too_few" for v in verdicts) else "no_clear_change")
    return {**base, "status": "ok", "overall": overall, "has_targets": bool(task_ids or pages),
            "windows": {"before": [(s0 - timedelta(days=days)).date().isoformat(), (s0 - timedelta(days=1)).date().isoformat()],
                        "after": [start.isoformat(), (s0 + timedelta(days=days - 1)).date().isoformat()]},
            "metrics": rows}
