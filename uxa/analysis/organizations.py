"""Account-level (B2B) view: which organisations engage, how far, and with how many roles.

Shown only for organisations with >= k distinct pseudonymous visitors, so no individual
can be singled out as "the one person from company X". Per-role counts inside an
organisation are never shown, only the breadth of the buying committee.
"""
from __future__ import annotations

from collections import defaultdict
from statistics import mean

from ..privacy.policy import SuppressionLog
from ..taxonomy import STAGES, Taxonomy
from .profiles import Profile


def org_stats(profiles: dict[str, Profile], tax: Taxonomy, k: int, log: SuppressionLog) -> dict:
    by_org: dict[str, list[Profile]] = defaultdict(list)
    for p in profiles.values():
        if p.org:
            by_org[p.org.name].append(p)
    rows = []
    for name, members in by_org.items():
        if len(members) < k:
            log.add("organization", len(members))
            continue
        org = members[0].org
        stages = [STAGES.index(p.furthest_stage) for p in members if p.furthest_stage]
        topics = defaultdict(int)
        for p in members:
            for t in p.topics:
                topics[t] += 1
        rows.append({
            "name": name, "domain": org.domain, "industry": org.industry, "size_band": org.size_band,
            "country": org.country, "visitors": len(members),
            "committee_breadth": len({p.role for p in members if p.role}),
            "furthest_stage": STAGES[max(stages)] if stages else None,
            "avg_intent": round(mean(p.intent for p in members), 1),
            "converted": any(p.converted for p in members),
            "top_topics": [t for t, _ in sorted(topics.items(), key=lambda kv: -kv[1])[:4]],
        })
    identified = sum(1 for p in profiles.values() if p.org)
    return {
        "coverage": round(identified / len(profiles), 3) if profiles else 0,
        "organizations": sorted(rows, key=lambda r: (-r["visitors"], -r["avg_intent"])),
    }
