"""Data-driven proto-personas.

Visitors are clustered on *behaviour* (role evidence, content interests, journey depth,
engagement, friction), never on sensitive attributes. Gender/age are only *described*
afterwards, from self-declared answers, and only if a cohort clears k-anonymity.
"""
from __future__ import annotations

import hashlib
import math
from collections import Counter

import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

from ..privacy.policy import SuppressionLog
from ..taxonomy import STAGES, Taxonomy
from . import aggregate as agg
from .profiles import Profile

# A job or need that does not fit the persona's role still counts as its own when at least this
# share of the persona shows it; below that it is a side trip, listed as "also seen".
CORE_MIN_SHARE = 0.10

NEUTRAL_NAMES = ["Alex", "Sam", "Robin", "Kim", "Jordan", "Taylor", "Charlie", "Morgan", "Avery",
                 "Jamie", "Riley", "Quinn", "Noa", "Luca", "Sasha", "Andrea"]


def _feature_matrix(plist: list[Profile], tax: Taxonomy, topics: list[str], roles: list[str]) -> np.ndarray:
    """Block-weighted feature matrix for persona clustering.

    Role scores and topic shares are already bounded distributions in [0, 1]. Passing them
    through per-column StandardScaler would erase block weights and blow up rare topics into
    high-variance noise, causing K-Means + silhouette to collapse into a few coarse blobs.
    Only unbounded behavioural scalars (sessions, pageviews, friction) are standardised."""
    n = len(plist)
    r_mat = np.zeros((n, len(roles)), dtype=np.float32)
    t_mat = np.zeros((n, len(topics)), dtype=np.float32)
    s_mat = np.zeros((n, len(STAGES)), dtype=np.float32)
    cont = np.zeros((n, 3), dtype=np.float32)
    flags = np.zeros((n, 3), dtype=np.float32)
    stage_idx = {st: i for i, st in enumerate(STAGES)}
    topic_idx = {tp: i for i, tp in enumerate(topics)}
    for i, p in enumerate(plist):
        for j, r in enumerate(roles):
            r_mat[i, j] = 1.0 if (p.role_source == "declared" and p.role == r) else p.role_scores.get(r, 0.0)
        tot_topics = sum(p.topics.values()) or 1
        for tp, c in p.topics.items():
            if tp in topic_idx:
                t_mat[i, topic_idx[tp]] = c / tot_topics
        if p.furthest_stage in stage_idx:
            s_mat[i, stage_idx[p.furthest_stage]] = 1.0
        sess = len(p.sessions)
        cont[i] = (math.log1p(sess), math.log1p(p.pageviews), sum(p.friction.values()) / sess)
        flags[i] = (0.25 if p.converted else 0.0, 0.25 * (p.intent / 100.0), 0.20 if p.device == "mobile" else 0.0)
    cont_scaled = (np.clip(StandardScaler().fit_transform(cont), -2.5, 2.5) * 0.18).astype(np.float32, copy=False)
    return np.hstack([r_mat * np.float32(2.5), t_mat * np.float32(1.2), s_mat * np.float32(0.35), cont_scaled, flags])


def _choose_k(X: np.ndarray, kmin: int, kmax: int, seed: int) -> tuple[int, np.ndarray]:
    best: tuple[float, int, np.ndarray | None] = (-2.0, kmin, None)
    for k in range(kmin, min(kmax, len(X) - 1) + 1):
        km = KMeans(n_clusters=k, n_init=5, random_state=seed).fit(X)
        sample = min(len(X), 2000)
        score = silhouette_score(X, km.labels_, sample_size=sample, random_state=seed)
        if score > best[0]:
            best = (score, k, km.labels_)
    return best[1], best[2]


def archetype(profiles: list[Profile]) -> str:
    n = len(profiles)
    conv = sum(p.converted for p in profiles) / n
    stages = Counter(p.furthest_stage for p in profiles)
    friction = sum(sum(p.friction.values()) for p in profiles) / max(1, sum(len(p.sessions) for p in profiles))
    if stages["retention"] / n > 0.25:
        return "At-risk"
    if (stages["support"] + stages["adoption"]) / n > 0.45 and friction > 1.2:
        return "Struggling"
    if (stages["adoption"] + stages["onboarding"]) / n > 0.45:
        return "Hands-on"
    if conv > 0.35:
        return "Committed"
    if stages["decision"] / n > 0.3:
        return "Evaluating"
    return "Exploring"


