"""Persona continuity: recognise the same persona across recalculations.

To keep personas stable over time, each group's behavioural fingerprint (content mix and role
mix) and canonical identity (hypothesis / sedcard id) are matched against a persistent registry:

* established identity retention (hysteresis): a group carrying the same hypothesis or sedcard
  id as a registry entry keeps its key down to `MATCH_RETAIN`, and reserves that entry while
  active so splinter groups cannot steal its history.
* cross-run behavioural match: remaining groups match one-to-one above `MATCH_MIN`, best pairs
  first; an unexplained group keeps its name.
* date-gated, anchor-bounded drift: stored fingerprints advance at most once per calendar day
  (`DRIFT_ALPHA`, idempotent across same-day recalculations) and stay clamped within
  `ANCHOR_MIN_SIMILARITY` of the persona's anchor fingerprint.
* no match: a new persona, flagged as *emerging* when the registry already had earlier history.
* registry entries not seen in the current run are reported as *faded* with their last
  k-anonymous cohort summary.

The registry stores aggregated fingerprints and k-anonymous summaries only.
"""
from __future__ import annotations

from datetime import date
from typing import Any, Optional

from ._utils import cos as _cos, free_alias as _pick_alias

REGISTRY_SCHEMA_VERSION = 2
MATCH_MIN = 0.55
MATCH_RETAIN = 0.35
DRIFT_ALPHA = 0.15
ANCHOR_MIN_SIMILARITY = 0.70
EMERGING_DAYS = 21
FALLBACK_ALIASES = ("Alex", "Sam", "Robin", "Kim", "Jordan", "Taylor", "Charlie", "Morgan", "Avery",
                    "Jamie", "Riley", "Quinn", "Noa", "Luca", "Sasha", "Andrea", "Noor", "Ezra", "Mika", "Kai")

_SUMMARY_KEYS = ("role", "icon", "group", "summary", "top_jobs", "top_pains", "metrics")


def _free_alias(taken: set[str]) -> str:
    return _pick_alias(taken, FALLBACK_ALIASES)


def _normalize_fp(fp: dict) -> dict:
    raw_topics = fp.get("topics") or {}
    t_tot = sum(v for v in raw_topics.values() if v > 0) or 1.0
    topics = {str(t): round(v / t_tot, 4)
              for t, v in sorted(raw_topics.items(), key=lambda kv: -kv[1])[:15] if v > 0}
    raw_roles = fp.get("roles") or {}
    r_tot = sum(v for v in raw_roles.values() if v > 0) or 1.0
    roles = {str(r): round(v / r_tot, 4) for r, v in raw_roles.items() if r and v > 0}
    return {"topics": topics, "roles": roles}


def fingerprint(sig: dict) -> dict:
    total = sum(sig["topics"].values()) or 1
    topics = {t: round(v / total, 4) for t, v in sorted(sig["topics"].items(), key=lambda kv: -kv[1])[:15]}
    roles = {str(r): round(v, 4) for r, v in sig["roles"].items() if r}
    return {"topics": topics, "roles": roles}


def hypothesis_fingerprint(h: Optional[dict]) -> Optional[dict]:
    """Canonical anchor fingerprint for a hypothesis or team sedcard."""
    if not h:
        return None
    topics = {str(t): float(w) for t, w in (h.get("topics") or {}).items() if float(w) > 0}
    roles = {str(h["role"]): 1.0} if h.get("role") else {}
    if not topics and not roles:
        return None
    return _normalize_fp({"topics": topics, "roles": roles})


def similarity(a: dict, b: dict) -> float:
    has_ta = bool(a.get("topics")) and bool(b.get("topics"))
    has_ra = bool(a.get("roles")) and bool(b.get("roles"))
    if has_ta and has_ra:
        return 0.6 * _cos(a["topics"], b["topics"]) + 0.4 * _cos(a["roles"], b["roles"])
    if has_ta:
        return _cos(a["topics"], b["topics"])
    if has_ra:
        return _cos(a["roles"], b["roles"])
    return 0.0


def _blend_fp(old_fp: dict, new_fp: dict, alpha: float) -> dict:
    blended = {
        k: {t: (1.0 - alpha) * old_fp.get(k, {}).get(t, 0.0) + alpha * new_fp.get(k, {}).get(t, 0.0)
            for t in set(old_fp.get(k, {})) | set(new_fp.get(k, {}))}
        for k in ("topics", "roles")
    }
    return _normalize_fp(blended)


