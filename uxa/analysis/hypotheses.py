"""Hybrid personas: hypotheses (ours or the team's sedcards) tested against behaviour groups.

1. Behaviour groups come from clustering (personas.py).
2. Each hypothesis is scored against each group:
     0.45 x topic fit   (cosine of expected vs observed content mix)
   + 0.40 x role fit    (share of the group whose behaviour points to the hypothesised role)
   + 0.15 x task fit    (cosine of expected vs observed task attempts)
3. Greedy one-to-one assignment, best scores first, minimum 0.3.
   Groups no hypothesis explains become "unexplained groups"; hypotheses no group supports
   are reported as "not supported by the data".
"""
from __future__ import annotations

import math
from collections import Counter
from pathlib import Path
from typing import Any, Optional

import yaml

from ..jtbd import use_jobs
from ..taxonomy import Taxonomy
from .confidence import claim, size_factor
from .profiles import Profile, _normalise_role

MIN_FIT = 0.3
# Retention threshold for hypotheses already established in the continuity registry (hysteresis).
RETAIN_FIT = 0.22
# Match strength bands shown in the app (frontend/src/views/fit.ts mirrors these).
FIT_MODERATE = 0.45
FIT_STRONG = 0.6


def load_hypotheses(site_dir: Path) -> list[dict]:
    p = site_dir / "personas.yaml"
    if not p.exists():
        return []
    with open(p) as f:
        return [{**use_jobs(h), "source": "assumption"} for h in yaml.safe_load(f).get("hypotheses", [])]


# ------------------------------------------------------------------ team sedcards

CARD_TEMPLATE = {
    "personas": [{
        "name": "Dr. Lena",
        "title": "Immunology postdoc",
        "role": "Postdoctoral researcher",
        "description": "Isolates T cells for functional assays in an academic lab.",
        "goals": ["Find the right MicroBeads for my cell type", "Follow a proven protocol"],
        "key_pages": ["/products/cd4-microbeads-human.html", "protocols and MACS Handbook"],
        "channels": ["organic", "referral"],
        "devices": ["desktop"],
        "age": "25-34",
        "gender": "female",
    }]
}


CHANNEL_WORDS = {"linkedin": "social", "facebook": "social", "twitter": "social", "x": "social", "instagram": "social",
                 "xing": "social", "google": "organic", "seo": "organic", "search": "organic", "bing": "organic",
                 "ads": "paid", "sea": "paid", "ppc": "paid", "newsletter": "email", "mail": "email",
                 "chatgpt": "ai_assistant", "ai": "ai_assistant", "perplexity": "ai_assistant",
                 "pubmed": "referral", "publications": "referral", "bookmark": "direct", "type-in": "direct"}


def _channel(c: str) -> str:
    c = str(c).lower().strip()
    return CHANNEL_WORDS.get(c, c.replace(" ", "_"))


def card_to_hypothesis(card: dict, tax: Taxonomy, i: int) -> dict:
    topics: Counter = Counter()
    for kp in card.get("key_pages", []) or []:
        kp = str(kp)
        rule = tax.page(kp) if kp.startswith("/") else None
        topic = rule.topic if rule else kp
        topics[topic] += 1
    role = _normalise_role(card.get("role") or card.get("title"), tax)
    return {
        "id": f"team_{i}", "source": "team", "alias": str(card.get("name") or f"Team persona {i + 1}")[:40],
        "title": str(card.get("title") or card.get("role") or "")[:60], "role": role,
        "summary": str(card.get("description") or "")[:400], "goals": [str(g)[:120] for g in card.get("goals", []) or []],
        "topics": dict(topics), "tasks": [], "channels": list(dict.fromkeys(_channel(c) for c in card.get("channels", []) or [])),
        "devices": [str(d).lower() for d in card.get("devices", []) or []],
        "age": card.get("age"), "gender": card.get("gender"), "raw": card,
    }