def build_personas(profiles: dict[str, Profile], tax: Taxonomy, k_anon: int, log: SuppressionLog,
                   hypotheses: list[dict] | None = None, cards: list[dict] | None = None,
                   kmin: int = 3, kmax: int = 10, seed: int = 7, baseline: float | None = None) -> dict:
    """Cluster behaviour, then explain each group with a hypothesis (ours) and, if uploaded,
    the team's sedcards. Returns {"personas", "unsupported", "cards"}."""
    from . import hypotheses as hyp
    from .confidence import claim
    empty = {"personas": [], "unsupported": [], "cards": {"matched": [], "unmatched": [], "suggested_new": []}}
    plist = [p for p in profiles.values() if p.pageviews >= 2]   # ignore one-page bounces for clustering
    if len(plist) < max(kmin * k_anon, 10):
        return empty
    topics = sorted({t for p in plist for t in p.topics})
    roles = sorted(tax.roles)
    X = _feature_matrix(plist, tax, topics, roles)
    _, labels = _choose_k(X, kmin, kmax, seed)

    clusters: dict[str, list[Profile]] = {}
    for p, lab in zip(plist, labels):
        clusters.setdefault(f"p{int(lab)}", []).append(p)
    # tiny clusters are noise, not personas: require k visitors and at least min(40, 2%) so niche B2B cohorts survive on large sites
    min_cluster = max(k_anon, min(40, int(0.02 * len(plist))))
    for cid in [c for c, m in clusters.items() if len(m) < min_cluster]:
        log.add("persona", len(clusters.pop(cid)))
    sigs = {cid: hyp.group_signature(m) for cid, m in clusters.items()}
    mine = hyp.assign(hypotheses or [], sigs)
    team_h = [hyp.card_to_hypothesis(c, tax, i) for i, c in enumerate(cards or [])]
    team = hyp.assign(team_h, sigs) if team_h else {}

    personas = []
    # Reserve every hypothesis alias (matched or not) so unexplained groups never share a name with a card on the same screen.
    used_names: set[str] = {h["alias"] for h in (hypotheses or []) if h.get("alias")}
    for cid, members in sorted(clusters.items(), key=lambda kv: -len(kv[1])):
        sig = sigs[cid]
        who = agg.who_stats(members, tax, k_anon, log)
        top_role = next((v["label"] for v in who["role"]["values"] if v["label"] != "Other / suppressed"), None)
        top_buying = next((v["label"] for v in who["buying_role"]["values"] if v["label"] != "Other / suppressed"), None)
        arch = archetype(members)
        h, f = mine.get(cid, (None, None))
        if h:
            role_label = tax.roles.get(h["role"], top_role)
            alias, title = h["alias"], h["title"]
        else:
            role_label = top_role
            title = f"unexplained group, mostly {tax.role_titles.get(top_role, (top_role or 'visitors').lower())}"
            alias = _alias(title, used_names)
        validation = _survey_validation(members, h["role"] if h else None, tax)
        drafted = bool(h and str(h.get("origin", "")).startswith("accepted draft"))
        identity = hyp.identity_claim(h, f, sig, role_label, validation,
                                      cap=0.45 if drafted else tax.evidence_caps.get(h["role"], 0.7) if h else 0.45)
        if drafted and identity["basis"] != "validated":
            identity["why"] += (" This hypothesis was drafted from this same group's data, so its fit is circular "
                                "and cannot raise confidence; it stays low until checked with people or a survey.")
        role_key = h["role"] if h else tax.role_keys.get(top_role or "")
        tasks = agg.task_stats(members, tax, k_anon, log, role=role_key)
        mark_core(tasks, tax.role_tasks.get(role_key or "", set()) | set((h or {}).get("tasks") or []))
        pains = agg.pain_stats(members, tax, k_anon, log, limit=12)
        needs = agg.need_stats(members, k_anon, log)
        mark_core(needs["content_needs"], tax.role_needs(role_key), key="label")
        journey = agg.journey_stats(members, k_anon, log)
        jmap = agg.journey_map(members, tax, k_anon, log, baseline)
        metrics = agg.metric_stats(members, k_anon)
        bshare = next((v["share"] for v in who["buying_role"]["values"] if v["label"] == top_buying), 0)
        persona = {
            "id": cid,
            "alias": alias,
            "title": title,
            "name": f"The {title}" if h else title[0].upper() + title[1:],
            "identity_source": "assumption" if h else "unexplained",
            "hypothesis": {k: h.get(k) for k in ("id", "alias", "title", "summary", "rationale", "validate")} | {"fit": f} if h else None,
            "archetype": arch,
            "visitors": len(members),
            "share": round(len(members) / len(plist), 3),
            "summary": _narrative(alias, role_label, top_buying, arch, tasks, needs, pains, journey, metrics, tax.role_nouns),
            "who": who,
            "tasks": tasks,
            "goals": [{"task": t["label"], "visitors": t["visitors"], "success_rate": t["success_rate"]}
                      for t in sorted(tasks, key=lambda t: -t["visitors"])[:5]],
            "jobs": [t["job"]["text"] for t in core(tasks)[:3]],
            "jobs_also_seen": [{"label": t["label"], "share": t["share"]}
                               for t in sorted(tasks, key=lambda t: -t["visitors"]) if not t["core"]][:3],
            "needs": needs,
            "pains": pains,
            "journey": journey,
            "metrics": metrics,
            "voice": _voice(members, k_anon),
            "journey_map": jmap,
            "role": role_label,
            "icon": tax.role_icons.get(role_label, "user"),
            "group": tax.role_groups.get(role_label, {"id": "other", "label": "Other visitors", "color": 4, "icon": "users"}),
            "claims": {
                "identity": identity,
                "buying_role": claim("assumption", min(0.7, 0.3 + bshare * 0.6),
                                     why=f"{round(100 * bshare)}% of the group read mostly {top_buying or 'unknown'} content "
                                         "(pricing and quotes = deciding, documents and terms = gatekeeping, protocols and FAQs = using).",
                                     validate="Ask sales who signs off purchases in 5 recent deals.", improve_with=["crm", "survey"]),
                "jobs": claim("assumption", min(0.6, 0.25 + (core(tasks)[0]["share"] if core(tasks) else 0)),
                              why="Job statements are written hypotheses attached to tasks we can observe. That people attempt "
                                  "the task is measured; their motivation is assumed. Only tasks that fit the persona's role, "
                                  f"or that at least {round(100 * CORE_MIN_SHARE)}% of it attempt, count as its jobs.",
                              validate="Five jobs-to-be-done interviews per persona.", improve_with=["survey"]),
                "needs": claim("assumption", 0.55 if needs.get("content_gaps_basis") == "derived" else 0.65,
                               why="Needs are inferred from the content people read and the searches they struggle with.",
                               validate="Run a one-question poll: what did you come for today?",
                               improve_with=["search_console", "survey"]),
            },
            "_members": [m.visitor_id for m in members],   # internal: removed before the API responds
            "_role_key": role_key,
            "_role_tasks": tax.role_tasks.get(role_key or "", set()) | set((h or {}).get("tasks") or []),
            "_sig": sig,
        }
        personas.append(persona)

    all_profiles = list(profiles.values())
    n_all = len(all_profiles) or 1
    role_counts_all = Counter(p.role for p in all_profiles if p.role)
    role_counts_eng = Counter(p.role for p in plist if p.role)
    unsupported = []
    for h in hypotheses or []:
        if h["id"] in {x["id"] for x, _ in mine.values()}:
            continue
        fits = sorted(((hyp.fit(h, s)["score"], cid) for cid, s in sigs.items()), reverse=True)
        best, cid = fits[0] if fits else (0, None)
        owner = mine.get(cid, (None,))[0] if cid else None
        h_role = h.get("role")
        obs_all = role_counts_all.get(h_role, 0) if h_role else 0
        obs_eng = role_counts_eng.get(h_role, 0) if h_role else 0
        h_topics = set(h.get("topics") or {})
        obs_topics = sum(1 for p in all_profiles if h_topics & set(p.topics)) if h_topics else 0
        obs_vis = obs_all if obs_all >= k_anon else 0
        obs_eng_vis = obs_eng if obs_eng >= k_anon else 0
        topic_vis = obs_topics if obs_topics >= k_anon else 0
        unsupported.append({"id": h["id"], "alias": h["alias"], "title": h["title"], "summary": h.get("summary"),
                            "rationale": h.get("rationale"), "validate": h.get("validate"), "best_fit": best,
                            "overlaps_with": f"{owner['alias']}, {owner['title']}" if owner else None,
                            "overlaps_persona": cid if owner else None,
                            "observed_visitors": obs_vis,
                            "observed_share": round(obs_vis / n_all, 3) if obs_vis else 0.0,
                            "observed_engaged": obs_eng_vis,
                            "topic_visitors": topic_vis})

    by_id = {p["id"]: p for p in personas}
    matched_cards = []
    for cid, (card_h, f) in team.items():
        p = by_id[cid]
        p["_card"] = (card_h, f)          # compared in the engine, once demographics are estimated
        p["team_card"] = {"card": card_h["raw"], "card_id": card_h["id"], "fit": f}
        p["alias"], p["title"] = card_h["alias"], card_h["title"] or p["title"]
        p["name"] = f"{card_h['alias']}, {card_h['title']}" if card_h["title"] else card_h["alias"]
        p["identity_source"] = "team"
        p["summary"] = summarize(p, tax)
        matched_cards.append({"card_id": card_h["id"], "persona": cid, "fit": f["score"],
                             "topic": f["topic"], "role": f["role"], "tasks": f["tasks"]})
    matched_ids = {card_h["id"] for card_h, _ in team.values()}
    cards_report = {
        "matched": matched_cards,
        "unmatched": [{"card_id": c["id"], "name": c["alias"], "title": c["title"],
                       "best_fit": max((hyp.fit(c, s)["score"] for s in sigs.values()), default=0)}
                      for c in team_h if c["id"] not in matched_ids],
        "suggested_new": [p["id"] for p in personas if team_h and "team_card" not in p],
    }
    return {"personas": personas, "unsupported": unsupported, "cards": cards_report}


