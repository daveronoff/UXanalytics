"""Data-driven proto-personas.

Visitors are clustered on *intrinsic behavioural identity* (role evidence, content interests,
and core tasks attempted) over a fixed taxonomy coordinate space — never on sensitive attributes
and never on transient funnel outcomes (stage reached, conversion, session volume, or friction).
Gender/age are only *described* afterwards, from self-declared answers, and only if a cohort
clears k-anonymity.
"""
from __future__ import annotations

import hashlib
from collections import Counter

import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

from ..privacy.policy import SuppressionLog
from ..taxonomy import Taxonomy
from . import aggregate as agg
from .profiles import Profile

# A job or need that does not fit the persona's role still counts as its own when at least this
# share of the persona shows it; below that it is a side trip, listed as "also seen".
CORE_MIN_SHARE = 0.10

# Semi-supervised anchor assignment, residual discovery, and workflow-level merging thresholds.
ANCHOR_CORE_FIT = 0.48
ANCHOR_CORE_TOPIC = 0.25
ANCHOR_RETAIN_FIT = 0.40
ANCHOR_RETAIN_TOPIC = 0.20
ANCHOR_BORDER_FIT = 0.35
ANCHOR_BORDER_TOPIC = 0.20
RESIDUAL_MIN_COHERENCE = 0.75
WORKFLOW_MERGE_SAME_ROLE = 0.70
WORKFLOW_MERGE_TOPIC_MIN = 0.60
WORKFLOW_MERGE_ANY_ROLE = 0.82

NEUTRAL_NAMES = ["Alex", "Sam", "Robin", "Kim", "Jordan", "Taylor", "Charlie", "Morgan", "Avery",
                 "Jamie", "Riley", "Quinn", "Noa", "Luca", "Sasha", "Andrea"]


def _feature_schema(tax: Taxonomy, plist: list[Profile] | None = None) -> tuple[list[str], list[str], list[str]]:
    """Fixed coordinate axes from the site taxonomy (plus any synthetic test topics not in tax.pages)."""
    roles = list(tax.role_ids)
    known_topics = set(tax.topics)
    extra_topics = sorted({t for p in (plist or ()) for t in p.topics if t and t not in known_topics})
    topics = list(tax.topics) + extra_topics
    task_ids = list(tax.task_ids)
    return topics, roles, task_ids


def _l2_normalize_rows(mat: np.ndarray) -> np.ndarray:
    """Row-wise L2 normalisation (zero rows stay zero) so Euclidean distance in K-Means
    matches the cosine similarity geometry used by hypothesis fit and continuity matching."""
    if mat.size == 0:
        return mat
    norms = np.linalg.norm(mat, axis=1, keepdims=True)
    norms = np.where(norms > 1e-8, norms, np.float32(1.0))
    return (mat / norms).astype(np.float32, copy=False)


