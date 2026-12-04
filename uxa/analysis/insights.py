"""Turn the numbers into short, grouped, plain-language findings.

Each insight: {group, tone, icon, title, text}. Groups: trends, audience, jobs, pains, journeys.
Tone: positive | negative | neutral (drives the status icon in the UI).
"""
from __future__ import annotations

GROUPS = [
    {"id": "trends", "label": "What changed", "icon": "trending-up"},
    {"id": "audience", "label": "Who comes", "icon": "users"},
    {"id": "jobs", "label": "What they try to do", "icon": "target"},
    {"id": "pains", "label": "Where it hurts", "icon": "triangle-alert"},
    {"id": "journeys", "label": "How they move", "icon": "route"},
]


def _pct(x: float) -> str:
    return f"{round(100 * x)}%"


def _signed(x: float) -> str:
    if abs(x) < 0.005:
        return "±0%"
    return f"{'+' if x >= 0 else '−'}{abs(round(100 * x))}%"


def _solid(pain: dict, min_exposed: int = 40) -> bool:
    """Only headline pain trends seen by enough visitors in both periods."""
    e = pain.get("exposed_visitors", {})
    return min(e.get("current", 0), e.get("previous", 0)) >= min_exposed


def _short(label: str) -> str:
    return label.split(" (")[0]