def mark_core(rows: list[dict], fits: set[str], key: str = "id") -> None:
    """Flag each task or need as the persona's own ("core"): it fits the role, or enough of the
    persona shows it. Everything else is a side trip of a few members."""
    for r in rows:
        r["fits_role"] = r[key] in fits
        r["core"] = r["fits_role"] or r.get("share", 0) >= CORE_MIN_SHARE


def core(rows: list[dict]) -> list[dict]:
    """The persona's own tasks or needs, most visitors first. Rows from before the core flag
    existed count as core."""
    return sorted((r for r in rows if r.get("core", True)), key=lambda r: -r["visitors"])


def _survey_validation(members: list[Profile], role: str | None, tax: Taxonomy) -> dict | None:
    """Share of members who told us (in a consented survey) a role matching the hypothesis."""
    from .profiles import _normalise_role
    answers = [_normalise_role(p.declared.get("role"), tax) for p in members if p.declared.get("role")]
    if not role or not answers:
        return None
    return {"answers": len(answers), "agree_share": round(sum(a == role for a in answers) / len(answers), 2)}


def _alias(title: str, used: set[str]) -> str:
    h = int(hashlib.sha1(title.encode()).hexdigest(), 16)
    for i in range(len(NEUTRAL_NAMES)):
        name = NEUTRAL_NAMES[(h + i) % len(NEUTRAL_NAMES)]
        if name not in used:
            used.add(name)
            return name
    return "Persona"