def _clamp_to_anchor(fp: dict, anchor_fp: Optional[dict], min_sim: float = ANCHOR_MIN_SIMILARITY) -> dict:
    """Pull `fp` back toward `anchor_fp` if cumulative drift would drop similarity below `min_sim`."""
    if not anchor_fp or (not anchor_fp.get("topics") and not anchor_fp.get("roles")):
        return fp
    if similarity(fp, anchor_fp) >= min_sim:
        return fp
    lo, hi = 0.0, 1.0
    best = _normalize_fp(anchor_fp)
    for _ in range(8):
        mid = 0.5 * (lo + hi)
        cand = _blend_fp(fp, anchor_fp, mid)
        if similarity(cand, anchor_fp) >= min_sim:
            best = cand
            hi = mid
        else:
            lo = mid
    return best


def active_registry_identities(registry: Optional[dict]) -> tuple[set[str], set[str]]:
    """(hypothesis_ids, card_ids) active on the most recent snapshot in `registry`."""
    if not registry or not registry.get("snapshots"):
        return set(), set()
    latest = registry["snapshots"][-1]
    hids = {e["hypothesis_id"] for e in registry.get("entries", [])
            if e.get("hypothesis_id") and e.get("last_seen") == latest}
    cids = {e["card_id"] for e in registry.get("entries", [])
            if e.get("card_id") and e.get("last_seen") == latest}
    return hids, cids


