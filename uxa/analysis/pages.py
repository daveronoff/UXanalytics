"""Page explorer: every page with its visitors, how people get on there and where they go next, for a
segment chosen in the app (device, country, site version, channel, new or returning visitors).

Same rules as everywhere else: a page or a segment value with fewer than k visitors is left out, so
a narrow segment can never point at a single person.
"""
from __future__ import annotations

import re
from collections import Counter, defaultdict
from typing import Iterable, Optional

from ..privacy.policy import SuppressionLog
from ..taxonomy import Taxonomy
from .aggregate import FRICTION_LABELS
from .profiles import FRICTION_TYPES, Profile

SEGMENT_DIMS = ("device", "country", "region", "channel", "visitor")
# the regional version of the site a visit started on: /DE-en/..., https://host/US-en/... -> DE-en, US-en
REGION = re.compile(r"^(?:https?://[^/]+)?/([A-Za-z]{2}-[A-Za-z]{2})(?=[/?#]|$)")


def _region(s) -> str:
    for e in s.events:
        if e.url:
            m = REGION.match(e.url)
            return m.group(1) if m else "unknown"
    return "unknown"
STRUGGLE = set(FRICTION_TYPES) | {"zero_results"}


def _session_values(p: Profile, s, first_day_seen: dict[str, object]) -> dict[str, str]:
    return {"device": s.device or "unknown", "country": s.country or "unknown", "region": _region(s), "channel": s.channel or "unknown",
            "visitor": "returning" if s.started_at.date() > first_day_seen[p.visitor_id] else "new"}


def _task_roles(tax: Taxonomy, path: str) -> list[dict]:
    """The tasks this page belongs to: where they start, which step it is, where they succeed."""
    out = []
    for t in tax.tasks:
        role = ("start" if any(rx.search(path) for rx in t.start) else "step" if any(s.pattern.search(path) for s in t.steps)
                else "success" if any(rx.search(path) for rx in t.success_pages) else None)
        if role:
            out.append({"id": t.id, "label": t.label, "role": role})
    return out


def segment_options(profiles: Iterable[Profile], k: int) -> dict[str, list[dict]]:
    """The values each segment dimension can take in this period, with at least k visitors each."""
    plist = list(profiles)
    first = {p.visitor_id: p.first.started_at.date() for p in plist if p.sessions}
    seen: dict[str, dict[str, set]] = {d: defaultdict(set) for d in SEGMENT_DIMS}
    for p in plist:
        for s in p.sessions:
            for d, v in _session_values(p, s, first).items():
                seen[d][v].add(p.visitor_id)
    return {d: sorted(({"value": v, "visitors": len(ids)} for v, ids in vals.items() if len(ids) >= k and v != "unknown"),
                      key=lambda x: -x["visitors"]) for d, vals in seen.items()}


