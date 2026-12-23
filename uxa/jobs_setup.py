"""Setup › Jobs: a job and how it is measured, read and saved as one thing.

A job holds one or more ways to do it. A way says on which pages it starts, which goals finish it and the steps in
between. In the store a way is a task and the job names it in `task_ids`, so links, releases, alerts and
exports that point at a task id keep working.
"""
from __future__ import annotations

import re
from typing import Any

from . import jtbd, site_settings
from .site_settings import RULE_KEYS, SettingsError

NEW_GOAL_KEYS = ("label", "key", "pages", "events")


def view(tax, base: dict, ov: dict, job_stats: list[dict], task_stats: list[dict], k: int) -> dict:
    """Every job with its ways, the goals a way can end on, and the ways no job uses."""
    from .analysis.task_detail import describe, pattern_words
    out = jtbd.jtbd_view(tax, base, ov, job_stats, task_stats, k)
    rates = {j["id"]: j.get("success_rate") for j in job_stats}
    seen = {t["id"]: t for t in task_stats}
    file_tasks = {t["id"] for t in base.get("tasks") or ()}
    users: dict[str, list[str]] = {}
    for j in tax.jobs:
        for tid in j.task_ids:
            users.setdefault(tid, []).append(j.label)
    ways = {}
    for t in tax.tasks:
        d = describe(t, tax)
        words = {**dict(zip(d["start"], d["start_words"])), **{p: pattern_words(p, tax) for p in d["success_pages"]}}
        ways[t.id] = {"id": t.id, "label": t.label, "in_file": t.id in file_tasks,
                      **{key: d[key] for key in ("start", "success_goals", "success_events", "success_pages")},
                      "steps": [{"label": s["label"], "pattern": s["pattern"]} for s in d["steps"]], "words": words,
                      "visitors": (seen.get(t.id) or {}).get("visitors"), "success_rate": (seen.get(t.id) or {}).get("success_rate"),
                      "used_by": users.get(t.id, [])}
    for j in out["jobs"]:
        j["ways"] = [ways[t] for t in j.pop("task_ids") if t in ways]
        j["success_rate"] = rates.get(j["id"])
    return {"jobs": out["jobs"], "roles": out["roles"], "situations": out["situations"], "k": k,
            "unused_ways": [w for tid, w in ways.items() if tid not in users],
            "goals": [{"id": g.id, "label": g.label, "key": g.key, "events": list(g.events),
                       "page_words": [pattern_words(rx.pattern, tax) for rx in g.pages]} for g in tax.goals],
            "customised": any(key in ov for key in ("jobs", "situations", "tasks"))}


def _slug(label: str, taken: set[str], fallback: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "_", label.lower()).strip("_")[:50] or fallback
    out, n = base, 2
    while out in taken:
        out, n = f"{base}_{n}", n + 1
    taken.add(out)
    return out


def _blank(way: dict) -> bool:
    return not way.get("id") and not any(way.get(key) for key in RULE_KEYS)


def _rules(t: dict) -> dict:
    return {"label": t["label"], **{key: t.get(key) or [] for key in RULE_KEYS}}


def changes(body: dict, tax, base: dict, ov: dict, goals: list[dict]) -> dict:
    """The site settings a save of the Jobs page changes. `jobs: null` goes back to the site file. `new_goals` are
    added to the current `goals`, so a job can end on a goal created in its form."""
    out: dict[str, Any] = {}
    if "situations" in body:
        out["situations"] = body["situations"]
    if body.get("new_goals"):
        if not all(isinstance(g, dict) for g in body["new_goals"]):
            raise SettingsError("Expected a list of goals.")
        out["goals"] = [{key: g.get(key) for key in ("id", *NEW_GOAL_KEYS)} for g in goals] \
            + [{key: g.get(key) for key in NEW_GOAL_KEYS} for g in body["new_goals"]]
    if "jobs" not in body:
        return out
    if body["jobs"] is None:
        return {**out, "jobs": None, "tasks": None}
    if not isinstance(body["jobs"], list):
        raise SettingsError("Expected a list of jobs.")

    current = {t["id"]: t for t in (_as_dict(t) for t in tax.tasks)}
    job_ids = {j.id for j in tax.jobs} | {str(j.get("id")) for j in body["jobs"] if isinstance(j, dict) and j.get("id")}
    task_ids, tasks, jobs = set(current), {}, []
    for i, j in enumerate(body["jobs"]):
        if not isinstance(j, dict) or not str(j.get("label") or "").strip():
            raise SettingsError(f"Job {i + 1}: give the job a name.")
        label = str(j["label"]).strip()
        jid = str(j.get("id") or "") or _slug(label, job_ids, "job")
        ways = [w for w in j.get("ways") or () if isinstance(w, dict) and not _blank(w)]
        ids = []
        for w in ways:
            wid = str(w.get("id") or "")
            if not wid:
                wid = jid if jid not in task_ids and not ids else _slug(str(w.get("label") or label), task_ids | job_ids, "way")
                task_ids.add(wid)
            t = {**{key: w.get(key) or [] for key in RULE_KEYS}, "id": wid, "label": str(w.get("label") or "").strip() or label}
            if wid != jid and (wid not in current or current[wid].get("way_of")):
                t["way_of"] = jid           # belongs to this job only: it doesn't become a job of its own
            if wid == jid or len(ways) == 1:
                t["importance"] = j.get("importance")
                t["job"] = {key: j.get(key) for key in ("situation", "motivation", "outcome", "dimension")}
            tasks[wid] = t
            ids.append(wid)
        jobs.append({**{key: j.get(key) for key in ("label", "situation", "motivation", "outcome", "dimension", "importance", "roles")},
                     "id": jid, "task_ids": ids})

    # what a client doesn't know about stays: tasks of the site file, and tasks no job used before
    used = {t for j in tax.jobs for t in j.task_ids}
    file_tasks = {t["id"] for t in base.get("tasks") or ()}
    for tid, t in current.items():
        if tid not in tasks and (tid in file_tasks or tid not in used):
            tasks[tid] = t
    order = [*current, *(t for t in tasks if t not in current)]
    clean = {t["id"]: t for t in site_settings.clean({"tasks": [tasks[t] for t in order if t in tasks]})["tasks"]}
    before = {t["id"]: t for t in site_settings.clean({"tasks": list(current.values())})["tasks"]} if current else {}
    if clean.keys() != before.keys() or any(_rules(t) != _rules(before[tid]) for tid, t in clean.items()):
        out["tasks"] = list(clean.values())

    cleaned = site_settings.clean({"jobs": jobs})["jobs"]
    if "tasks" in out or ov.get("tasks") is not None:
        out["jobs"] = cleaned                     # saved tasks carry job fields too: the job is the one that counts
    else:
        in_file = {j["id"]: j for j in site_settings.clean({"jobs": jtbd.hydrate_jobs(base)})["jobs"]}
        saved = {j["id"] for j in ov.get("jobs") or ()}
        kept = [j for j in cleaned if j["id"] in saved or j != in_file.get(j["id"])]
        if kept or saved:
            out["jobs"] = kept
    return out


def _as_dict(t) -> dict:
    return {"id": t.id, "label": t.label, "start": [p.pattern for p in t.start], "success_goals": list(t.success_goals),
            "success_events": list(t.success_events), "success_pages": [p.pattern for p in t.success_pages],
            "steps": [{"label": s.label, "pattern": s.pattern.pattern} for s in t.steps],
            "importance": t.importance, "job": dict(t.job), **({"way_of": t.way_of} if t.way_of else {})}
