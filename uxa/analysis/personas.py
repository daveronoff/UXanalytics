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

NEUTRAL_NAMES = ["Alex", "Sam", "Robin", "Kim", "Jordan", "Taylor", "Charlie", "Morgan", "Avery",
                 "Jamie", "Riley", "Quinn", "Noa", "Luca", "Sasha", "Andrea"]


def _features(p: Profile, tax: Taxonomy, topics: list[str], roles: list[str]) -> list[float]:
    tot_topics = sum(p.topics.values()) or 1
    role_vec = [1.0 if (p.role_source == "declared" and p.role == r) else p.role_scores.get(r, 0.0) for r in roles]
    topic_vec = [p.topics[t] / tot_topics for t in topics]
    fs = p.furthest_stage
    stage_vec = [1.0 if fs == s else 0.0 for s in STAGES]
    sess = len(p.sessions)
    return [
        *[2 * x for x in role_vec],          # role evidence weighs most
        *topic_vec,
        *stage_vec,
        math.log1p(sess), math.log1p(p.pageviews),
        sum(p.friction.values()) / sess,
        1.0 if p.converted else 0.0,
        p.intent / 100,
        1.0 if p.device == "mobile" else 0.0,
    ]


def _choose_k(X: np.ndarray, kmin: int, kmax: int, seed: int) -> tuple[int, np.ndarray]:
    best = (-1.0, kmin, None)
    for k in range(kmin, min(kmax, len(X) - 1) + 1):
        km = KMeans(n_clusters=k, n_init=10, random_state=seed).fit(X)
        sample = min(len(X), 3000)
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
                   kmin: int = 3, kmax: int = 10, seed: int = 7) -> list[dict]:
    plist = [p for p in profiles.values() if p.pageviews >= 2]   # ignore one-page bounces for clustering
    if len(plist) < max(kmin * k_anon, 10):
        return []
    topics = sorted({t for p in plist for t in p.topics})
    roles = sorted(tax.roles)
    X = StandardScaler().fit_transform(np.array([_features(p, tax, topics, roles) for p in plist]))
    _, labels = _choose_k(X, kmin, kmax, seed)

    clusters: dict[int, list[Profile]] = {}
    for p, lab in zip(plist, labels):
        clusters.setdefault(int(lab), []).append(p)

    personas = []
    used_names: set[str] = set()
    for lab, members in sorted(clusters.items(), key=lambda kv: -len(kv[1])):
        # tiny clusters are noise, not personas: need k visitors and at least 2% of the audience
        if len(members) < max(k_anon, 0.02 * len(plist)):
            log.add("persona", len(members))
            continue
        who = agg.who_stats(members, tax, k_anon, log)
        top_role = next((v["label"] for v in who["role"]["values"] if v["label"] != "Other / suppressed"), None)
        top_buying = next((v["label"] for v in who["buying_role"]["values"] if v["label"] != "Other / suppressed"), None)
        arch = archetype(members)
        if top_role in tax.role_titles:      # sentence case: "The hands-on cell therapy developer"
            title = f"The {arch.lower()} {tax.role_titles[top_role]}"
        else:
            title = f"The {arch} {top_role or 'Visitor'}"
        alias = _alias(title, used_names)
        tasks = agg.task_stats(members, tax, k_anon, log)
        pains = agg.pain_stats(members, tax, k_anon, log, limit=5)
        needs = agg.need_stats(members, k_anon, log)
        journey = agg.journey_stats(members, k_anon, log)
        jmap = agg.journey_map(members, tax, k_anon, log)
        metrics = agg.metric_stats(members, k_anon)
        personas.append({
            "id": f"p{lab}",
            "name": title,
            "alias": alias,
            "archetype": arch,
            "visitors": len(members),
            "share": round(len(members) / len(plist), 3),
            "summary": _narrative(alias, top_role, top_buying, arch, tasks, needs, pains, journey, metrics, tax.role_nouns),
            "who": who,
            "goals": [{"task": t["label"], "visitors": t["visitors"], "success_rate": t["success_rate"]} for t in tasks[:5]],
            "jobs": [t["job"]["text"] for t in sorted(tasks, key=lambda t: -t["visitors"])[:3]],
            "needs": needs,
            "pains": pains,
            "journey": journey,
            "metrics": metrics,
            "voice": _voice(members, k_anon),
            "journey_map": jmap,
            "role": top_role,
            "icon": tax.role_icons.get(top_role, "user"),
            "group": tax.role_groups.get(top_role, {"id": "other", "label": "Other visitors", "color": 4, "icon": "users"}),
            "_members": [m.visitor_id for m in members],   # internal: removed before the API responds
        })
    return personas


def _alias(title: str, used: set[str]) -> str:
    h = int(hashlib.sha1(title.encode()).hexdigest(), 16)
    for i in range(len(NEUTRAL_NAMES)):
        name = NEUTRAL_NAMES[(h + i) % len(NEUTRAL_NAMES)]
        if name not in used:
            used.add(name)
            return name
    return "Persona"


def _pct(x: float | None) -> str:
    return "n/a" if x is None else f"{round(100 * x)}%"


def _narrative(alias, role, buying, arch, tasks, needs, pains, journey, metrics, nouns) -> str:
    parts = [f"{alias} is typically {nouns.get(role, 'a visitor')}"
             + (f" acting as {buying} in the buying process" if buying and buying != "unknown" else "") + "."]
    if tasks:
        t = max(tasks, key=lambda t: t["visitors"])
        parts.append(f"Their main job: {t['job']['motivation']} (task success {_pct(t['success_rate'])}).")
    if needs["content_needs"]:
        parts.append("What they look for: " + "; ".join(n["label"] for n in needs["content_needs"][:3]) + ".")
    if pains:
        parts.append(f"Biggest pain: {pains[0]['statement']}")
    parts.append(f"Converts at {_pct(metrics['conversion_rate'])} after a median of "
                 f"{journey['median_sessions']:g} sessions.")
    return " ".join(parts)


def _voice(members: list[Profile], k: int) -> list[str]:
    """Up to 3 scrubbed, self-declared feedback snippets (research consent only, cohort >= k)."""
    fb = [str(p.declared["feedback"]) for p in members if p.declared.get("feedback")]
    # quotes are survey data: only with enough coverage to be representative
    if len(members) < k or len(fb) < agg.DECLARED_MIN_COVERAGE * len(members):
        return []
    return sorted(set(fb), key=len)[:3]