def migrate_registry(registry: Optional[dict], hypotheses: list[dict], cards: list[dict] | None = None,
                     tax: Any = None) -> tuple[Optional[dict], dict]:
    """Upgrade legacy v1 continuity registries in-place to schema_version 2.

    Backfills `hypothesis_id`, `card_id`, `anchor_fp`, `prev_fp`, `fp_day`, and role metadata so
    existing personas retain their `pk*` keys and history on the first run after deployment."""
    if not registry:
        return registry, {"migrated": False}
    if int(registry.get("schema_version") or 1) >= REGISTRY_SCHEMA_VERSION:
        return registry, {"migrated": False}

    entries = registry.get("entries") or []
    ordered_indices = sorted(
        range(len(entries)),
        key=lambda idx: (entries[idx].get("last_seen") or "", len(entries[idx].get("history") or [])),
        reverse=True,
    )
    for e in entries:
        fp = _normalize_fp(e.get("fp") or {})
        e["fp"] = fp
        e.setdefault("prev_fp", fp)
        if not e.get("fp_day") and e.get("last_seen"):
            e["fp_day"] = e["last_seen"]

    used_h: set[str] = {e["hypothesis_id"] for e in entries if e.get("hypothesis_id")}
    used_e: set[int] = {i for i in ordered_indices if entries[i].get("hypothesis_id") or entries[i].get("card_id")}

    # 1. Map assumption entries to hypotheses: (alias, title) -> unique alias -> fingerprint similarity.
    by_alias_title: dict[tuple[str, str], list[dict]] = {}
    by_alias: dict[str, list[dict]] = {}
    for h in hypotheses or []:
        alias_l = str(h.get("alias") or "").strip().lower()
        title_l = str(h.get("title") or "").strip().lower()
        if alias_l or title_l:
            by_alias_title.setdefault((alias_l, title_l), []).append(h)
        if alias_l:
            by_alias.setdefault(alias_l, []).append(h)

    mapped_hyps = 0

    def _bind_hypothesis(i: int, h: dict) -> None:
        nonlocal mapped_hyps
        e = entries[i]
        e["hypothesis_id"] = h["id"]
        e["anchor_fp"] = hypothesis_fingerprint(h) or e["fp"]
        if tax is not None and h.get("role"):
            role_label = tax.roles.get(h["role"])
            if role_label:
                e.setdefault("role", role_label)
                e.setdefault("icon", tax.role_icons.get(role_label, "user"))
                e.setdefault("group", tax.role_groups.get(
                    role_label, {"id": "other", "label": "Other visitors", "color": 4, "icon": "users"}
                ))
        used_h.add(h["id"])
        used_e.add(i)
        mapped_hyps += 1

    for i in ordered_indices:
        if i in used_e or entries[i].get("identity_source", "assumption") != "assumption":
            continue
        key = (str(entries[i].get("alias") or "").strip().lower(), str(entries[i].get("title") or "").strip().lower())
        cands = [h for h in by_alias_title.get(key, []) if h["id"] not in used_h]
        if len(cands) == 1:
            _bind_hypothesis(i, cands[0])

    for i in ordered_indices:
        if i in used_e or entries[i].get("identity_source", "assumption") != "assumption":
            continue
        alias_l = str(entries[i].get("alias") or "").strip().lower()
        cands = [h for h in by_alias.get(alias_l, []) if h["id"] not in used_h]
        if len(cands) == 1:
            _bind_hypothesis(i, cands[0])

    fp_pairs = []
    for i in ordered_indices:
        if i in used_e or entries[i].get("identity_source", "assumption") != "assumption":
            continue
        for h in hypotheses or []:
            if h["id"] in used_h:
                continue
            afp = hypothesis_fingerprint(h)
            if afp:
                fp_pairs.append((similarity(entries[i]["fp"], afp), i, h))
    fp_pairs.sort(key=lambda item: item[0], reverse=True)
    for score, i, h in fp_pairs:
        if score < MATCH_MIN or i in used_e or h["id"] in used_h:
            continue
        _bind_hypothesis(i, h)

    # 2. Map team sedcard entries when cards are present.
    mapped_cards = 0
    if cards:
        from .hypotheses import card_to_hypothesis
        card_hyps = [card_to_hypothesis(c, tax, idx) if tax is not None else {
            "id": f"team_{idx}",
            "alias": str(c.get("name") or f"Team persona {idx + 1}")[:40],
            "title": str(c.get("title") or c.get("role") or "")[:60],
            "role": None,
            "topics": {},
        } for idx, c in enumerate(cards)]
        used_c: set[str] = {e["card_id"] for e in entries if e.get("card_id")}
        for i in ordered_indices:
            if i in used_e or entries[i].get("identity_source") != "team":
                continue
            alias_l = str(entries[i].get("alias") or "").strip().lower()
            title_l = str(entries[i].get("title") or "").strip().lower()
            match_c = next(
                (ch for ch in card_hyps if ch["id"] not in used_c
                 and str(ch["alias"]).strip().lower() == alias_l
                 and (not ch["title"] or str(ch["title"]).strip().lower() == title_l)),
                None,
            )
            if match_c is None:
                match_c = next(
                    (ch for ch in card_hyps if ch["id"] not in used_c
                     and str(ch["alias"]).strip().lower() == alias_l),
                    None,
                )
            if match_c is not None:
                entries[i]["card_id"] = match_c["id"]
                entries[i]["anchor_fp"] = hypothesis_fingerprint(match_c) or entries[i]["fp"]
                used_c.add(match_c["id"])
                used_e.add(i)
                mapped_cards += 1

    # 3. Default anchor_fp for unexplained/remaining entries.
    for e in entries:
        e.setdefault("anchor_fp", e["fp"])

    registry["schema_version"] = REGISTRY_SCHEMA_VERSION
    return registry, {
        "migrated": True,
        "from_version": int(registry.get("schema_version") or 1) if False else 1,
        "to_version": REGISTRY_SCHEMA_VERSION,
        "mapped_hypotheses": mapped_hyps,
        "mapped_cards": mapped_cards,
    }


def _same_identity(g: dict, e: dict) -> bool:
    gh, eh = g.get("hypothesis_id"), e.get("hypothesis_id")
    if gh and eh and gh == eh:
        return True
    if gh and gh == f"draft_{e.get('key')}":
        return True
    gc, ec = g.get("card_id"), e.get("card_id")
    if gc and ec and gc == ec:
        return True
    return False