def parse_cards(data: Any) -> list[dict]:
    if isinstance(data, dict):
        data = data.get("personas", [])
    if not isinstance(data, list):
        raise ValueError("Expected a list of personas or {\"personas\": [...]}")
    cards = [c for c in data if isinstance(c, dict) and (c.get("name") or c.get("title"))]
    if not cards:
        raise ValueError("No persona cards with a name or title found")
    return cards[:30]


# ------------------------------------------------------------------ scoring

from ._utils import cos as _cos


def group_signature(members: list[Profile]) -> dict:
    topics: Counter = Counter()
    tasks: Counter = Counter()
    roles: Counter = Counter()
    channels: Counter = Counter()
    devices: Counter = Counter()
    for p in members:
        tot = sum(p.topics.values()) or 1
        for t, c in p.topics.items():
            topics[t] += c / tot
        for t in {a.task_id for a in p.tasks}:
            tasks[t] += 1
        roles[p.role] += 1
        channels[p.channel] += 1
        devices[p.device] += 1
    n = len(members) or 1
    return {"n": len(members), "topics": dict(topics), "tasks": {k: v / n for k, v in tasks.items()},
            "roles": {k: v / n for k, v in roles.items()}, "channels": {k: v / n for k, v in channels.items()},
            "devices": {k: v / n for k, v in devices.items()}}


def fit(h: dict, sig: dict) -> dict:
    topic = _cos(h.get("topics", {}), sig["topics"])
    role = sig["roles"].get(h.get("role"), 0.0) if h.get("role") else 0.0
    tasks = _cos({t: 1.0 for t in h.get("tasks", [])}, sig["tasks"]) if h.get("tasks") else topic
    score = 0.45 * topic + 0.40 * role + 0.15 * tasks
    return {"score": round(score, 3), "topic": round(topic, 2), "role": round(role, 2), "tasks": round(tasks, 2)}


def visitor_fit(h: dict, p: Profile) -> tuple[float, float]:
    """(score, topic_cos) of a single visitor against a persona hypothesis anchor."""
    topic = _cos(h.get("topics", {}), p.topics)
    h_role = h.get("role")
    if not h_role:
        role = 0.0
    elif p.role_source == "declared" and p.role:
        if p.role_scores:
            role = (0.75 if p.role == h_role else 0.0) + 0.25 * p.role_scores.get(h_role, 0.0)
        else:
            role = 1.0 if p.role == h_role else 0.0
    else:
        role = p.role_scores.get(h_role, 0.0)
    h_tasks = h.get("tasks") or []
    if h_tasks and p.tasks:
        tasks = _cos({t: 1.0 for t in h_tasks}, {a.task_id: 1.0 for a in p.tasks})
    else:
        tasks = topic
    return 0.45 * topic + 0.40 * role + 0.15 * tasks, topic


def dominant_role(sig: dict) -> Optional[str]:
    """Most frequent non-null role in a group signature."""
    known = [(r, sh) for r, sh in sig["roles"].items() if r]
    return max(known, key=lambda kv: kv[1])[0] if known else None


def workflow_similarity(sig_a: dict, sig_b: dict) -> tuple[float, float]:
    """(workflow_sim, topic_cos) between two behaviour groups across content topics, roles, and tasks."""
    topic = _cos(sig_a["topics"], sig_b["topics"])
    roles_a = {str(k): v for k, v in sig_a["roles"].items() if k}
    roles_b = {str(k): v for k, v in sig_b["roles"].items() if k}
    role = _cos(roles_a, roles_b)
    tasks = _cos(sig_a["tasks"], sig_b["tasks"]) if (sig_a["tasks"] and sig_b["tasks"]) else topic
    return 0.55 * topic + 0.25 * role + 0.20 * tasks, topic


