"""How things develop over time: weekly series, period-over-period changes, and which
pains, searches, channels, and personas are rising or falling. Every cell is k-anonymous
(weekly cells below k are reported as null)."""
from __future__ import annotations

import math
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from typing import Optional

from ..taxonomy import Taxonomy
from .aggregate import FRICTION_LABELS, _page_key, _terms, pain_key, pain_statement, task_success_rate
from .profiles import FRICTION_TYPES, Profile


def _week(d: datetime) -> date:
    d = d.date()
    return d - timedelta(days=d.weekday())


def _pct_change(new: float, old: float) -> Optional[float]:
    if old == 0:
        return None if new == 0 else 1.0
    return round((new - old) / old, 3)


def goal_breakdown(ss: list, tax: Taxonomy, k: int) -> list[dict]:
    """Per goal (Setup > Goals): visitors who reached it in these sessions, and their share of all
    visitors. A visitor can reach several goals, so the shares can add up to more than the rate."""
    vis = {p.visitor_id for p, _ in ss}
    reached: dict[str, set] = defaultdict(set)
    for p, s in ss:
        for e in s.events:
            g = tax.goal(e)
            if g:
                reached[g].add(p.visitor_id)
    page_goals = {label: rx.pattern for rx, label in tax.goal_pages}
    names = list(page_goals) + sorted(tax.key_conversions or ())
    names += sorted(set(reached) - set(names))
    out = []
    for g in dict.fromkeys(names):
        n = len(reached.get(g, ()))
        out.append({"goal": g, "kind": "page" if g in page_goals else "event", "pattern": page_goals.get(g),
                    "visitors": n if n >= k or n == 0 else None,
                    "share": round(n / len(vis), 4) if vis and (n >= k or n == 0) else None})
    return sorted(out, key=lambda x: -(x["visitors"] or 0))


def _rate(a: float, b: float) -> Optional[float]:
    return round(a / b, 4) if b else None


def period_bounds(start: date, end: date) -> tuple[datetime, datetime, datetime]:
    """(previous start, current start, current end): the current period runs from the start of
    `start` to the end of `end` (UTC); the previous one has the same length and ends where it begins."""
    cur_start = datetime(start.year, start.month, start.day, tzinfo=timezone.utc)
    cur_end = datetime(end.year, end.month, end.day, tzinfo=timezone.utc) + timedelta(days=1)
    return cur_start - (cur_end - cur_start), cur_start, cur_end


def period_info(start: date, end: date, first_day: Optional[str], last_day: Optional[str], today: date) -> dict:
    """What the app shows about the chosen period, and the data it can choose from."""
    prev_start, cur_start, _ = period_bounds(start, end)
    days = (end - start).days + 1

    def fmt(a: date, b: date) -> str:
        if a.year == b.year:
            return f"{a.strftime('%b')} {a.day} to {b.strftime('%b')} {b.day}, {b.year}"
        return f"{a.strftime('%b')} {a.day}, {a.year} to {b.strftime('%b')} {b.day}, {b.year}"

    prev_end = (cur_start - timedelta(days=1)).date()
    return {"from": start.isoformat(), "to": end.isoformat(), "days": days, "label": fmt(start, end),
            "previous": {"from": prev_start.date().isoformat(), "to": prev_end.isoformat(),
                         "label": fmt(prev_start.date(), prev_end)},
            "is_default": end == today and days == 30,
            "data_from": first_day, "data_to": last_day}


