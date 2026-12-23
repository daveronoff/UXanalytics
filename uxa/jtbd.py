"""First-class Jobs to be Done (JTBD) model, overrides, goal-rename cascading, and aggregation."""
from __future__ import annotations

import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from statistics import mean
from typing import Any

DIMENSIONS = ("functional", "emotional", "social")
_SYNC_KEYS = ("label", "situation", "motivation", "outcome", "dimension", "importance", "roles", "task_ids")


@dataclass
class JobDef:
    id: str
    label: str
    situation: str = ""
    motivation: str = ""
    outcome: str = ""
    dimension: str = "functional"
    importance: float | None = None
    roles: list[str] = field(default_factory=list)
    task_ids: list[str] = field(default_factory=list)
    source: str = "site"


def _mot(label: str, raw: Any = None) -> str:
    return str(raw) if raw else ((label[0].lower() + label[1:]) if label else "")


def _job_entry(jid: str, lbl: str, sit: Any, mot: Any, outc: Any, dim: Any, imp: Any,
               roles: list[str], tids: list[str], source: Any) -> dict:
    return {
        "id": jid, "label": lbl, "situation": str(sit or ""), "motivation": _mot(lbl, mot),
        "outcome": str(outc or "get it done"), "dimension": dim if dim in DIMENSIONS else "functional",
        "importance": float(imp) if imp is not None else None,
        "roles": roles, "task_ids": tids, "source": str(source or "site"),
    }


def expand_jobs(data: dict) -> dict:
    """A site file may write a job together with how it is measured (`start`, `goals`, `steps` inside `jobs:`), and
    name `jobs` instead of `tasks` for roles and personas. Returns the data in the form the app works with."""
    data = dict(data)
    if isinstance(data.get("roles"), dict):
        data["roles"] = {k: use_jobs(r) for k, r in data["roles"].items()}
    if isinstance(data.get("personas"), list):
        data["personas"] = [use_jobs(p) for p in data["personas"]]
    if not isinstance(data.get("jobs"), list):
        return data
    inline = [j for j in data["jobs"] if isinstance(j, dict) and "task_ids" not in j and (j.get("start") or j.get("goals"))]
    if not inline:
        return data
    tasks, jobs = list(data.get("tasks") or ()), []
    for j in data["jobs"]:
        if not any(j is x for x in inline):
            jobs.append(j)
            continue
        story = {k: j[k] for k in ("situation", "motivation", "outcome", "dimension") if j.get(k)}
        tasks.append({**{k: j[k] for k in ("id", "label", "start", "success_events", "success_pages", "steps", "importance") if k in j},
                      "success_goals": list(j.get("goals") or j.get("success_goals") or ()), "job": story})
        jobs.append({**{k: v for k, v in j.items() if k in ("id", "label", "roles", "importance", *story)}, "task_ids": [j.get("id")]})
    data["tasks"] = tasks
    if len(inline) == len(data["jobs"]) == len(tasks) and not any("roles" in j for j in inline):
        del data["jobs"]          # one task per job: the app derives the same jobs, and the roles' lists count
    else:
        data["jobs"] = jobs
    return data


def use_jobs(item: Any) -> Any:
    """A role or persona that lists `jobs` by id, in the older form (`tasks`)."""
    if not isinstance(item, dict) or "jobs" not in item:
        return item
    return {**{k: v for k, v in item.items() if k != "jobs"}, "tasks": [*(item.get("tasks") or ()), *(item["jobs"] or ())]}


def hydrate_jobs(data: dict) -> list[dict]:
    """Build normalized job dicts from explicit `jobs:` or 1:1 from `tasks:` + `roles.<r>.tasks`."""
    rft: dict[str, list[str]] = defaultdict(list)
    for rk, rv in (data.get("roles") or {}).items():
        for tid in (rv or {}).get("tasks") or ():
            rft[str(tid)].append(str(rk))
    if data.get("jobs") is not None:
        out = []
        for j in data.get("jobs") or ():
            tids = [str(x) for x in (j.get("task_ids") or ()) if str(x)]
            roles = (list(dict.fromkeys(str(x) for x in j["roles"] if str(x))) if j.get("roles") is not None
                     else list(dict.fromkeys(rk for tid in tids for rk in rft.get(tid, ()))))
            out.append(_job_entry(str(j["id"]), str(j.get("label") or j["id"]), j.get("situation"),
                                  j.get("motivation"), j.get("outcome"), j.get("dimension"), j.get("importance"),
                                  roles, tids, j.get("source")))
        return out
    out = []
    for t in data.get("tasks") or ():
        if t.get("way_of"):       # one more way to do another job, not a job of its own
            continue
        tid, lbl, job = str(t["id"]), str(t["label"]), t.get("job") or {}
        out.append(_job_entry(tid, lbl, job.get("situation"), job.get("motivation"), job.get("outcome"),
                              job.get("dimension"), t.get("importance"), list(rft.get(tid, ())), [tid], t.get("source")))
    return out