def assign(hyps: list[dict], sigs: dict[str, dict],
           active_ids: Optional[set[str]] = None) -> dict[str, tuple[dict, dict]]:
    """cluster id -> (hypothesis, fit). Greedy one-to-one with hysteresis for established hypotheses."""
    pairs = sorted(((fit(h, s), h, cid) for h in hyps for cid, s in sigs.items()), key=lambda x: -x[0]["score"])
    used_h, used_c, out = set(), set(), {}
    for f, h, cid in pairs:
        if f["score"] < MIN_FIT or h["id"] in used_h or cid in used_c:
            continue
        used_h.add(h["id"])
        used_c.add(cid)
        out[cid] = (h, f)
    if active_ids:
        for f, h, cid in pairs:
            if h["id"] not in active_ids or f["score"] < RETAIN_FIT or h["id"] in used_h or cid in used_c:
                continue
            used_h.add(h["id"])
            used_c.add(cid)
            out[cid] = (h, f)
    return out


def identity_claim(h: Optional[dict], f: Optional[dict], sig: dict, role_label: Optional[str],
                   validation: Optional[dict] = None, cap: float = 0.7) -> dict:
    """How sure are we that this behaviour group is who we say it is?"""
    n = sig["n"]
    if h is None:
        top_role = max(sig["roles"].items(), key=lambda kv: kv[1]) if sig["roles"] else (None, 0)
        score = 0.6 * top_role[1] * size_factor(n)
        return claim("assumption", min(score, 0.45),
                     why=f"No persona hypothesis fits this group; named after its most likely role "
                         f"({round(100 * top_role[1])}% of members).",
                     validate="Look at this group's top pages and searches, then interview 3 to 5 people who match.",
                     improve_with=["survey", "persona_cards"])
    score = (0.5 * f["score"] / 0.8 + 0.5 * f["role"]) * size_factor(n)
    why = (f"Matches the hypothesis “{h['alias']}, {h['title']}” with fit {f['score']:.2f}: content mix "
           f"{f['topic']:.2f}, {round(100 * f['role'])}% of members behave like {role_label or 'that role'}, "
           f"based on {n} visitors." + ("" if validation and validation.get("answers", 0) >= 5 else " No self-reported data."))
    if score > cap:
        why += (f" Capped at {cap:.2f}: reading behaviour alone cannot prove a job role"
                + (" unless the content is unambiguous." if cap > 0.7 else "."))
    out = claim("assumption", min(score, cap), why=why, validate=h.get("validate", ""),
                improve_with=["survey", "crm", "persona_cards"])
    if validation and validation.get("answers", 0) >= 5:
        agree = validation["agree_share"]
        sample = min(1.0, validation["answers"] / 30)
        out = claim("validated" if agree >= 0.6 else "assumption",
                    min(0.95, max(score, agree * sample)) if agree >= 0.6 else min(score, agree),
                    why=why + f" Survey: {validation['answers']} members answered, {round(100 * agree)}% "
                              f"describe a matching role.", validate=h.get("validate", ""))
    return out


# ------------------------------------------------------------------ comparing a team sedcard with the data