def trend_stats(profiles: dict[str, Profile], tax: Taxonomy, k: int, personas: list[dict],
                annotations: list[dict], now: Optional[datetime] = None, period_days: int = 30,
                start: Optional[date] = None, end: Optional[date] = None) -> dict:
    now = now or datetime.now(timezone.utc)
    if end is None:
        end = now.date()
    if start is None:
        start = end - timedelta(days=period_days - 1)
    period_days = (end - start).days + 1
    plist = list(profiles.values())
    sessions = [(p, s) for p in plist for s in p.sessions]
    if not sessions:
        return {"weeks": [], "periods": {}, "personas": [], "pains": [], "searches": [], "channels": [],
                "tasks": [], "annotations": annotations}

    # ------------------------------------------------ weekly series
    first_week = _week(min(s.started_at for _, s in sessions))
    this_week = _week(now)
    weeks: list[date] = []
    w = first_week + timedelta(days=7)          # skip the first (partial) week
    while w <= this_week:
        weeks.append(w)
        w += timedelta(days=7)

    first_seen = {p.visitor_id: p.sessions[0].started_at for p in plist}
    active: dict[date, set] = defaultdict(set)
    new: dict[date, set] = defaultdict(set)
    conv: dict[date, set] = defaultdict(set)
    n_sess: Counter = Counter()
    fric: Counter = Counter()
    att: dict[date, list] = defaultdict(list)
    for p, s in sessions:
        wk = _week(s.started_at)
        active[wk].add(p.visitor_id)
        n_sess[wk] += 1
        if s.started_at == first_seen[p.visitor_id]:
            new[wk].add(p.visitor_id)
        fric[wk] += sum(e.type in FRICTION_TYPES for e in s.events)
        if any(tax.goal(e) for e in s.events):
            conv[wk].add(p.visitor_id)
    for p in plist:
        sess_week = {s.session_id: _week(s.started_at) for s in p.sessions}
        for a in p.tasks:
            att[sess_week.get(a.session_id)].append(a)

    def cell(v: int) -> Optional[int]:
        return v if v >= k or v == 0 else None

    series = []
    for wk in weeks:
        series.append({
            "week": wk.isoformat(),
            "partial": wk == this_week,
            "visitors": cell(len(active[wk])),
            "new_visitors": cell(len(new[wk])),
            "conversion_rate": _rate(len(conv[wk]), len(active[wk])) if len(active[wk]) >= k else None,
            "task_success_rate": task_success_rate(att[wk]) if len({a.visitor_id for a in att[wk]}) >= k else None,
            "friction_per_session": _rate(fric[wk], n_sess[wk]) if n_sess[wk] >= k else None,
        })

    # ------------------------------------------------ period over period
    prev_start, cur_start, cur_end = period_bounds(start, end)

    def in_period(t: datetime, which: str) -> bool:
        return cur_start <= t < cur_end if which == "current" else prev_start <= t < cur_start

    def period_metrics(which: str) -> dict:
        ss = [(p, s) for p, s in sessions if in_period(s.started_at, which)]
        vis = {p.visitor_id for p, _ in ss}
        conv_v = {p.visitor_id for p, s in ss if any(tax.goal(e) for e in s.events)}
        sids = {s.session_id for _, s in ss}
        atts = [a for p in plist for a in p.tasks if a.session_id in sids]
        return {
            "visitors": len(vis),
            "sessions": len(ss),
            "conversion_rate": _rate(len(conv_v), len(vis)),
            "task_success_rate": task_success_rate(atts),
            "friction_per_session": _rate(sum(sum(e.type in FRICTION_TYPES for e in s.events) for _, s in ss), len(ss)),
            "pages_per_session": _rate(sum(len(s.pageviews) for _, s in ss), len(ss)),
        }

    def safe(m: dict) -> dict:
        # a period with fewer than k visitors would describe a handful of people: report nothing
        return m if m["visitors"] >= k else {key: (0 if key in ("visitors", "sessions") else None) for key in m}

    cur, prev = safe(period_metrics("current")), safe(period_metrics("previous"))

    periods = {
        "days": period_days,
        "current": {"from": start.isoformat(), "to": end.isoformat(), **cur},
        "previous": {"from": prev_start.date().isoformat(), "to": (cur_start - timedelta(days=1)).date().isoformat(), **prev},
        "change": {key: (_pct_change(cur[key] or 0, prev[key] or 0) if cur["visitors"] and prev["visitors"] else None) for key in cur},
    }
    periods["current"]["goals"] = goal_breakdown(
        [(p, s) for p, s in sessions if in_period(s.started_at, "current")], tax, k) if cur["visitors"] else []

    # ------------------------------------------------ personas over time
    persona_rows = []
    sess_by_v = {p.visitor_id: p.sessions for p in plist}
    for pr in personas:
        members = pr.get("_members", [])
        wk_counts: dict[date, set] = defaultdict(set)
        cur_n = prev_n = 0
        for vid in members:
            ss = sess_by_v.get(vid, [])
            for s in ss:
                wk_counts[_week(s.started_at)].add(vid)
            if any(in_period(s.started_at, "current") for s in ss):
                cur_n += 1
            if any(in_period(s.started_at, "previous") for s in ss):
                prev_n += 1
        persona_rows.append({
            "id": pr["id"], "alias": pr["alias"], "name": pr["name"],
            "weekly": [cell(len(wk_counts[wk])) for wk in weeks],
            "current": cur_n if cur_n >= k else None,
            "previous": prev_n if prev_n >= k else None,
            "change": _pct_change(cur_n, prev_n) if cur_n >= k and prev_n >= k else None,
        })

    # ------------------------------------------------ pains over time
    # Pains are measured against exposure (visitors who saw that page, or who searched), so a
    # campaign that brings more visitors to a page does not look like a UX regression.
    pain_week: dict[tuple, dict[date, set]] = defaultdict(lambda: defaultdict(set))
    pain_period: dict[tuple, dict[str, set]] = defaultdict(lambda: {"current": set(), "previous": set()})
    expo_week: dict[str, dict[date, set]] = defaultdict(lambda: defaultdict(set))
    expo_period: dict[str, dict[str, set]] = defaultdict(lambda: {"current": set(), "previous": set()})
    for p, s in sessions:
        wk = _week(s.started_at)
        which_p = "current" if in_period(s.started_at, "current") else "previous" if in_period(s.started_at, "previous") else None
        for e in s.events:
            ek = _page_key(e.url, tax) if e.type == "pageview" else "__search__" if e.type == "search" else None
            if ek:
                expo_week[ek][wk].add(p.visitor_id)
                if which_p:
                    expo_period[ek][which_p].add(p.visitor_id)
            key = pain_key(e, tax)
            if key:
                pain_week[key][_week(s.started_at)].add(p.visitor_id)
                for which in ("current", "previous"):
                    if in_period(s.started_at, which):
                        pain_period[key][which].add(p.visitor_id)
    pains = []
    for key, per in pain_period.items():
        c, pv = len(per["current"]), len(per["previous"])
        if max(c, pv) < k:
            continue
        ek = "__search__" if key[1].startswith("search: ") else key[1]
        c_exp, p_exp = len(expo_period[ek]["current"]), len(expo_period[ek]["previous"])
        if min(c_exp, p_exp) < k:
            continue
        c_rate, p_rate = c / c_exp, pv / p_exp
        change = _pct_change(c_rate, p_rate)
        weekly = [_rate(len(pain_week[key][wk]), len(expo_week[ek][wk])) if len(expo_week[ek][wk]) >= k and
                  (len(pain_week[key][wk]) >= k or not pain_week[key][wk]) else None for wk in weeks]
        pains.append({
            "signal": key[0], "signal_label": FRICTION_LABELS[key[0]], "where": key[1],
            "statement": pain_statement(*key, tax),
            "current_share": round(c_rate, 4), "previous_share": round(p_rate, 4),   # of exposed visitors
            "change": change,
            "direction": "new" if pv == 0 else "resolved" if c == 0 else
                         "rising" if (change or 0) > 0.25 else "falling" if (change or 0) < -0.25 else "stable",
            "weekly": weekly,
            "exposed_visitors": {"current": c_exp, "previous": p_exp},
            "linked_event": _link_event([(len(pain_week[key][wk]), len(expo_week[ek][wk])) for wk in weeks], weeks,
                                        [a for a in annotations if _targets_pain(a, key, tax)]),
        })
    pains.sort(key=lambda r: -abs((r["current_share"] - r["previous_share"])))

    # ------------------------------------------------ searches and channels
    term_period: dict[str, dict[str, set]] = defaultdict(lambda: {"current": set(), "previous": set()})
    ch_period: dict[str, dict[str, set]] = defaultdict(lambda: {"current": set(), "previous": set()})
    for p, s in sessions:
        for which in ("current", "previous"):
            if in_period(s.started_at, which):
                ch_period[s.channel][which].add(p.visitor_id)
                for e in s.events:
                    if e.type == "search" and e.props.get("query"):
                        for t in _terms(e.props["query"]):
                            term_period[t][which].add(p.visitor_id)
    searches = []
    for t, per in term_period.items():
        c, pv = len(per["current"]), len(per["previous"])
        if c >= k and (pv >= k or pv == 0):
            searches.append({"term": t, "current": c, "previous": pv if pv >= k else 0,
                             "change": _pct_change(c / max(1, cur["visitors"]), pv / max(1, prev["visitors"]))})
    searches.sort(key=lambda r: -(r["change"] or 0))
    channels = []
    for ch, per in ch_period.items():
        c, pv = len(per["current"]), len(per["previous"])
        if c >= k or pv >= k:
            cs, ps = c / max(1, cur["visitors"]), pv / max(1, prev["visitors"])
            channels.append({"channel": ch, "current_share": round(cs, 3), "previous_share": round(ps, 3),
                             "change": _pct_change(cs, ps)})
    channels.sort(key=lambda r: -r["current_share"])

    # ------------------------------------------------ tasks
    task_rows = []
    sess_period = {s.session_id: ("current" if in_period(s.started_at, "current") else
                                  "previous" if in_period(s.started_at, "previous") else None) for _, s in sessions}
    by_task: dict[str, dict[str, list]] = defaultdict(lambda: {"current": [], "previous": []})
    for p in plist:
        for a in p.tasks:
            which = sess_period.get(a.session_id)
            if which:
                by_task[a.task_id][which].append(a)
    for t in tax.tasks:
        per = by_task.get(t.id)
        if not per or min(len({a.visitor_id for a in per[w]}) for w in ("current", "previous")) < k:
            continue
        c, pv = task_success_rate(per["current"]), task_success_rate(per["previous"])
        task_rows.append({"id": t.id, "label": t.label, "current": round(c, 3), "previous": round(pv, 3),
                          "change_points": round(c - pv, 3)})

    return {"weeks": series, "periods": periods, "personas": persona_rows, "pains": pains[:12],
            "searches": searches[:10], "channels": channels, "tasks": task_rows, "annotations": annotations}


