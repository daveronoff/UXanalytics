"""Draft a persona hypothesis for a behaviour group no hypothesis explains.

Two drafters:

* rules (always available): picks the most likely role, the main tasks and needs, and
  writes a hypothesis from templates.
* Claude (opt-in): an admin saves a Claude API key in Studio & Admin › Connectors (see uxa/ai_key.py),
  or the server sets UXA_AI_DRAFTS=1 and an Anthropic credential (ANTHROPIC_API_KEY or an
  `ant auth login` profile).

Privacy: the drafter only ever sees the group's aggregated, k-anonymous profile (shares of
content, tasks, channels, devices, inferred roles, and search terms used by at least k
visitors). No visitor ids, sessions, URLs with parameters or individual records are sent.

A draft is always an assumption with low confidence until a person accepts it, and even then
it is tested against the data like every other hypothesis.
"""
from __future__ import annotations

import json
import logging
from typing import Any, Optional

from .. import ai_key
from ..taxonomy import Taxonomy

log = logging.getLogger(__name__)
MODEL = "claude-opus-5-5"


def group_profile(p: dict, tax: Taxonomy) -> dict:
    """Aggregated, k-anonymous description of one behaviour group."""
    n = max(1, p["visitors"])
    stages = [s for s in p["journey_map"]["stages"]]
    terms = [t["term"] for t in p["needs"].get("search_terms", [])]
    phrases = [t for t in terms if " " in t]
    terms = phrases + [t for t in terms if " " not in t and not any(t in ph.split() for ph in phrases)]
    return {
        "visitors": p["visitors"],
        "share_of_engaged_visitors": p["share"],
        "most_read_content": p.get("content_mix", [])[:10],
        "tasks_attempted": [{"task": t["label"], "share_attempting": round(t["visitors"] / n, 2),
                             "success_rate": t["success_rate"]} for t in sorted(p["tasks"], key=lambda t: -t["visitors"])[:6]],
        "searches": terms[:8],
        "searches_that_fail": [g["query"] for g in p["needs"].get("content_gaps", [])[:6]],
        "inferred_roles": [{"role": v["label"], "share": v["share"]} for v in p["who"]["role"]["values"][:4]],
        "channels": [{"channel": v["label"], "share": v["share"]} for v in p["who"]["channel"]["values"][:4]],
        "devices": [{"device": v["label"], "share": v["share"]} for v in p["who"]["device"]["values"][:3]],
        "journey_stages_reached": [{"stage": s["stage"], "share": s["share"], "feeling": s["feeling"]} for s in stages],
        "main_pains": [x["statement"] for x in p["pains"][:3]],
        "conversion_rate": p["metrics"]["conversion_rate"],
        "first_seen": (p.get("continuity") or {}).get("first_seen"),
    }


def _role_id(tax: Taxonomy, label: Optional[str]) -> Optional[str]:
    return next((k for k, v in tax.roles.items() if v == label), None)


def rule_draft(profile: dict, tax: Taxonomy, used_aliases: set[str]) -> dict:
    role_label = profile["inferred_roles"][0]["role"] if profile["inferred_roles"] else None
    role = _role_id(tax, role_label)
    top_topics = [t["topic"] for t in profile["most_read_content"][:3]]
    tasks = [t["task"] for t in profile["tasks_attempted"][:3]]
    searches = profile["searches"][:3]
    focus = searches[0] if searches else (top_topics[0] if top_topics else "the site")
    base = tax.role_titles.get(role_label, (role_label or "visitor").lower())
    return {
        "alias": _free_alias(used_aliases),
        "title": f"{base} interested in {focus}",
        "role": role,
        "summary": (f"{tax.role_nouns.get(role_label, 'A visitor')[0].upper()}{tax.role_nouns.get(role_label, 'a visitor')[1:]} "
                    f"who mostly reads {', '.join(top_topics) or 'a mix of pages'}"
                    + (f" and searches for {', '.join(searches)}" if searches else "") + "."),
        "jobs": [f"{t.lower()}" for t in tasks],
        "topics": {t["topic"]: round(1 + 3 * t["share"], 1) for t in profile["most_read_content"][:6]},
        "tasks": [],
        "rationale": "Drafted from the group's most read content, tasks and searches; written by rules, not by a person.",
        "validate": "Interview 3 to 5 visitors who match this behaviour, for example recruited with an on-site poll on "
                    + (top_topics[0] if top_topics else "the most visited pages") + ".",
        "drafted_by": "rules",
    }