def compare_card(card_h: dict, persona: dict, sig: dict, f: dict, tax: Taxonomy) -> dict:
    checks = []
    role_label = tax.roles.get(card_h.get("role")) if card_h.get("role") else None
    top_roles = sorted(sig["roles"].items(), key=lambda kv: -kv[1])
    top_role_labels = [tax.roles.get(r, r) for r, _ in top_roles if r][:3]
    if card_h.get("role"):
        share = sig["roles"].get(card_h["role"], 0)
        verdict = "confirmed" if top_roles and top_roles[0][0] == card_h["role"] else "partly" if share >= 0.15 else "contradicted"
        checks.append({"field": "Role", "card": card_h["raw"].get("role") or card_h["title"],
                       "data": f"{round(100 * share)}% behave like {role_label}; most common: {top_role_labels[0] if top_role_labels else 'unknown'}",
                       "verdict": verdict, **claim("assumption", 0.4 + 0.5 * share, why="Role inferred from content and referrers.")})
    else:
        checks.append({"field": "Role", "card": card_h["raw"].get("role") or "–", "data": "The role on the card does not match any known role.",
                       "verdict": "not testable", **claim("assumption", 0.2)})
    top_topics = [t for t, _ in sorted(sig["topics"].items(), key=lambda kv: -kv[1])[:8]]
    card_topics = list(card_h.get("topics", {}))
    if card_topics:
        hit = [t for t in card_topics if t in top_topics]
        verdict = "confirmed" if len(hit) == len(card_topics) else "partly" if hit else "contradicted"
        checks.append({"field": "Key pages", "card": ", ".join(card_topics), "data": "Most read: " + ", ".join(top_topics[:4]),
                       "verdict": verdict, **claim("measured", why="Page views per topic.")})
    top_ch = [c for c, _ in sorted(sig["channels"].items(), key=lambda kv: -kv[1])[:2]]
    if card_h.get("channels"):
        hit = [c for c in card_h["channels"] if c in top_ch]
        checks.append({"field": "Channels", "card": ", ".join(card_h["channels"]),
                       "data": ", ".join(f"{c} {round(100 * sig['channels'][c])}%" for c in top_ch),
                       "verdict": "confirmed" if hit else "contradicted", **claim("measured", why="First-touch channel in GA4.")})
    if card_h.get("devices"):
        top_dev = max(sig["devices"].items(), key=lambda kv: kv[1])[0]
        checks.append({"field": "Device", "card": ", ".join(card_h["devices"]),
                       "data": f"mostly {top_dev} ({round(100 * sig['devices'][top_dev])}%)",
                       "verdict": "confirmed" if top_dev in card_h["devices"] else "contradicted", **claim("measured", why="Device category in GA4.")})
    demo = persona.get("demographics_estimate")
    for dim, key in (("gender", "gender"), ("age", "age")):
        if card_h.get(key):
            if demo and demo.get(dim):
                top = demo[dim][0]["label"] if demo[dim] else None
                checks.append({"field": dim.capitalize(), "card": str(card_h[key]), "data": f"Google estimate: mostly {top}",
                               "verdict": "confirmed" if top == str(card_h[key]).lower() else "partly",
                               **claim("assumption", 0.35, why="Estimated from Google's age/gender of the pages this group reads.")})
            else:
                checks.append({"field": dim.capitalize(), "card": str(card_h[key]), "data": "No age or gender data connected.",
                               "verdict": "not testable", **claim("assumption", 0.1)})
    goal_checks = []
    for g in card_h.get("goals", []):
        words = {w for w in g.lower().split() if len(w) > 3}
        best = max(persona["tasks"], key=lambda t: len(words & set((t["label"] + " " + t["job"]["motivation"]).lower().split())), default=None)
        if best and words & set((best["label"] + " " + best["job"]["motivation"]).lower().split()):
            goal_checks.append(f"“{g}” matches the task “{best['label']}” ({round(100 * best['visitors'] / max(1, persona['visitors']))}% try it, {round(100 * best['success_rate'])}% succeed)")
        else:
            goal_checks.append(f"“{g}” cannot be checked with web analytics")
    if goal_checks:
        checks.append({"field": "Goals", "card": "; ".join(card_h["goals"]), "data": "; ".join(goal_checks),
                       "verdict": "partly", **claim("assumption", 0.4, why="Goals are matched to observed tasks by keywords.")})

    suggestions = []
    card_text = " ".join(card_h.get("goals", [])).lower()
    for t in persona["tasks"][:6]:
        share = t["visitors"] / max(1, persona["visitors"])
        if share >= 0.3 and not set(t["label"].lower().split()) & set(card_text.split()):
            suggestions.append(f"Add the goal “{t['label']}”: {round(100 * share)}% of this group try it.")
    for c in top_ch:
        if card_h.get("channels") and c not in card_h["channels"] and sig["channels"][c] >= 0.2:
            suggestions.append(f"Add “{c}” as a channel: {round(100 * sig['channels'][c])}% arrive this way.")
    for t in top_topics[:4]:
        if t not in card_topics:
            suggestions.append(f"Add “{t}” to key pages: it is among the most read topics.")
    if persona["pains"]:
        suggestions.append(f"Add the pain point: {persona['pains'][0]['statement']}")
    return {"card": card_h["raw"], "card_id": card_h["id"], "fit": f, "checks": checks, "suggestions": suggestions[:6]}