def _feature_matrix(plist: list[Profile], tax: Taxonomy, topics: list[str] | None = None,
                    roles: list[str] | None = None, task_ids: list[str] | None = None) -> np.ndarray:
    """Batch-invariant, outcome-free feature matrix for persona clustering.

    Each block (roles, topics, attempted tasks) is row-wise L2-normalised so squared Euclidean
    distance in K-Means directly optimises weighted cosine similarity — matching `hypotheses.fit`
    and `continuity.similarity` instead of letting concentrated 9-column role vectors drown out
    multi-page topic mixes. Every coordinate depends solely on the visitor and the fixed taxonomy,
    never on batch scalers or transient funnel outcomes (stage, conversion, friction, session count).
    """
    if topics is None or roles is None or task_ids is None:
        s_topics, s_roles, s_tasks = _feature_schema(tax, plist)
        topics = s_topics if topics is None else topics
        roles = s_roles if roles is None else roles
        task_ids = s_tasks if task_ids is None else task_ids

    n = len(plist)
    r_mat = np.zeros((n, len(roles)), dtype=np.float32)
    t_mat = np.zeros((n, len(topics)), dtype=np.float32)
    k_mat = np.zeros((n, len(task_ids)), dtype=np.float32)
    role_idx = {r: j for j, r in enumerate(roles)}
    topic_idx = {tp: j for j, tp in enumerate(topics)}
    task_idx = {tid: j for j, tid in enumerate(task_ids)}

    for i, p in enumerate(plist):
        if p.role_source == "declared" and p.role in role_idx:
            if p.role_scores:
                for j, r in enumerate(roles):
                    r_mat[i, j] = 0.25 * p.role_scores.get(r, 0.0)
                r_mat[i, role_idx[p.role]] += 0.75
            else:
                r_mat[i, role_idx[p.role]] = 1.0
        else:
            for j, r in enumerate(roles):
                r_mat[i, j] = p.role_scores.get(r, 0.0)

        tot_topics = sum(p.topics.values()) or 1
        for tp, c in p.topics.items():
            if tp in topic_idx:
                t_mat[i, topic_idx[tp]] = c / tot_topics

        if task_idx and p.tasks:
            attempted = {a.task_id for a in p.tasks if a.task_id in task_idx}
            if attempted:
                w = 1.0 / len(attempted)
                for tid in attempted:
                    k_mat[i, task_idx[tid]] = w

    blocks = [_l2_normalize_rows(r_mat) * np.float32(1.0), _l2_normalize_rows(t_mat) * np.float32(1.3)]
    if task_ids:
        blocks.append(_l2_normalize_rows(k_mat) * np.float32(0.4))
    return np.hstack(blocks)


def _choose_k(X: np.ndarray, kmin: int, kmax: int, seed: int) -> tuple[int, np.ndarray]:
    n_unique = int(len(np.unique(X, axis=0)))
    upper = min(kmax, len(X) - 1, n_unique)
    if upper < 2:
        return 1, np.zeros(len(X), dtype=np.int32)
    low = min(kmin, upper)
    best: tuple[float, int, np.ndarray | None] = (-2.0, low, None)
    for k in range(low, upper + 1):
        km = KMeans(n_clusters=k, n_init=5, random_state=seed).fit(X)
        if len(set(km.labels_)) < 2:
            continue
        sample = min(len(X), 2000)
        score = silhouette_score(X, km.labels_, sample_size=sample, random_state=seed)
        if score > best[0]:
            best = (score, k, km.labels_)
    if best[2] is None:
        km = KMeans(n_clusters=low, n_init=5, random_state=seed).fit(X)
        return km.n_clusters, km.labels_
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


def _cluster_coherence(X_rows: np.ndarray) -> float:
    """Mean cosine similarity of a cluster's members to its unit centroid (0..1)."""
    if len(X_rows) == 0:
        return 0.0
    if len(X_rows) == 1:
        return 1.0
    Xn = _l2_normalize_rows(X_rows)
    c = Xn.mean(axis=0)
    c_norm = float(np.linalg.norm(c))
    if c_norm <= 1e-8:
        return 0.0
    return float((Xn @ (c / c_norm)).mean())


def _should_merge_workflows(role_a: str | None, sig_a: dict, role_b: str | None, sig_b: dict) -> tuple[bool, float]:
    """True when two behaviour groups represent the same digital workflow rather than distinct personas."""
    from . import hypotheses as hyp
    wf_sim, topic_cos = hyp.workflow_similarity(sig_a, sig_b)
    same_role = bool(role_a and role_b and role_a == role_b)
    merge = (same_role and wf_sim >= WORKFLOW_MERGE_SAME_ROLE and topic_cos >= WORKFLOW_MERGE_TOPIC_MIN) or (
        wf_sim >= WORKFLOW_MERGE_ANY_ROLE
    )
    return merge, wf_sim