SCHEMA = {
    "type": "object",
    "properties": {
        "alias": {"type": "string", "description": "A short, gender-neutral first name"},
        "title": {"type": "string", "description": "Lowercase role title, 2-6 words, e.g. 'organoid researcher'"},
        "role": {"type": "string", "description": "One role id from the allowed list"},
        "summary": {"type": "string", "description": "2-3 sentences: who this is and what they try to do"},
        "jobs": {"type": "array", "items": {"type": "string"}, "description": "2-4 jobs to be done, each starting with a verb"},
        "topics": {"type": "array", "items": {"type": "string"}, "description": "Content topics from the profile this persona reads"},
        "rationale": {"type": "string", "description": "Which numbers in the profile support this hypothesis"},
        "validate": {"type": "string", "description": "The cheapest way to confirm or reject it with real people"},
        "uncertainties": {"type": "string", "description": "What the profile cannot tell and could make this wrong"},
    },
    "required": ["alias", "title", "role", "summary", "jobs", "topics", "rationale", "validate", "uncertainties"],
    "additionalProperties": False,
}

SYSTEM = (
    "You help a UX research team describe a group of website visitors that none of their existing persona "
    "hypotheses explains. You only see an aggregated, anonymous profile of the group. Write one persona "
    "hypothesis that the numbers support. Stay close to the evidence: name what the profile shows, and say "
    "what it cannot show. Do not invent demographics, employers, health or other sensitive traits. "
    "Choose the role id from the allowed list; if none fits well, choose the closest and say so in "
    "'uncertainties'. Use American English and sentence case."
)


def ai_enabled() -> bool:
    return ai_key.drafting_on()


def claude_draft(profile: dict, tax: Taxonomy, existing: list[str], used_aliases: set[str]) -> Optional[dict]:
    """Ask Claude for a hypothesis. Returns None if unavailable or anything fails (the caller
    then uses the rule draft)."""
    try:
        import anthropic
    except ImportError:
        log.info("AI drafting enabled but the anthropic package is not installed")
        return None
    prompt = {
        "site": tax.site.get("name"),
        "allowed_roles": {k: v for k, v in tax.roles.items()},
        "existing_personas_that_do_not_fit": existing,
        "aliases_already_taken": sorted(used_aliases),
        "group_profile": profile,
    }
    try:
        key = ai_key.api_key()          # the admin's key, else ANTHROPIC_API_KEY, else the SDK's own lookup
        client = anthropic.Anthropic(**({"api_key": key} if key else {}), timeout=90.0, max_retries=2)
        response = client.beta.messages.create(
            model=MODEL,
            max_tokens=4000,
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",                         # retried on another model if declined
            system=SYSTEM,
            output_config={"format": {"type": "json_schema", "schema": SCHEMA}},
            messages=[{"role": "user", "content": "Draft a persona hypothesis for this group.\n\n"
                                                   + json.dumps(prompt, indent=1)}],
        )
    except anthropic.AuthenticationError:
        log.warning("AI drafting: no valid Anthropic credential")
        return None
    except anthropic.RateLimitError:
        log.warning("AI drafting: rate limited, using the rule draft")
        return None
    except anthropic.APIStatusError as e:
        log.warning("AI drafting failed with HTTP %s", e.status_code)
        return None
    except anthropic.APIConnectionError:
        log.warning("AI drafting: could not reach the Anthropic API")
        return None
    if response.stop_reason in ("refusal", "max_tokens"):
        log.warning("AI drafting stopped: %s", response.stop_reason)
        return None
    text = next((b.text for b in response.content if b.type == "text"), "")
    try:
        d = json.loads(text)
    except json.JSONDecodeError:
        return None
    role = d.get("role") if d.get("role") in tax.roles else None
    return {
        "alias": d["alias"][:20] if d.get("alias") and d["alias"] not in used_aliases else _free_alias(used_aliases),
        "title": d.get("title", "")[:60],
        "role": role,
        "summary": d.get("summary", "")[:600],
        "jobs": [str(j)[:160] for j in d.get("jobs", [])][:4],
        "topics": {t: 2.0 for t in d.get("topics", []) if any(t == x["topic"] for x in profile["most_read_content"])},
        "tasks": [],
        "rationale": d.get("rationale", "")[:600],
        "validate": d.get("validate", "")[:300],
        "uncertainties": d.get("uncertainties", "")[:400],
        "drafted_by": f"Claude ({getattr(response, 'model', MODEL)})",
    }


from ._utils import free_alias as _pick_alias

_DRAFT_ALIASES = ("Noor", "Ezra", "Mika", "Rene", "Toni", "Kai", "Remy", "Sky", "Ari", "Jules", "Emery", "Rowan")


def _free_alias(used: set[str]) -> str:
    return _pick_alias(used, _DRAFT_ALIASES, fallback="New persona")


def draft(p: dict, tax: Taxonomy, existing: list[str], used_aliases: set[str]) -> dict:
    profile = group_profile(p, tax)
    d = claude_draft(profile, tax, existing, used_aliases) if ai_enabled() else None
    if d is None:
        d = rule_draft(profile, tax, used_aliases)
        if ai_enabled():
            d["note"] = "AI drafting is switched on but was not available; drafted by rules instead."
    if not d["topics"]:
        d["topics"] = {t["topic"]: 2.0 for t in profile["most_read_content"][:5]}
    d["profile"] = profile          # exactly what the drafter saw, shown in the UI for transparency
    return d
