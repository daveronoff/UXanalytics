"""Persona continuity: recognise the same persona across recalculations.

Every recalculation regroups visitors from scratch. To keep personas stable, each group's
behavioural fingerprint (content mix and role mix) is compared with the fingerprints stored
in a registry from earlier runs:

* similar enough (score >= MATCH_MIN), one-to-one, best pairs first: it is the same persona.
  It keeps its stable key, and an unexplained group keeps its name.
* no match: a new persona. It is flagged as *emerging* when the registry already had
  history before (so the very first run is a baseline, not a wave of "new" personas).
* registry entries not seen for a while are reported as *faded*.

The registry stores aggregated fingerprints and k-anonymous counts only.
"""
from __future__ import annotations

import math
from datetime import date
from typing import Optional

MATCH_MIN = 0.55
EMERGING_DAYS = 21
FALLBACK_ALIASES = ("Alex", "Sam", "Robin", "Kim", "Jordan", "Taylor", "Charlie", "Morgan", "Avery",
                    "Jamie", "Riley", "Quinn", "Noa", "Luca", "Sasha", "Andrea", "Noor", "Ezra", "Mika", "Kai")


def _free_alias(taken: set[str]) -> str:
    for name in FALLBACK_ALIASES:
        if name not in taken:
            return name
    i = 2
    while f"Group {i}" in taken:
        i += 1
    return f"Group {i}"


def _cos(a: dict, b: dict) -> float:
    keys = set(a) | set(b)
    dot = sum(a.get(k, 0) * b.get(k, 0) for k in keys)
    na = math.sqrt(sum(v * v for v in a.values()))
    nb = math.sqrt(sum(v * v for v in b.values()))
    return dot / (na * nb) if na and nb else 0.0


def fingerprint(sig: dict) -> dict:
    total = sum(sig["topics"].values()) or 1
    topics = {t: round(v / total, 4) for t, v in sorted(sig["topics"].items(), key=lambda kv: -kv[1])[:15]}
    roles = {str(r): round(v, 4) for r, v in sig["roles"].items() if r}
    return {"topics": topics, "roles": roles}


def similarity(a: dict, b: dict) -> float:
    return 0.6 * _cos(a["topics"], b["topics"]) + 0.4 * _cos(a["roles"], b["roles"])


def update_registry(registry: Optional[dict], groups: list[dict], day: date,
                    reserved: Optional[set[str]] = None) -> tuple[dict, dict[str, dict]]:
    """groups: [{"id", "fp", "alias", "title", "identity_source", "visitors", "share"}].
    Returns the updated registry and, per group id, its continuity record."""
    registry = registry or {"entries": [], "next": 1, "snapshots": []}
    had_history = bool(registry["snapshots"])
    today = day.isoformat()
    entries = registry["entries"]
    pairs = sorted(((similarity(g["fp"], e["fp"]), g["id"], i) for g in groups for i, e in enumerate(entries)),
                   reverse=True)
    used_g, used_e, match = set(), set(), {}
    for score, gid, i in pairs:
        if score < MATCH_MIN or gid in used_g or i in used_e:
            continue
        used_g.add(gid)
        used_e.add(i)
        match[gid] = (i, score)

    # Aliases owned by hypotheses/sedcards (matched or unmatched) may never be inherited by an unexplained group.
    taken = set(reserved or ()) | {g["alias"] for g in groups if g["identity_source"] != "unexplained" and g.get("alias")}
    out: dict[str, dict] = {}
    for g in groups:
        matched = g["id"] in match
        if matched:
            i, score = match[g["id"]]
            e = entries[i]
            prev_source = e.get("identity_source")
            # blend the fingerprint slowly so a persona can drift without losing its identity
            e["fp"] = {k: {t: round(0.7 * e["fp"][k].get(t, 0) + 0.3 * g["fp"][k].get(t, 0), 4)
                           for t in set(e["fp"][k]) | set(g["fp"][k])} for k in ("topics", "roles")}
        else:
            prev_source = None
            e = {"key": f"pk{registry['next']}", "first_seen": today, "fp": g["fp"],
                 "alias": g["alias"], "title": g["title"], "history": []}
            registry["next"] += 1
            entries.append(e)
            score = None
        keep_unexplained = (
            matched
            and g["identity_source"] == "unexplained"
            and prev_source == "unexplained"
            and bool(e.get("alias"))
            and e["alias"] not in taken
        )
        if not keep_unexplained:
            alias = g["alias"]
            if g["identity_source"] == "unexplained" and alias in taken:
                alias = _free_alias(taken)
            e["alias"], e["title"] = alias, g["title"]
        if e.get("alias"):
            taken.add(e["alias"])
        e["identity_source"] = g["identity_source"]
        e["last_seen"] = today
        e["history"] = [h for h in e["history"] if h["date"] != today] + [
            {"date": today, "visitors": g["visitors"], "share": g["share"]}]
        e["history"] = e["history"][-60:]
        first = date.fromisoformat(e["first_seen"])
        out[g["id"]] = {
            "key": e["key"], "first_seen": e["first_seen"], "match_score": round(score, 2) if score is not None else None,
            "emerging": had_history and (day - first).days <= EMERGING_DAYS and first > date.fromisoformat(registry["snapshots"][0]),
            "alias": e["alias"], "title": e["title"], "history": e["history"],
        }
    if today not in registry["snapshots"]:
        registry["snapshots"] = sorted(registry["snapshots"] + [today])[-60:]
    return registry, out


def faded(registry: dict, day: date, current_keys: set[str]) -> list[dict]:
    return [{"key": e["key"], "alias": e["alias"], "title": e["title"], "first_seen": e["first_seen"],
             "last_seen": e["last_seen"], "last_share": e["history"][-1]["share"] if e["history"] else None}
            for e in registry.get("entries", [])
            if e["key"] not in current_keys and len(e.get("history", [])) >= 2]   # seen once = noise, not a persona