def parse_importance(raw: Any, label: str, err_cls: type[Exception]) -> float | None:
    if raw in (None, ""):
        return None
    try:
        imp = float(raw)
    except (TypeError, ValueError):
        raise err_cls(f"“{label}”: importance must be a number from 1 to 10.")
    if not 1 <= imp <= 10:
        raise err_cls(f"“{label}”: importance must be from 1 to 10.")
    return imp


def clean_jobs(raw_jobs: list, err_cls: type[Exception]) -> list[dict]:
    if len(raw_jobs) > 50:
        raise err_cls("At most 50 jobs.")
    out: list[dict] = []
    for i, j in enumerate(raw_jobs):
        if not isinstance(j, dict):
            raise err_cls(f"Job {i + 1}: expected a job object.")
        label = str(j.get("label") or "").strip()[:80]
        if not label:
            raise err_cls(f"Job {i + 1}: give the job a name.")
        jid = str(j.get("id") or "").strip() or re.sub(r"[^a-z0-9]+", "_", label.lower()).strip("_")
        if not re.fullmatch(r"[a-z0-9_]{1,60}", jid):
            raise err_cls(f"“{label}”: the id may only contain small letters, digits and _.")
        dim = "functional" if j.get("dimension") in (None, "") else str(j["dimension"]).strip().lower()
        if dim not in DIMENSIONS:
            raise err_cls(f"“{label}”: dimension must be functional, emotional or social.")
        imp = parse_importance(j.get("importance"), label, err_cls)
        out.append({
            "id": jid, "label": label,
            "situation": str(j.get("situation") or "").strip().removeprefix("When ").removeprefix("when ")[:160],
            "motivation": _mot(label, str(j.get("motivation") or "").strip())[:160],
            "outcome": str(j.get("outcome") or "get it done").strip()[:160], "dimension": dim, "importance": imp,
            "roles": list(dict.fromkeys(str(r).strip() for r in (j.get("roles") or ()) if str(r or "").strip())),
            "task_ids": list(dict.fromkeys(str(t).strip() for t in (j.get("task_ids") or ()) if str(t or "").strip())),
        })
    if len({x["id"] for x in out}) != len(out):
        raise err_cls("Two jobs have the same id.")
    return out


def clean_situations(raw_sits: dict, err_cls: type[Exception]) -> dict[str, str]:
    if not isinstance(raw_sits, dict):
        raise err_cls("Situations must be an object mapping channels to sentences.")
    if len(raw_sits) > 20:
        raise err_cls("At most 20 channel situations.")
    out: dict[str, str] = {}
    for k, v in raw_sits.items():
        ck = str(k or "").strip()
        if not re.fullmatch(r"[a-z0-9_]{1,40}", ck):
            raise err_cls(f"Situation channel “{ck}”: use small letters, digits and _.")
        if text := str(v or "").strip().removeprefix("When ").removeprefix("when ")[:160]:
            out[ck] = text
    return out