def _merge_overlapping_groups(groups: list[dict]) -> list[dict]:
    """Combine groups in priority order when a later group duplicates an earlier group's role + workflow."""
    from . import hypotheses as hyp
    kept: list[dict] = []
    for g in groups:
        if not g["members"]:
            continue
        sig = hyp.group_signature(g["members"])
        role = (g.get("anchor") or {}).get("role") or hyp.dominant_role(sig)
        best_target = None
        best_sim = -1.0
        for target in kept:
            merge, sim = _should_merge_workflows(role, sig, target["role"], target["sig"])
            if merge and sim > best_sim:
                best_sim = sim
                best_target = target
        if best_target is not None:
            best_target["members"].extend(g["members"])
            best_target["rows"].extend(g["rows"])
            best_target["sig"] = hyp.group_signature(best_target["members"])
            best_target["role"] = (best_target.get("anchor") or {}).get("role") or hyp.dominant_role(best_target["sig"])
        else:
            kept.append({**g, "sig": sig, "role": role})
    return kept


def _unsupervised_groups(plist: list[Profile], X: np.ndarray, kmin: int, kmax: int, seed: int,
                         min_cluster: int, log: SuppressionLog) -> list[dict]:
    """Fallback unsupervised partitioning (with workflow-level merging) when no hypotheses match."""
    _, labels = _choose_k(X, kmin, kmax, seed)
    by_lab: dict[int, dict] = {}
    for idx, (p, lab) in enumerate(zip(plist, labels)):
        g = by_lab.setdefault(int(lab), {"members": [], "rows": [], "anchor": None})
        g["members"].append(p)
        g["rows"].append(idx)
    ordered = sorted(by_lab.values(), key=lambda g: -len(g["members"]))
    merged = _merge_overlapping_groups(ordered)
    kept = []
    for g in merged:
        if len(g["members"]) < min_cluster:
            log.add("persona", len(g["members"]))
        else:
            kept.append(g)
    return kept