def page_stats(profiles: Iterable[Profile], tax: Taxonomy, k: int, segment: Optional[dict[str, str]] = None,
               log: Optional[SuppressionLog] = None, limit: int = 200,
               overlay_profiles: Optional[Iterable[Profile]] = None) -> dict:
    """One row per page (normalised path) for the visits that match `segment`.
    When `overlay_profiles` supplies unlinked Mouseflow recordings, click-level friction is added
    as a separate per-page overlay without mixing into GA4 visitor counts or conversion rates."""
    plist = list(profiles)
    segment = {d: v for d, v in (segment or {}).items() if d in SEGMENT_DIMS and v and v != "all"}
    first = {p.visitor_id: p.first.started_at.date() for p in plist if p.sessions}
    visitors: dict[str, set] = defaultdict(set)
    views: Counter = Counter()
    entries: Counter = Counter()
    exits: Counter = Counter()
    struggled: dict[str, set] = defaultdict(set)
    converted_after: dict[str, set] = defaultdict(set)
    signals: dict[str, Counter] = defaultdict(Counter)
    seconds: dict[str, list] = defaultdict(list)
    in_segment: set = set()
    visits = 0
    for p in plist:
        for s in p.sessions:
            vals = _session_values(p, s, first)
            if any(vals[d] != v for d, v in segment.items()):
                continue
            in_segment.add(p.visitor_id)
            visits += 1
            pvs = [e for e in s.events if e.type == "pageview"]
            if not pvs:
                continue
            paths = [tax.normalize(e.url) for e in pvs]
            entries[paths[0]] += 1
            exits[paths[-1]] += 1
            goal_at = next((e.ts for e in s.events if tax.goal(e)), None)
            for i, (e, path) in enumerate(zip(pvs, paths)):
                visitors[path].add(p.visitor_id)
                views[path] += 1
                if i + 1 < len(pvs):
                    seconds[path].append(min(1800.0, (pvs[i + 1].ts - e.ts).total_seconds()))
                if goal_at and goal_at >= e.ts:
                    converted_after[path].add(p.visitor_id)
            for e in s.events:
                if e.type in STRUGGLE or (e.type == "search" and e.props.get("results") == 0):
                    path = tax.normalize(e.url) if e.url else None
                    if path in visitors:
                        struggled[path].add(p.visitor_id)
                        signals[path]["zero_results" if e.type == "search" else e.type] += 1
    # Unlinked Mouseflow overlay: page-level click friction only (device/country/region compatible).
    ov_visitors: dict[str, set] = defaultdict(set)
    ov_struggled: dict[str, set] = defaultdict(set)
    ov_signals: dict[str, Counter] = defaultdict(Counter)
    if overlay_profiles and not any(d in segment for d in ("channel", "visitor")):
        ov_list = list(overlay_profiles)
        ov_first = {p.visitor_id: p.first.started_at.date() for p in ov_list if p.sessions}
        for p in ov_list:
            for s in p.sessions:
                vals = _session_values(p, s, ov_first)
                if any(vals[d] != v for d, v in segment.items()):
                    continue
                for e in s.events:
                    if not e.url:
                        continue
                    path = tax.normalize(e.url)
                    if path not in visitors:
                        continue
                    if e.type == "pageview":
                        ov_visitors[path].add(p.visitor_id)
                    elif e.props.get("source") == "mouseflow" and e.type in STRUGGLE:
                        ov_visitors[path].add(p.visitor_id)
                        ov_struggled[path].add(p.visitor_id)
                        ov_signals[path][e.type] += 1

    rows = []
    for path, vis in visitors.items():
        if len(vis) < k:
            if log:
                log.add("page", len(vis))
            continue
        rule = tax.page(path)
        secs = sorted(seconds[path])
        row = {
            "path": path, "name": tax.page_name(path), "topic": rule.topic if rule else None, "stage": rule.stage if rule else None,
            "goal": next((label for rx, label in tax.goal_pages if rx.search(path)), None),
            "tasks": _task_roles(tax, path),
            "visitors": len(vis), "views": views[path],
            "entries": entries[path], "exit_rate": round(exits[path] / views[path], 3) if views[path] else None,
            "seconds": round(secs[len(secs) // 2]) if len(secs) >= k else None,
            "struggle_rate": round(len(struggled[path]) / len(vis), 3),
            "top_signal": signals[path].most_common(1)[0][0] if signals[path] else None,
            "top_signal_label": FRICTION_LABELS.get(signals[path].most_common(1)[0][0], "").split(" (")[0] if signals[path] else None,
            "converted_rate": round(len(converted_after[path]) / len(vis), 3),
        }
        if len(ov_visitors[path]) >= k and len(ov_struggled[path]) >= k:
            ov_sig = ov_signals[path].most_common(1)[0][0]
            row["click_friction_rate"] = round(len(ov_struggled[path]) / len(ov_visitors[path]), 3)
            row["click_signal"] = ov_sig
            row["click_signal_label"] = FRICTION_LABELS.get(ov_sig, "").split(" (")[0]
            row["click_recordings"] = len(ov_visitors[path])
        rows.append(row)
    rows.sort(key=lambda r: -r["visitors"])
    n = len(in_segment)
    return {"segment": segment, "visitors": n if n >= k else None, "visits": visits if n >= k else None,
            "pages": rows[:limit] if n >= k else [], "total_pages": len(rows) if n >= k else 0}