def merge_jobs(data: dict, ov: dict) -> None:
    """Apply `situations` and `jobs` overrides onto `data` (after tasks have been merged)."""
    if ov.get("situations"):
        data["situations"] = {**(data.get("situations") or {}), **ov["situations"]}
    jobs = hydrate_jobs(data)
    if ov.get("jobs") is not None:
        by_id, touched = {j["id"]: i for i, j in enumerate(jobs)}, set()
        for j in ov["jobs"]:
            touched.update(j.get("task_ids") or ())
            if j["id"] in by_id:
                old = jobs[by_id[j["id"]]]
                touched.update(old.get("task_ids") or ())
                same = all(j.get(k) == old.get(k) for k in _SYNC_KEYS)
                jobs[by_id[j["id"]]] = {**j, "source": old.get("source", "site") if same else "edited"}
            else:
                jobs.append({**j, "source": "custom"})
        if touched and isinstance(data.get("roles"), dict):
            for rk, rv in data["roles"].items():
                kept = [tid for tid in (rv.get("tasks") or ()) if tid not in touched]
                extras = [tid for j in jobs if rk in j["roles"] for tid in j["task_ids"] if tid in touched]
                rv["tasks"] = list(dict.fromkeys(kept + extras))
        tasks_by_id = {t["id"]: t for t in (data.get("tasks") or ()) if isinstance(t, dict)}
        for j in jobs:
            tid = j["id"] if j["id"] in tasks_by_id else (j["task_ids"][0] if len(j["task_ids"]) == 1 else None)
            if tid and tid in tasks_by_id:
                tasks_by_id[tid]["importance"] = j.get("importance")
                tjob = {"motivation": j["motivation"], "outcome": j["outcome"], "dimension": j["dimension"]}
                if j.get("situation"):
                    tjob["situation"] = j["situation"]
                tasks_by_id[tid]["job"] = tjob
    data["jobs"] = jobs


def reconcile_deletions(base: dict, cur_ov: dict, ov: dict, changes: dict) -> None:
    """Make deleting a custom job or a custom task real, whichever is saved first (changes `ov` in place).

    Jobs saved without a job that is only there because of a custom task: that task goes too, so the job does not
    come back. Tasks saved without a custom task: it is dropped from every saved job, and from the saved list
    when it was a 1:1 job of that task, so the jobs no longer point at a task that does not exist."""
    base_ids = {str(t.get("id")) for t in base.get("tasks") or () if isinstance(t, dict)}
    if "jobs" in changes and "tasks" not in changes and ov.get("jobs") is not None and ov.get("tasks"):
        kept = {j["id"] for j in ov["jobs"]} | {t for j in ov["jobs"] for t in j.get("task_ids") or ()}
        ov["tasks"] = [t for t in ov["tasks"] if t["id"] in base_ids or t["id"] in kept]
    if "tasks" in changes and "jobs" not in changes and ov.get("jobs"):
        left = {t["id"] for t in ov.get("tasks") or ()} | base_ids
        gone = {t["id"] for t in (cur_ov.get("tasks") or ()) if t["id"] not in base_ids and t["id"] not in left}
        if gone:
            jobs = []
            for j in ov["jobs"]:
                tids = [t for t in j.get("task_ids") or () if t not in gone]
                if j["id"] in gone and not tids:
                    continue
                jobs.append({**j, "task_ids": tids})
            ov["jobs"] = jobs


def keep_job_fields(tasks: list | None, tax) -> list | None:
    """Tasks sent without `importance` or `job` keep the current ones: those are edited under Jobs, and the
    Tasks form must not write back the copy it loaded earlier."""
    out = []
    for t in tasks or ():
        cur = tax.task(str(t.get("id") or "")) if isinstance(t, dict) else None
        if cur:
            t = {**({} if "importance" in t else {"importance": cur.importance}),
                 **({} if "job" in t else {"job": dict(cur.job)}),
                 **({"way_of": cur.way_of} if cur.way_of else {}), **t}
        out.append(t)
    return out if tasks is not None else None


def sync_jobs_from_tasks(jobs: list[dict] | None, tasks: list[dict] | None) -> list[dict] | None:
    """When tasks are saved, their job fields win over an older Jobs edit of the same 1:1 job (roles stay)."""
    if not jobs or not tasks:
        return jobs
    by_id = {t["id"]: t for t in tasks}
    out = []
    for j in jobs:
        tids = j.get("task_ids") or []
        tid = j["id"] if j["id"] in by_id else (tids[0] if len(tids) == 1 else None)
        t = by_id.get(tid)
        if t is not None:
            tj = t.get("job") or {}
            j = {**j, "importance": t.get("importance"),
                 **{k: tj[k] for k in ("situation", "motivation", "outcome", "dimension") if tj.get(k)},
                 **({"label": t["label"]} if tid == j["id"] else {})}
        out.append(j)
    return out