def headline_insights(r: dict) -> dict:
    out: list[dict] = []

    def add(group, tone, icon, title, text, basis="derived", score=0.7):
        out.append({"group": group, "tone": tone, "icon": icon, "title": title, "text": text,
                    "basis": basis, "confidence": "high" if score >= 0.75 else "medium" if score >= 0.5 else "low"})

    t = r.get("trends", {})
    per = t.get("periods", {})
    ch = per.get("change", {})
    days = per.get("days", 30)

    # ---------------------------------------------------------------- trends
    if ch.get("visitors") is not None:
        add("trends", "positive" if ch["visitors"] >= 0 else "negative", "users",
            f"Visitors {_signed(ch['visitors'])}",
            f"{per['current']['visitors']:,} visitors in this period vs {per['previous']['visitors']:,} in the {days} days before.", "measured", 0.9)
    if per and per["current"]["conversion_rate"] is not None and per["previous"]["conversion_rate"] is not None:
        c, pv = per["current"]["conversion_rate"], per["previous"]["conversion_rate"]
        add("trends", "positive" if c >= pv else "negative", "target",
            f"Conversion {_pct(c)} ({'+' if c >= pv else '−'}{abs(round(100 * (c - pv), 1))} pts)",
            f"Share of visitors who reached a goal in this period, vs {_pct(pv)} in the {days} days before.", "measured", 0.9)
    for pain in t.get("pains", []):
        ev = pain.get("linked_event")
        if pain["direction"] in ("rising", "new") and ev and ev["effect"] == "up" and _solid(pain):
            add("trends", "negative", "triangle-alert", f"{_short(pain['signal_label'])} up after “{ev['label']}”",
                f"{pain['statement']} Affected share of visitors on that page went from {_pct(pain['previous_share'])} "
                f"to {_pct(pain['current_share'])}; the rise starts with the event on {ev['start']}.", "assumption", 0.5)
            break
    for pain in t.get("pains", []):
        ev = pain.get("linked_event")
        if pain["direction"] in ("falling", "resolved") and ev and ev["effect"] == "down" and _solid(pain) \
                and ev["kind"] == "release":
            add("trends", "positive", "circle-check", f"“{ev['label']}” worked",
                f"{_short(pain['signal_label'])} on {pain['where']} fell from {_pct(pain['previous_share'])} "
                f"to {_pct(pain['current_share'])} of visitors on that page.", "assumption", 0.5)
            break
    growing = [c for c in t.get("channels", []) if (c["change"] or 0) > 0.15 and c["current_share"] >= 0.02]
    if growing:
        c = max(growing, key=lambda c: c["change"])
        add("trends", "neutral", "bot" if c["channel"] == "ai_assistant" else "share-2",
            f"{c['channel'].replace('_', ' ').capitalize().replace('Ai ', 'AI ')} traffic {_signed(c['change'])}",
            f"{_pct(c['current_share'])} of visitors came this way at least once in this period "
            f"(was {_pct(c['previous_share'])}). First-touch shares on the Overview count only how people first arrived.", "measured", 0.9)

    # ---------------------------------------------------------------- audience
    personas = r.get("personas", [])
    if personas:
        big = max(personas, key=lambda p: p["visitors"])
        bounced = (r.get("metrics") or {}).get("bounced_visitors", 0)
        bounce_note = f" ({bounced:,} single-page visits excluded from personas)" if bounced else ""
        add("audience", "neutral", big.get("icon", "user"), f"{big['alias']} is the largest group",
            f"{big['name']}: {_pct(big['share'])} of engaged visitors{bounce_note}.", "assumption",
            big.get("claims", {}).get("identity", {}).get("score", 0.5))
        movers = [p for p in personas if p.get("trend", {}).get("change") is not None]
        if movers:
            up = max(movers, key=lambda p: p["trend"]["change"])
            if up["trend"]["change"] > 0.1:
                add("audience", "positive", "trending-up", f"{up['alias']} is growing fastest",
                    f"{up['name']}: {_signed(up['trend']['change'])} active visitors vs the previous {days} days.", "assumption", 0.55)
            down = min(movers, key=lambda p: p["trend"]["change"])
            if down["trend"]["change"] < -0.1:
                add("audience", "negative", "trending-down", f"{down['alias']} is shrinking",
                    f"{down['name']}: {_signed(down['trend']['change'])} vs the previous {days} days.", "assumption", 0.55)
    orgs = r.get("organizations", {}).get("organizations", [])
    hot = [o for o in orgs if not o["converted"] and o["furthest_stage"] in ("decision", "onboarding")
           and o["committee_breadth"] >= 2]
    if hot:
        add("audience", "neutral", "building-2", f"{len(hot)} organisations deciding",
            f"Several roles from {', '.join(o['name'] for o in hot[:3])} are in the decision stage without converting yet.")

    # ---------------------------------------------------------------- jobs
    tasks = r.get("tasks", [])
    if tasks:
        opp = next((x for x in tasks if x["satisfaction"] < x["importance"]), tasks[0])
        add("jobs", "negative", "target", f"Underserved: {opp['label']}",
            f"{opp['visitors']:,} visitors try it, {_pct(opp['success_rate'])} succeed (opportunity {opp['opportunity']}).")
        best = max(tasks, key=lambda x: x["success_rate"])
        add("jobs", "positive", "circle-check", f"Works well: {best['label']}",
            f"{_pct(best['success_rate'])} of {best['visitors']:,} visitors succeed.")
    changed = sorted(t.get("tasks", []), key=lambda x: x["change_points"])
    if changed and changed[0]["change_points"] < -0.05:
        x = changed[0]
        add("jobs", "negative", "trending-down", f"Getting harder: {x['label']}",
            f"Success fell from {_pct(x['previous'])} in the {days} days before to {_pct(x['current'])} in this period.")

    # ---------------------------------------------------------------- pains
    if r.get("pains"):
        p = r["pains"][0]
        add("pains", "negative", "triangle-alert", f"Top pain: {_pct(p['share'])} of visitors", p["statement"])
    gaps = r.get("needs", {}).get("content_gaps", [])
    if gaps:
        add("pains", "negative", "search-x", "Searches that find nothing" if r["needs"].get("content_gaps_basis") == "measured"
            else "Searches people struggle with",
            ", ".join(f"“{g['query']}”" for g in gaps[:4]) + ".")

    # ---------------------------------------------------------------- journeys
    jm = r.get("journey_map", {}).get("stages", [])
    if jm:
        worst = max(jm, key=lambda s: (s.get("struggle_ratio", 0), s["friction_rate"]))
        add("journeys", "negative" if worst["feeling"] == "frustrated" else "neutral", "frown",
            f"Roughest stage: {worst['stage']}",
            f"{_pct(worst.get('struggle_share', 0))} of visitors struggle here, "
            f"{worst.get('struggle_ratio', 0):.1f}× the site average"
            + (f"; main issue: {_short(worst['pain']['signal_label']).lower()} on {worst['pain']['where']}."
               if worst["pain"] else "."), "assumption", worst.get("claims", {}).get("feeling", {}).get("score", 0.4))
        leaving = [(s, next((n["share"] for n in s["next"] if n["to"] == "left the site"), 0)) for s in jm]
        st, share = max(leaving, key=lambda x: x[1])
        add("journeys", "neutral", "log-out", f"Most leave after {st['stage']}",
            f"{_pct(share)} of visitors in this stage leave the site without a next step.")
    j = r.get("journeys", {})
    if j.get("median_sessions_to_convert"):
        add("journeys", "neutral", "clock", f"{j['median_sessions_to_convert']:g} visits to convert",
            f"Median across converting visitors, over {j['median_days_to_convert']:g} days.", "measured", 0.9)

    return {"groups": GROUPS, "items": out}
