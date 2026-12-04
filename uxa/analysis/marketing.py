"""Marketing view: which channels, sources, campaigns and landing pages bring which people, and
whether those visits reach a goal. Cohort-level and k-anonymous like everything else: a row with
fewer than k visitors is left out, and so is any persona share inside a row below k.

A visit counts for the channel, source, campaign and landing page it arrived with; a visitor counts for
every row one of their visits arrived through. Each row's key conversion rate uses the app's one definition
(share of these visitors who reached a key conversion in the period, in any visit), so the rows sit around the
headline rate instead of all below it. The share that converted in a visit from that row itself (last touch)
is shown next to it. No other attribution model, so the numbers can be checked by hand.
"""
from __future__ import annotations

import re
from collections import Counter, defaultdict
from typing import Iterable, Optional

from ..privacy.policy import SuppressionLog
from ..taxonomy import Taxonomy
from .profiles import Profile


def _row(sessions: list, tax: Taxonomy, k: int, persona_of: dict[str, tuple[str, str]],
         all_visitors: int, alias_of: dict[str, str] | None = None) -> Optional[dict]:
    vis = {p.visitor_id for p, _ in sessions}
    if len(vis) < k:
        return None
    conv_any = {p.visitor_id for p, _ in sessions if p.converted}
    conv = {p.visitor_id for p, s in sessions if any(tax.goal(e) for e in s.events)}
    single = sum(1 for _, s in sessions if len(s.pageviews) <= 1)
    pages = sum(len(s.pageviews) for _, s in sessions)
    personas = Counter(persona_of[v][0] for v in vis if v in persona_of)
    aliases = alias_of or {i: a for i, a in persona_of.values()}
    mix = [{"id": pid, "alias": aliases[pid], "visitors": n,
            "share": round(n / len(vis), 3)} for pid, n in personas.most_common() if n >= k][:3]
    goals = Counter(g for _, s in sessions for g in {tax.goal(e) for e in s.events} if g)
    return {
        "visitors": len(vis), "visits": len(sessions),
        "share": round(len(vis) / all_visitors, 3) if all_visitors else 0,
        "converted": len(conv_any) if len(conv_any) >= k or not conv_any else None,
        "conversion_rate": round(len(conv_any) / len(vis), 3),
        "conversion_rate_in_visit": round(len(conv) / len(vis), 3),
        "single_page_rate": round(single / len(sessions), 3),
        "pages_per_visit": round(pages / len(sessions), 1),
        "personas": mix,
        "top_goal": next((g for g, n in goals.most_common(1) if n >= k), None),
    }


def _table(groups: dict[str, list], tax: Taxonomy, k: int, log: Optional[SuppressionLog], dim: str,
           persona_of: dict, all_visitors: int, limit: int = 25, extra=None,
           alias_of: dict[str, str] | None = None) -> list[dict]:
    rows = []
    for key, ss in groups.items():
        r = _row(ss, tax, k, persona_of, all_visitors, alias_of=alias_of)
        if r is None:
            if log:
                log.add(dim, len({p.visitor_id for p, _ in ss}))
            continue
        r = {"key": key, **r, **(extra(key, ss) if extra else {})}
        rows.append(r)
    rows.sort(key=lambda r: -r["visitors"])
    return rows[:limit]


def _campaign_name(tag: str, tax: Taxonomy) -> str:
    """A utm_campaign tag in words: "macs-cell-separation-hero-days" -> "MACS cell separation hero days"."""
    words = tax.display_words(re.sub(r"[-_+]+", " ", tag or "").strip())
    return words[:1].upper() + words[1:] if words else tag


def marketing_stats(profiles: Iterable[Profile], tax: Taxonomy, k: int, log: Optional[SuppressionLog],
                    persona_of: dict[str, tuple[str, str]]) -> dict:
    """`profiles` hold the period's visits; `persona_of` maps a visitor to (persona id, alias)."""
    plist = list(profiles)
    sessions = [(p, s) for p in plist for s in p.sessions]
    n = len(plist)
    by_channel: dict[str, list] = defaultdict(list)
    by_source: dict[str, list] = defaultdict(list)
    by_campaign: dict[str, list] = defaultdict(list)
    by_landing: dict[str, list] = defaultdict(list)
    for p, s in sessions:
        by_channel[s.channel].append((p, s))
        if s.referrer_domain:
            by_source[s.referrer_domain].append((p, s))
        if s.campaign:
            by_campaign[s.campaign].append((p, s))
        first = next((e for e in s.events if e.type == "pageview"), None)
        if first:
            by_landing[tax.normalize(first.url)].append((p, s))

    def channel_of(_key, ss):
        return {"channel": Counter(s.channel for _, s in ss).most_common(1)[0][0]}

    def campaign_extra(_key, ss):
        days = sorted(s.started_at.date() for _, s in ss)
        land = Counter(tax.normalize(next((e.url for e in s.events if e.type == "pageview"), "")) for _, s in ss)
        top = next((u for u, c in land.most_common(1) if u and c >= k), None)
        return {"name": _campaign_name(_key, tax), "first_day": days[0].isoformat(), "last_day": days[-1].isoformat(),
                "landing_page": top, "landing_name": tax.page_name(top) if top else None,
                **channel_of(_key, ss)}

    def landing_extra(key, ss):
        rule = tax.page(key)
        return {"name": tax.page_name(key), "topic": rule.topic if rule else None, "stage": rule.stage if rule else None, **channel_of(key, ss)}

    alias_of = {i: a for i, a in persona_of.values()}
    return {
        "visitors": n,
        "visits": len(sessions),
        "conversion_rate": round(sum(p.converted for p in plist) / n, 3) if n else None,
        "channels": _table(by_channel, tax, k, log, "channel", persona_of, n, alias_of=alias_of),
        "sources": _table(by_source, tax, k, log, "source", persona_of, n, limit=15, alias_of=alias_of),
        "campaigns": _table(by_campaign, tax, k, log, "campaign", persona_of, n, extra=campaign_extra, alias_of=alias_of),
        "landing_pages": _table(by_landing, tax, k, log, "landing_page", persona_of, n, extra=landing_extra, alias_of=alias_of),
        "campaign_coverage": round(sum(1 for _, s in sessions if s.campaign) / len(sessions), 3) if sessions else 0,
    }
