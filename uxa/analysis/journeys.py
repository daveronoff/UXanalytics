"""Journey transitions, stage feeling/emotion scoring, and journey-map aggregation."""
from __future__ import annotations

import math
from collections import Counter, defaultdict

from ..privacy.policy import SuppressionLog, k_anonymize
from ..taxonomy import STAGES, Taxonomy
from .profiles import FRICTION_TYPES, Profile, med


# ------------------------------------------------------------------ journeys

def journey_stats(profiles: list[Profile], k: int, log: SuppressionLog | None = None) -> dict:
    n = len(profiles) or 1
    reach = Counter()
    transitions: Counter = Counter()
    paths: Counter = Counter()
    for p in profiles:
        for st in set(p.stages):
            reach[st] += 1
        path = ["entry", *p.stages, "converted" if p.converted else "exit"]
        for a, b in zip(path, path[1:]):
            transitions[(a, b)] += 1
        # stages in order of first visit; "↺" marks back-and-forth between them
        firsts = list(dict.fromkeys(p.stages))
        paths[" → ".join(firsts) + (" ↺" if len(p.stages) > len(firsts) else "")] += 1
    conv = [p for p in profiles if p.converted]
    safe_paths = k_anonymize(dict(paths), k, "journey_path", log, other_label="")
    safe_paths.pop("", None)
    entry_topics = Counter()
    for p in profiles:
        first_pv = next((e for e in p.first.events if e.type == "pageview"), None)
        if first_pv:
            entry_topics[first_pv.url.split("?")[0]] += 1
    return {
        "funnel": [{"stage": st, "visitors": reach[st], "share": round(reach[st] / n, 3)} for st in STAGES
                   if reach[st] == 0 or reach[st] >= k],
        "transitions": [{"from": a, "to": b, "visitors": c} for (a, b), c in transitions.most_common()
                        if c >= k],
        "top_paths": [{"path": pth, "visitors": c, "share": round(c / n, 3)} for pth, c in list(safe_paths.items())[:8]],
        "entry_pages": [{"url": u, "visitors": c} for u, c in
                        k_anonymize(dict(entry_topics), k, "entry_page", log, other_label="").items() if u][:8],
        "conversion_rate": round(len(conv) / n, 3),
        "median_sessions_to_convert": med([len(p.sessions) for p in conv]),
        "median_days_to_convert": med([p.active_days for p in conv]),
        "median_sessions": med([len(p.sessions) for p in profiles]),
    }


# ------------------------------------------------------------------ who


# ------------------------------------------------------------------ journey map

# "How it feels" compares each stage with the site's own baseline instead of a fixed cutoff, because
# how many friction signals a site produces depends mostly on the tools measuring it (Mouseflow records
# far more than GA4 lets us derive). A visitor *struggled* in a stage when the severity-weighted friction
# they hit there (FRICTION_WEIGHT: a rage click 1.0, a quick exit 0.3, ...) reaches `struggle_at`.
# The stage's struggle share is then compared with the share across all stages and visitors of the site:
#   ratio <= 1 / band   positive (clearly fewer people struggle than usual)
#   ratio >= band       frustrated (clearly more)
#   otherwise           neutral
# Stages where almost nobody struggles (below `floor`) are positive whatever the ratio.
# All three can be set per site in taxonomy.yaml under `feeling:`.
FEELING_DEFAULTS = {"struggle_at": 1.0, "band": 1.25, "floor": 0.02, "ceiling": 0.25}


def feeling_settings(tax: Taxonomy | None) -> dict:
    return {**FEELING_DEFAULTS, **(getattr(tax, "feeling", None) or {})}


def emotion_score(ratio: float, band: float = FEELING_DEFAULTS["band"]) -> float:
    """Struggle share relative to the site baseline -> mood from +2 (smooth) to -2 (frustrating).
    Logarithmic, so twice as many strugglers is as bad as half as many is good. The feeling
    thresholds (ratio = band, ratio = 1/band) land exactly on -0.5 and +0.5."""
    if ratio <= 0:
        return 2.0
    score = -0.5 * math.log(ratio) / math.log(band)
    return round(max(-2.0, min(2.0, score)), 2)


def feeling_label(share: float, ratio: float, band: float = FEELING_DEFAULTS["band"],
                  floor: float = FEELING_DEFAULTS["floor"], ceiling: float | None = None) -> str:
    if share < floor:
        return "positive"
    s = emotion_score(ratio, band)
    if ceiling is not None and share >= ceiling and s >= 0.5:
        return "neutral"
    return "positive" if s >= 0.5 else "frustrated" if s <= -0.5 else "neutral"


def _stage_struggle(profiles: list[Profile], tax: Taxonomy) -> tuple[dict[str, set], dict[str, set]]:
    """Per stage: the visitors who reached it, and those who struggled there."""
    from .aggregate import FRICTION_WEIGHT
    limit = feeling_settings(tax)["struggle_at"]
    reached: dict[str, set] = defaultdict(set)
    weight: dict[tuple, float] = defaultdict(float)
    for p in profiles:
        for s in p.sessions:
            current = None
            for e in s.events:
                if e.type == "pageview":
                    rule = tax.page(e.url) if e.url else None
                    if rule:
                        current = rule.stage
                        reached[current].add(p.visitor_id)
                elif e.type in FRICTION_TYPES and current:
                    weight[(current, p.visitor_id)] += FRICTION_WEIGHT.get(e.type, 0.5)
    struggled: dict[str, set] = defaultdict(set)
    for (st, vid), w in weight.items():
        if w >= limit - 1e-9:
            struggled[st].add(vid)
    return reached, struggled