from ._utils import pct as _pct


def summarize(p: dict, tax: Taxonomy) -> str:
    """The persona's description, always from its current name and data. Call it again after
    anything renames the persona (sedcards, accepted drafts, continuity)."""
    buying = next((v["label"] for v in p["who"]["buying_role"]["values"] if v["label"] != "Other / suppressed"), None)
    return _narrative(p["alias"], p["role"], buying, p["archetype"], p["tasks"], p["needs"], p["pains"],
                      p["journey"], p["metrics"], tax.role_nouns)


def _narrative(alias, role, buying, arch, tasks, needs, pains, journey, metrics, nouns) -> str:
    parts = [f"{alias} is typically {nouns.get(role, 'a visitor')}"
             + (f" acting as {buying} in the buying process" if buying and buying != "unknown" else "") + "."]
    if own_tasks := core(tasks):
        t = own_tasks[0]
        parts.append(f"Their main job: {t['job']['motivation']} ({_pct(t['success_rate'])} of those who try it succeed).")
    if own_needs := core(needs["content_needs"]):
        parts.append("What they look for: " + "; ".join(n["label"] for n in own_needs[:3]) + ".")
    if pains:
        parts.append(f"Biggest pain: {pains[0]['statement']}")
    parts.append(f"Typically visits a median of {journey['median_sessions']:g} sessions.")
    return " ".join(parts)


def _voice(members: list[Profile], k: int) -> list[str]:
    """Up to 3 scrubbed, self-declared feedback snippets (research consent only, cohort >= k)."""
    fb = [str(p.declared["feedback"]) for p in members if p.declared.get("feedback")]
    # quotes are survey data: only with enough coverage to be representative
    if len(members) < k or len(fb) < agg.DECLARED_MIN_COVERAGE * len(members):
        return []
    return sorted(set(fb), key=len)[:3]