def _partition_visitors(plist: list[Profile], X: np.ndarray, hypotheses: list[dict] | None,
                        k_anon: int, min_residual: int, kmin: int, kmax: int, seed: int,
                        log: SuppressionLog, active_ids: set[str] | None = None) -> list[dict]:
    """Semi-supervised persona partitioning:
    1. Visitors clearly matching a hypothesis anchor form stable canonical cohorts (surviving down
       to `k_anon` so niche B2B personas never vanish below the 2% / 40-visitor unsupervised floor).
    2. Unassigned visitors are clustered solely on the residual pool to surface coherent, genuinely
       distinct emerging audiences (`coherence >= RESIDUAL_MIN_COHERENCE`).
    3. Overlapping workflows within the same role are merged, and loose border visitors from
       non-distinct residual pockets are absorbed into their closest active anchor (or suppressed).
    """
    from . import hypotheses as hyp
    if not hypotheses:
        return _unsupervised_groups(plist, X, kmin, kmax, seed, min_residual, log)

    h_by_id = {h["id"]: h for h in hypotheses}
    visitor_fits: list[list[tuple[tuple[float, float], dict]]] = []
    raw_buckets: dict[str, dict] = {}
    residual: list[tuple[int, Profile]] = []

    active_ids = active_ids or set()
    for idx, p in enumerate(plist):
        fits = [(hyp.visitor_fit(h, p), h) for h in hypotheses]
        visitor_fits.append(fits)
        (sc, tc), best_h = max(fits, key=lambda item: (round(item[0][0], 6), round(item[0][1], 6)))
        established = best_h["id"] in active_ids
        min_sc = ANCHOR_RETAIN_FIT if established else ANCHOR_CORE_FIT
        min_tc = ANCHOR_RETAIN_TOPIC if established else ANCHOR_CORE_TOPIC
        if sc >= min_sc and tc >= min_tc:
            b = raw_buckets.setdefault(best_h["id"], {"members": [], "rows": [], "anchor": best_h})
            b["members"].append(p)
            b["rows"].append(idx)
        else:
            residual.append((idx, p))

    # Dissolve sub-k_anon or non-fitting anchor buckets back into the residual pool.
    candidate_anchors: list[dict] = []
    for hid, b in raw_buckets.items():
        if len(b["members"]) < k_anon:
            residual.extend(zip(b["rows"], b["members"]))
            continue
        sig = hyp.group_signature(b["members"])
        f = hyp.fit(h_by_id[hid], sig)
        min_fit = hyp.RETAIN_FIT if hid in active_ids else hyp.MIN_FIT
        if f["score"] < min_fit:
            residual.extend(zip(b["rows"], b["members"]))
            continue
        is_draft = str(h_by_id[hid].get("origin", "")).startswith("accepted draft")
        b["_priority"] = (0 if is_draft else 1, round(len(b["members"]) * f["score"], 3), len(b["members"]))
        candidate_anchors.append(b)

    if not candidate_anchors:
        return _unsupervised_groups(plist, X, kmin, kmax, seed, min_residual, log)

    candidate_anchors.sort(key=lambda b: b["_priority"], reverse=True)
    anchored = _merge_overlapping_groups(candidate_anchors)
    active_by_hid = {g["anchor"]["id"]: g for g in anchored if g.get("anchor")}

    # Stage 2: cluster the residual pool to detect coherent, genuinely novel emerging groups.
    novel: list[dict] = []
    leftover: list[tuple[int, Profile]] = []
    if len(residual) >= min_residual:
        res_rows = [idx for idx, _ in residual]
        X_res = X[res_rows]
        kmax_r = min(4, max(2, len(residual) // max(k_anon, min_residual // 2)))
        if len(residual) < max(2 * k_anon, min_residual) or int(len(np.unique(X_res, axis=0))) < 2:
            sub_groups = [{"members": [p for _, p in residual], "rows": res_rows, "anchor": None}]
        else:
            _, r_labels = _choose_k(X_res, 2, kmax_r, seed)
            by_rlab: dict[int, dict] = {}
            for (orig_idx, p), rlab in zip(residual, r_labels):
                sg = by_rlab.setdefault(int(rlab), {"members": [], "rows": [], "anchor": None})
                sg["members"].append(p)
                sg["rows"].append(orig_idx)
            # Reunite homogeneous residual halves before checking min_residual so K-Means k>=2 never splits one emerging group in two.
            sub_groups = _merge_overlapping_groups(sorted(by_rlab.values(), key=lambda g: -len(g["members"])))

        for sg in sub_groups:
            if len(sg["members"]) < min_residual:
                leftover.extend(zip(sg["rows"], sg["members"]))
                continue
            sig = sg.get("sig") or hyp.group_signature(sg["members"])
            role = sg.get("role") or hyp.dominant_role(sig)
            best_target = None
            best_sim = -1.0
            for ag in anchored:
                merge, sim = _should_merge_workflows(role, sig, ag["role"], ag["sig"])
                if merge and sim > best_sim:
                    best_sim = sim
                    best_target = ag
            if best_target is not None:
                best_target["members"].extend(sg["members"])
                best_target["rows"].extend(sg["rows"])
                best_target["sig"] = hyp.group_signature(best_target["members"])
            elif _cluster_coherence(X[sg["rows"]]) >= RESIDUAL_MIN_COHERENCE:
                novel.append(sg)
            else:
                leftover.extend(zip(sg["rows"], sg["members"]))
    else:
        leftover = residual

    # Stage 3: absorb moderate-fit border visitors into active anchors; suppress true noise outliers.
    noise_count = 0
    for orig_idx, p in leftover:
        active_fits = [(ft, h) for ft, h in visitor_fits[orig_idx] if h["id"] in active_by_hid]
        if active_fits:
            (sc, tc), best_h = max(active_fits, key=lambda item: (round(item[0][0], 6), round(item[0][1], 6)))
            if sc >= ANCHOR_BORDER_FIT and tc >= ANCHOR_BORDER_TOPIC:
                target = active_by_hid[best_h["id"]]
                target["members"].append(p)
                target["rows"].append(orig_idx)
                continue
        noise_count += 1
    if noise_count:
        log.add("persona", noise_count)

    return anchored + novel


def build_personas(profiles: dict[str, Profile], tax: Taxonomy, k_anon: int, log: SuppressionLog,
                   hypotheses: list[dict] | None = None, cards: list[dict] | None = None,
                   kmin: int = 3, kmax: int = 10, seed: int = 7, baseline: float | None = None,
                   historical_profiles: dict[str, Profile] | None = None,
                   active_hypothesis_ids: set[str] | None = None,
                   active_card_ids: set[str] | None = None) -> dict:
    """Partition visitors on the active window (`profiles`) via anchored prototypes + coherent
    residual discovery, then explain each group with a hypothesis (ours) and, if uploaded, the
    team's sedcards. When `historical_profiles` is given, older engaged visitors outside `profiles`
    are projected onto the nearest surviving centroid so multi-quarter trends stay populated."""
    from . import hypotheses as hyp
    from .confidence import claim
    empty = {"personas": [], "unsupported": [], "cards": {"matched": [], "unmatched": [], "suggested_new": []}}
    plist = [p for p in profiles.values() if p.pageviews >= 2]   # ignore one-page bounces for clustering
    if len(plist) < max(kmin * k_anon, 10):
        return empty
    topics, roles, task_ids = _feature_schema(tax, plist)
    X = _feature_matrix(plist, tax, topics, roles, task_ids)

    # Unexplained residual cohorts require max(k_anon, min(40, 2%)) to avoid noise; anchored personas survive down to k_anon.
    min_residual = max(k_anon, min(40, int(0.02 * len(plist))))
    groups = _partition_visitors(plist, X, hypotheses, k_anon, min_residual, kmin, kmax, seed, log,
                                 active_ids=active_hypothesis_ids)
    if not groups:
        return empty

    groups.sort(key=lambda g: -len(g["members"]))
    clusters: dict[str, list[Profile]] = {}
    centroids: dict[str, np.ndarray] = {}
    sigs: dict[str, dict] = {}
    mine: dict[str, tuple[dict, dict]] = {}
    claimed_hids: set[str] = set()
    est_hids = active_hypothesis_ids or set()

    for idx, g in enumerate(groups):
        cid = f"p{idx}"
        clusters[cid] = g["members"]
        centroids[cid] = X[g["rows"]].mean(axis=0)
        sig = hyp.group_signature(g["members"])
        sigs[cid] = sig
        anchor = g.get("anchor")
        if anchor is not None:
            f = hyp.fit(anchor, sig)
            min_fit = hyp.RETAIN_FIT if anchor["id"] in est_hids else hyp.MIN_FIT
            if f["score"] >= min_fit:
                mine[cid] = (anchor, f)
                claimed_hids.add(anchor["id"])

    unclaimed_hyps = [h for h in (hypotheses or []) if h["id"] not in claimed_hids]
    unclaimed_sigs = {cid: s for cid, s in sigs.items() if cid not in mine}
    if unclaimed_hyps and unclaimed_sigs:
        mine.update(hyp.assign(unclaimed_hyps, unclaimed_sigs, active_ids=active_hypothesis_ids))

    team_h = [hyp.card_to_hypothesis(c, tax, i) for i, c in enumerate(cards or [])]
    team = hyp.assign(team_h, sigs, active_ids=active_card_ids) if team_h else {}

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
    if historical_profiles and personas:
        active_ids = set(profiles)
        older_plist = [hp for vid, hp in historical_profiles.items() if vid not in active_ids and hp.pageviews >= 2]
        if older_plist:
            X_older = _feature_matrix(older_plist, tax, topics, roles, task_ids)
            C = np.vstack([centroids[p["id"]] for p in personas])
            nearest = ((X_older[:, None, :] - C[None, :, :]) ** 2).sum(axis=2).argmin(axis=1)
            for hp, p_idx in zip(older_plist, nearest):
                personas[int(p_idx)]["_members"].append(hp.visitor_id)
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