def struggle_baseline(profiles: list[Profile], tax: Taxonomy) -> float:
    """Share of (visitor, stage) pairs in which the visitor struggled, across the whole site."""
    reached, struggled = _stage_struggle(profiles, tax)
    total = sum(len(v) for v in reached.values())
    return sum(len(v) for v in struggled.values()) / total if total else 0.0


def journey_map(profiles: list[Profile], tax: Taxonomy, k: int, log: SuppressionLog | None = None,
                baseline: float | None = None) -> dict:
    """Classic UX journey map: one column per stage with what people do, how it feels,
    what goes wrong and where they go next. All cells are k-anonymous.
    `baseline` is the site-wide struggle share (struggle_baseline); pass it when `profiles` is a
    subset such as one persona, so the persona is compared with the whole site, not with itself."""
    from .aggregate import FRICTION_LABELS, _page_key, pain_statement
    n = len(profiles) or 1
    fs = feeling_settings(tax)
    _, struggled = _stage_struggle(profiles, tax)
    if baseline is None:
        baseline = struggle_baseline(profiles, tax)
    reach: dict[str, set] = defaultdict(set)
    topic_vis: dict[str, dict[str, set]] = defaultdict(lambda: defaultdict(set))
    pageviews: Counter = Counter()
    friction: Counter = Counter()
    pain_vis: dict[str, dict[tuple, set]] = defaultdict(lambda: defaultdict(set))
    next_vis: dict[str, dict[str, set]] = defaultdict(lambda: defaultdict(set))
    dwell: dict[str, list] = defaultdict(list)
    converted_after: dict[str, set] = defaultdict(set)

    for p in profiles:
        for s in p.sessions:
            current = None
            last_pv = None
            for e in s.events:
                if e.type == "pageview":
                    rule = tax.page(e.url) if e.url else None
                    if last_pv is not None and current:
                        dwell[current].append(min(600.0, (e.ts - last_pv).total_seconds()))
                    last_pv = e.ts
                    if rule:
                        current = rule.stage
                        reach[current].add(p.visitor_id)
                        topic_vis[current][rule.topic].add(p.visitor_id)
                        pageviews[current] += 1
                elif e.type in FRICTION_TYPES and current:
                    friction[current] += 1
                    pain_vis[current][(e.type, _page_key(e.url, tax))].add(p.visitor_id)
        path = [*p.stages, "converted" if p.converted else "left the site"]
        for a, b in zip(path, path[1:]):
            next_vis[a][b].add(p.visitor_id)
        if p.converted:
            for st in set(p.stages):
                converted_after[st].add(p.visitor_id)

    stages = []
    for st in STAGES:
        vis = reach.get(st, set())
        if len(vis) < k:
            continue
        rate = friction[st] / max(1, pageviews[st])
        share = len(struggled.get(st, set())) / len(vis)
        ratio = share / baseline if baseline else 0.0
        topics = k_anonymize({t: len(v) for t, v in topic_vis[st].items()}, k, "journey_topic", log, other_label="")
        topics.pop("", None)
        pains = sorted(((sig, where, len(v)) for (sig, where), v in pain_vis[st].items() if len(v) >= k),
                       key=lambda x: -x[2])
        nxt = sorted(((b, len(v)) for b, v in next_vis[st].items() if len(v) >= k), key=lambda x: -x[1])
        nxt_total = sum(len(v) for v in next_vis[st].values()) or 1
        emo = emotion_score(ratio, fs["band"])
        if share < fs["floor"]:
            emo = max(0.5, emo)
        elif fs.get("ceiling") is not None and share >= fs["ceiling"] and emo >= 0.5:
            emo = 0.45
        stages.append({
            "stage": st,
            "visitors": len(vis),
            "share": round(len(vis) / n, 3),
            "doing": [{"topic": t, "visitors": c, "share": round(c / len(vis), 3)} for t, c in list(topics.items())[:3]],
            "friction_rate": round(rate, 3),
            "struggle_share": round(share, 3),
            "struggle_ratio": round(ratio, 2),
            "feeling": feeling_label(share, ratio, fs["band"], fs["floor"], fs.get("ceiling")),
            "emotion": emo,
            "median_seconds_per_page": round(sorted(dwell[st])[len(dwell[st]) // 2]) if dwell[st] else None,
            "pain": {"signal": pains[0][0], "signal_label": FRICTION_LABELS[pains[0][0]], "where": pains[0][1],
                     "visitors": pains[0][2], "statement": pain_statement(pains[0][0], pains[0][1], tax)} if pains else None,
            "next": [{"to": b, "visitors": c, "share": round(c / nxt_total, 3)} for b, c in nxt[:3]],
            "converted_later": round(len(converted_after[st]) / len(vis), 3),
        })
    return {"stages": stages, "visitors": len(profiles), "struggle_baseline": round(baseline, 3),
            "feeling_settings": fs}