def update_registry(registry: Optional[dict], groups: list[dict], day: date,
                    reserved: Optional[set[str]] = None) -> tuple[dict, dict[str, dict]]:
    """groups: [{"id", "fp", "alias", "title", "identity_source", "visitors", "share", ...}].
    Returns the updated registry and, per group id, its continuity record."""
    registry = registry or {"schema_version": REGISTRY_SCHEMA_VERSION, "entries": [], "next": 1, "snapshots": []}
    registry["schema_version"] = REGISTRY_SCHEMA_VERSION
    had_history = bool(registry["snapshots"])
    today = day.isoformat()
    entries = registry["entries"]

    active_hids = {g["hypothesis_id"] for g in groups if g.get("hypothesis_id")}
    active_cids = {g["card_id"] for g in groups if g.get("card_id")}

    used_g: set[str] = set()
    used_e: set[int] = set()
    match: dict[str, tuple[int, float]] = {}

    # Pass 1: hysteresis retention for groups sharing the same canonical hypothesis / sedcard / accepted draft key.
    id_pairs = sorted(
        ((similarity(g["fp"], e["fp"]), g["id"], i)
         for g in groups for i, e in enumerate(entries) if _same_identity(g, e)),
        reverse=True,
    )
    for score, gid, i in id_pairs:
        if score < MATCH_RETAIN or gid in used_g or i in used_e:
            continue
        used_g.add(gid)
        used_e.add(i)
        match[gid] = (i, score)

    # Pass 2: standard behavioural fingerprint match for remaining groups, respecting entries claimed by active ids.
    pairs = sorted(
        ((similarity(g["fp"], e["fp"]), g["id"], i, g, e)
         for g in groups if g["id"] not in used_g
         for i, e in enumerate(entries) if i not in used_e),
        key=lambda item: item[0],
        reverse=True,
    )
    for score, gid, i, g, e in pairs:
        if score < MATCH_MIN or gid in used_g or i in used_e:
            continue
        eh, ec = e.get("hypothesis_id"), e.get("card_id")
        if eh and eh in active_hids and g.get("hypothesis_id") != eh:
            continue
        if ec and ec in active_cids and g.get("card_id") != ec:
            continue
        used_g.add(gid)
        used_e.add(i)
        match[gid] = (i, score)

    # Aliases owned by hypotheses/sedcards (matched or unmatched) may never be inherited by an unexplained group.
    taken = set(reserved or ()) | {g["alias"] for g in groups if g["identity_source"] != "unexplained" and g.get("alias")}
    out: dict[str, dict] = {}
    for g in groups:
        matched = g["id"] in match
        g_fp = _normalize_fp(g["fp"])
        g_anchor = _normalize_fp(g["anchor_fp"]) if g.get("anchor_fp") else None
        if matched:
            i, score = match[g["id"]]
            e = entries[i]
            prev_source = e.get("identity_source")
            # Idempotent date-gated drift: advance the baseline fingerprint only when entering a new date.
            if e.get("fp_day") != today:
                e["prev_fp"] = _normalize_fp(e["fp"])
                e["fp_day"] = today
            base_fp = _normalize_fp(e.get("prev_fp") or e["fp"])
            if g_anchor is not None:
                e["anchor_fp"] = g_anchor
            elif g["identity_source"] == "unexplained" and prev_source != "unexplained":
                e["anchor_fp"] = g_fp
            elif not e.get("anchor_fp"):
                e["anchor_fp"] = base_fp
            blended = _blend_fp(base_fp, g_fp, DRIFT_ALPHA)
            e["fp"] = _clamp_to_anchor(blended, e.get("anchor_fp"), ANCHOR_MIN_SIMILARITY)
        else:
            prev_source = None
            e = {"key": f"pk{registry['next']}", "first_seen": today, "fp": g_fp,
                 "prev_fp": g_fp, "fp_day": today, "anchor_fp": g_anchor or g_fp,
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
        e["hypothesis_id"] = g.get("hypothesis_id")
        e["card_id"] = g.get("card_id")
        for sk in _SUMMARY_KEYS:
            if g.get(sk) is not None:
                e[sk] = g[sk]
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


def faded(registry: dict, day: date, current_keys: set[str], k_anon: int = 5) -> list[dict]:
    out = []
    for e in registry.get("entries", []):
        hist = e.get("history", [])
        if e["key"] in current_keys or len(hist) < 2:   # seen once = noise, not a persona
            continue
        safe_hist = [
            {"date": h["date"],
             "visitors": h["visitors"] if isinstance(h.get("visitors"), int) and h["visitors"] >= k_anon else None,
             "share": h.get("share")}
            for h in hist
        ]
        last_h = safe_hist[-1] if safe_hist else {}
        out.append({
            "key": e["key"],
            "alias": e["alias"],
            "title": e["title"],
            "identity_source": e.get("identity_source", "assumption"),
            "role": e.get("role"),
            "icon": e.get("icon", "user"),
            "group": e.get("group"),
            "first_seen": e["first_seen"],
            "last_seen": e["last_seen"],
            "last_visitors": last_h.get("visitors"),
            "last_share": last_h.get("share"),
            "history": safe_hist,
            "summary": e.get("summary"),
            "top_jobs": e.get("top_jobs", []),
            "top_pains": e.get("top_pains", []),
            "metrics": e.get("metrics"),
        })
    return out