def _targets_pain(a: dict, key: tuple, tax: Taxonomy) -> bool:
    """An event can explain a pain when it targets nothing in particular, or targets the pain's page or task."""
    t = a.get("targets") or {}
    if not (t.get("pages") or t.get("tasks")):
        return True
    from .impact import page_matches
    sig, where = key
    if sig == "task_fail":
        labels = {x.label for x in tax.tasks if x.id in (t.get("tasks") or [])}
        return any(where.startswith(f"{lb} →") for lb in labels)
    path = where.split(" (")[0]
    return path.startswith("/") and any(page_matches(path, pg) for pg in t.get("pages") or [])


def _link_event(counts: list[tuple[int, int]], weeks: list[date], annotations: list[dict]) -> Optional[dict]:
    """Test each logged event: split the weekly series at the event and compare the rate before
    and after with a two-proportion z-test. Link the event with the clearest step change, if the
    change is both significant (|z| >= 3) and large (at least 1.5x either way). Correlation in
    time, not proof of cause."""
    best = None
    for a in annotations:
        start = date.fromisoformat(a["start"])
        # weeks fully before the event vs weeks starting from the event's week (skip the week it happens in)
        before = [c for wk, c in zip(weeks, counts) if wk + timedelta(days=6) < start]
        after = [c for wk, c in zip(weeks, counts) if wk > start]
        if len(before) < 2 or len(after) < 2:
            continue
        x1, n1 = sum(c[0] for c in before), sum(c[1] for c in before)
        x2, n2 = sum(c[0] for c in after), sum(c[1] for c in after)
        if min(n1, n2) < 30:
            continue
        p1, p2 = x1 / n1, x2 / n2
        pool = (x1 + x2) / (n1 + n2)
        se = math.sqrt(pool * (1 - pool) * (1 / n1 + 1 / n2)) or 1e-9
        z = (p2 - p1) / se
        ratio = (p2 + 1e-4) / (p1 + 1e-4)
        if abs(z) >= 3 and (ratio >= 1.5 or ratio <= 1 / 1.5):
            if not best or abs(z) > best[0]:
                best = (abs(z), {"id": a["id"], "label": a["label"], "kind": a["kind"], "start": a["start"],
                                 "targeted": bool((a.get("targets") or {}).get("pages") or (a.get("targets") or {}).get("tasks")),
                                 "change_week": a["start"], "effect": "up" if ratio > 1 else "down",
                                 "ratio": round(ratio, 2), "z": round(z, 1),
                                 "before": round(p1, 3), "after": round(p2, 3)})
    return best[1] if best else None