def job_stats(profiles: list, tax, k: int, log=None, role: str | None = None) -> list[dict]:
    """Ulwick opportunity and task-backed execution metrics per JobDef (supports 1:N tasks)."""
    from .analysis.aggregate import DEFAULT_IMPORTANCE, _exit_name, jtbd_statement
    from .analysis.profiles import med
    from .privacy.policy import k_anonymize

    n_total = len(profiles) or 1
    per_task: dict[str, list] = defaultdict(list)
    for p in profiles:
        for a in p.tasks:
            per_task[a.task_id].append(a)
    tasks_by_id = {t.id: t for t in tax.tasks}
    out = []
    for j in getattr(tax, "jobs", ()):
        atts = [a for tid in j.task_ids for a in per_task.get(tid, ())]
        vis = {a.visitor_id for a in atts}
        if len(vis) < k:
            if vis and log:
                log.add("job", len(vis))
            continue
        succ_vis = {a.visitor_id for a in atts if a.success}
        sr, imp10 = len(succ_vis) / len(vis), (j.importance if j.importance is not None else DEFAULT_IMPORTANCE)
        sat10, failed = 10 * sr, [a for a in atts if not a.success]
        exit_pages = k_anonymize(dict(Counter(a.exit_url for a in failed if a.exit_url)), k, "job_exit", log)
        win_t = Counter(tp for a in atts if a.success for tp in a.topics_before)
        lose_t = Counter(tp for a in atts if not a.success for tp in a.topics_before)
        n_s, n_f = max(1, len([a for a in atts if a.success])), max(1, len(failed))
        drivers = sorted(((tp, win_t[tp] / n_s - lose_t[tp] / n_f) for tp in win_t), key=lambda x: -x[1])
        sit_ch = Counter(a.channel for a in atts).most_common(1)[0][0]
        subtasks = [{"id": tid, "label": tasks_by_id[tid].label, "visitors": len(tv),
                     "success_rate": round(len({a.visitor_id for a in t_atts if a.success}) / len(tv), 3)}
                    for tid in j.task_ids if tid in tasks_by_id
                    and (t_atts := per_task.get(tid, ())) and len(tv := {a.visitor_id for a in t_atts}) >= k]
        job_dict = {"motivation": j.motivation, "outcome": j.outcome, "dimension": j.dimension,
                    **({"situation": j.situation} if j.situation else {})}
        out.append({
            "id": j.id, "label": j.label, "task_ids": list(j.task_ids), "tasks": subtasks,
            "roles": list(j.roles), "source": j.source, "visitors": len(vis), "share": round(len(vis) / n_total, 3),
            "attempts": len(atts), "importance": round(imp10, 1),
            "importance_source": "team" if j.importance is not None else "default",
            "satisfaction": round(sat10, 1), "failing_visitors": len(vis) - len(succ_vis),
            "other_goal_visitors": len({a.visitor_id for a in atts if a.other_goal} - succ_vis),
            "opportunity": round(imp10 + max(imp10 - sat10, 0), 1), "success_rate": round(sr, 3),
            "median_steps": med([a.steps for a in atts]), "median_seconds": med([a.seconds for a in atts]),
            "friction_per_attempt": round(mean(a.friction for a in atts), 2),
            "top_exit_pages": [{"url": u, "visitors": n, "name": _exit_name(u, tax)} for u, n in list(exit_pages.items())[:5]],
            "success_drivers": [{"topic": tp, "lift": round(l, 2)} for tp, l in drivers[:4] if l > 0.05],
            "job": jtbd_statement(job_dict, j.situation or tax.situation(sit_ch, role)), "job_dimension": j.dimension,
        })
    return sorted(out, key=lambda x: -x["opportunity"])


def jtbd_view(tax, base: dict, ov: dict, job_stats_list: list[dict], task_stats_list: list[dict], k: int) -> dict:
    seen = {j["id"]: j for j in job_stats_list}
    base_ids = {j["id"] for j in hydrate_jobs(base)}
    return {
        "jobs": [{"id": j.id, "label": j.label, "situation": j.situation, "motivation": j.motivation,
                  "outcome": j.outcome, "dimension": j.dimension, "importance": j.importance,
                  "roles": list(j.roles), "task_ids": list(j.task_ids), "source": j.source, "in_file": j.id in base_ids,
                  "visitors": (seen.get(j.id) or {}).get("visitors"),
                  "satisfaction": (seen.get(j.id) or {}).get("satisfaction"),
                  "opportunity": (seen.get(j.id) or {}).get("opportunity")} for j in getattr(tax, "jobs", ())],
        "roles": [{"id": rk, "label": rl} for rk, rl in tax.roles.items()],
        "tasks": [{"id": t.id, "label": t.label} for t in tax.tasks],
        "dimensions": list(DIMENSIONS), "situations": dict(tax.situations),
        "customised": any(key in ov for key in ("jobs", "situations")), "k": k,
    }
