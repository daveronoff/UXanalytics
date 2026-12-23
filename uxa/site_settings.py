"""Site settings the team edits in the app (Goals, Page mapping), stored next to the data.

taxonomy.yaml stays the site's starting point. What is changed in the app is kept as overrides in
the store (key "site_settings") and laid over the file whenever the taxonomy is built:

  key_conversions   which conversion events count as a goal (replaces the file's list when set)
  goal_pages        goals reached by visiting a page: [{pattern, label}]
  custom_pages      page rules added in the app: [{pattern, topic, stage}]; they come before the
                    file's rules, so they win when both match
  feeling           "How it feels" tuning: {struggle_at, band, floor}
  tasks             tasks changed or added in Setup > Tasks: [{id, label, start, success_goals,
                    success_events, success_pages, steps: [{label, pattern}], job}]; a task with the
                    id of one in the file replaces its rules (its job statement stays unless given)

Nothing here is about individual visitors: counts below k are not shown.
"""
from __future__ import annotations

import copy
import re
from collections import Counter, defaultdict
from typing import Any
from urllib.parse import urlsplit

import yaml

from . import goals as goalcfg, jtbd
from .model import Session
from .taxonomy import STAGES, Taxonomy

KEY = "site_settings"
RULE_KEYS = ("start", "success_goals", "success_events", "success_pages", "steps")
MAX_RULES = 300
MAX_PATTERN = 300


class SettingsError(ValueError):
    pass


def load_base(path: str) -> dict:
    with open(path) as f:
        return jtbd.expand_jobs(yaml.safe_load(f))


def _merge_custom_page(r: dict, by_pat: dict[str, dict]) -> dict:
    bp = by_pat.get(r["pattern"]) or {}
    return {**({"roles": dict(bp["roles"])} if "roles" not in r and bp.get("roles") else {}),
            **({"needs": list(bp["needs"])} if "needs" not in r and bp.get("needs") else {}),
            **r, "source": "custom"}


def merge(base: dict, ov: dict | None) -> dict:
    """The taxonomy data with the app's overrides applied."""
    data = copy.deepcopy(base)
    ov = ov or {}
    file_goals = goalcfg.file_goals(data)
    goalcfg.merge_goals(data, ov)
    fit = lambda t: goalcfg.adopt(goalcfg.keep_success(t, data["goals"], file_goals), data["goals"])   # noqa: E731
    data["tasks"] = [fit(t) for t in data.get("tasks") or []]
    if ov.get("custom_pages"):
        base_pages = list(data.get("pages", []))
        by_pat = {p.get("pattern"): p for p in base_pages if isinstance(p, dict)}
        data["pages"] = [_merge_custom_page(r, by_pat) for r in ov["custom_pages"]] + base_pages
    if ov.get("feeling"):
        data["feeling"] = {**(data.get("feeling") or {}), **ov["feeling"]}
    if ov.get("tasks") is not None:
        tasks = [dict(t) for t in data.get("tasks", []) or []]
        by_id = {t["id"]: i for i, t in enumerate(tasks)}
        for t in map(fit, ov["tasks"]):
            if t["id"] in by_id:
                old = tasks[by_id[t["id"]]]
                new = {**old, **{k: v for k, v in t.items() if k != "job" or v}}
                same = (all((new.get(k) or []) == (old.get(k) or []) for k in RULE_KEYS) and new["label"] == old["label"]
                        and new.get("importance") == old.get("importance") and (new.get("job") or {}) == (old.get("job") or {}))
                tasks[by_id[t["id"]]] = {**new, "source": old.get("source", "site") if same else "edited"}
            else:
                tasks.append({**t, "job": t.get("job") or {"motivation": t["label"][0].lower() + t["label"][1:],
                                                           "outcome": "get it done", "dimension": "functional"},
                              "source": "custom"})
        data["tasks"] = tasks
    jtbd.merge_jobs(data, ov)
    return data


def _pattern(p: Any, what: str) -> str:
    p = str(p or "").strip()
    if not p:
        raise SettingsError(f"{what}: the URL pattern is empty.")
    if len(p) > MAX_PATTERN:
        raise SettingsError(f"{what}: the URL pattern is longer than {MAX_PATTERN} characters.")
    try:
        re.compile(p)
    except re.error as e:
        raise SettingsError(f"{what}: “{p}” is not a valid pattern ({e}).")
    return p


def _clean_custom_page(r: dict, i: int) -> dict[str, Any]:
    topic = str(r.get("topic") or "").strip()[:80]
    if not topic:
        raise SettingsError(f"Rule {i + 1}: give the pages a topic, such as “product page”.")
    if r.get("stage") not in STAGES:
        raise SettingsError(f"Rule {i + 1}: choose a journey stage.")
    item: dict[str, Any] = {"pattern": _pattern(r.get("pattern"), f"Rule {i + 1}"), "topic": topic, "stage": r["stage"]}
    if r.get("roles") is not None:
        try:
            item["roles"] = {str(k).strip(): float(v) for k, v in dict(r["roles"]).items() if str(k).strip()}
        except (TypeError, ValueError):
            raise SettingsError(f"Rule {i + 1}: role weights must be numbers.")
    if r.get("needs") is not None:
        item["needs"] = [str(n).strip()[:120] for n in r["needs"] if str(n).strip()][:10]
    return item


def clean(ov: dict) -> dict:
    """Validate and normalise overrides sent by the app. Raises SettingsError with a readable message."""
    out: dict[str, Any] = {}
    if "goals" in ov:
        out["goals"] = None if ov["goals"] is None else goalcfg.clean_goals(ov["goals"], _pattern, SettingsError)
    if "key_conversions" in ov:
        kc = ov["key_conversions"]
        if kc is not None:
            names = [str(x).strip() for x in kc if str(x).strip()]
            if any(not re.fullmatch(r"[\w.\-:]{1,80}", n) for n in names):
                raise SettingsError("Event names may only contain letters, digits, _ . - and :")
            kc = sorted(set(names))
        out["key_conversions"] = kc
    if "goal_pages" in ov:
        gp = []
        for i, g in enumerate(ov["goal_pages"] or []):
            label = str(g.get("label") or "").strip()[:80]
            pat = _pattern(g.get("pattern"), f"Page goal {i + 1}")
            gid = re.sub(r"[^a-z0-9]+", "_", str(g.get("id") or label or pat).lower()).strip("_")[:60]
            gp.append({"id": gid, "pattern": pat, "label": label or str(g.get("pattern"))})
        if len(gp) > MAX_RULES:
            raise SettingsError(f"At most {MAX_RULES} page goals.")
        out["goal_pages"] = gp
    if "custom_pages" in ov:
        rules = [_clean_custom_page(r, i) for i, r in enumerate(ov["custom_pages"] or [])]
        if len(rules) > MAX_RULES:
            raise SettingsError(f"At most {MAX_RULES} custom rules.")
        out["custom_pages"] = rules
    if "feeling" in ov:
        f = ov["feeling"] or {}
        try:
            fe = {k: float(f[k]) for k in ("struggle_at", "band", "floor", "ceiling") if f.get(k) is not None}
        except (TypeError, ValueError):
            raise SettingsError("The “How it feels” settings must be numbers.")
        if fe.get("band", 2) <= 1 or fe.get("band", 2) > 4:
            raise SettingsError("“Clearly different” must be between 1% and 300%.")
        for key, lo, hi, msg in (
            ("struggle_at", 0.1, 10.0, "The struggle threshold must be between 0.1 and 10."),
            ("floor", 0.0, 0.5, "The minimum share must be between 0% and 50%."),
            ("ceiling", 0.05, 1.0, "The ceiling share must be between 5% and 100%."),
        ):
            if not lo <= fe.get(key, lo) <= hi:
                raise SettingsError(msg)
        out["feeling"] = fe
    if "tasks" in ov:
        out["tasks"] = None if ov["tasks"] is None else [_task(t, i) for i, t in enumerate(ov["tasks"] or [])]
        if out["tasks"] and len(out["tasks"]) > 50:
            raise SettingsError("At most 50 tasks.")
        ids = [t["id"] for t in out["tasks"] or []]
        if len(ids) != len(set(ids)):
            raise SettingsError("Two tasks have the same id.")
    if "jobs" in ov:
        out["jobs"] = None if ov["jobs"] is None else jtbd.clean_jobs(ov["jobs"] or [], SettingsError)
    if "situations" in ov:
        out["situations"] = None if ov["situations"] is None else jtbd.clean_situations(ov["situations"] or {}, SettingsError)
    return out


def _task(t: dict, i: int) -> dict:
    label = str(t.get("label") or "").strip()[:80]
    if not label:
        raise SettingsError(f"Task {i + 1}: give the task a name, such as “Order through procurement”.")
    tid = str(t.get("id") or "").strip() or re.sub(r"[^a-z0-9]+", "_", label.lower()).strip("_")
    if not re.fullmatch(r"[a-z0-9_]{1,60}", tid):
        raise SettingsError(f"“{label}”: the id may only contain small letters, digits and _.")
    pats = lambda key, what: [_pattern(p, f"“{label}”, {what}") for p in (t.get(key) or []) if str(p or "").strip()]  # noqa: E731
    start = pats("start", "start page")
    if not start:
        raise SettingsError(f"“{label}”: add at least one start page.")
    goals = [str(g).strip()[:80] for g in t.get("success_goals") or [] if str(g or "").strip()]
    events = [str(e).strip() for e in t.get("success_events") or [] if str(e or "").strip()]
    if any(not re.fullmatch(r"[\w.\-:]{1,80}", e) for e in events):
        raise SettingsError(f"“{label}”: event names may only contain letters, digits, _ . - and :")
    pages = pats("success_pages", "success page")
    if not (goals or events or pages):
        raise SettingsError(f"“{label}”: choose the goal that finishes the job.")
    steps = []
    for j, st in enumerate(t.get("steps") or []):
        if not str(st.get("pattern") or "").strip():
            continue
        steps.append({"label": str(st.get("label") or "").strip()[:60] or f"Step {j + 1}",
                      "pattern": _pattern(st.get("pattern"), f"“{label}”, step {j + 1}")})
    if len(steps) > 8:
        raise SettingsError(f"“{label}”: at most 8 steps.")
    out = {"id": tid, "label": label, "start": start, "success_goals": goals, "success_events": events,
           "success_pages": pages, "steps": steps}
    if t.get("way_of"):
        out["way_of"] = str(t["way_of"])[:60]
    if (imp := jtbd.parse_importance(t.get("importance"), label, SettingsError)) is not None:
        out["importance"] = imp
    job = t.get("job") or {}
    if any(job.get(k) for k in ("motivation", "outcome", "situation", "dimension")):
        dim = str(job.get("dimension") or "functional").strip().lower()
        if dim not in jtbd.DIMENSIONS:
            raise SettingsError(f"“{label}”: job dimension must be functional, emotional or social.")
        out["job"] = {"motivation": str(job.get("motivation") or label).strip()[:160],
                      "outcome": str(job.get("outcome") or "get it done").strip()[:160], "dimension": dim}
        if str(job.get("situation") or "").strip():
            out["job"]["situation"] = str(job["situation"]).strip().removeprefix("When ").removeprefix("when ")[:160]
    return out


def build(base: dict, ov: dict | None) -> Taxonomy:
    try:
        return Taxonomy(merge(base, ov))
    except (ValueError, re.error) as e:   # e.g. a topic the privacy check rejects
        raise SettingsError(str(e))


# ------------------------------------------------------------------ what the settings pages show

def rule_dict(r, i: int) -> dict:
    return {"index": i, "pattern": r.pattern.pattern, "topic": r.topic, "stage": r.stage, "source": r.source,
            "roles": dict(r.roles), "needs": list(r.needs)}


def goals_view(sessions: list[Session], tax: Taxonomy, base: dict, ov: dict, k: int) -> dict:
    """The goals with their visitors, and the conversion events seen in the data. Key conversions are counted as
    in the key conversion rate (an event counts for one of them), the other goals by all their pages and events."""
    from .analysis.task_detail import pattern_words
    vis: dict[str, set] = defaultdict(set)
    reached: dict[str, set] = defaultdict(set)
    other = {g.label for g in tax.goals if not g.key}
    for s in sessions:
        for e in s.events:
            if e.type == "conversion":
                vis[e.props.get("goal") or "conversion"].add(s.visitor_id)
            if g := tax.goal(e):
                reached[g].add(s.visitor_id)
            for g in tax.goals_reached(e) & other if other else ():
                reached[g].add(s.visitor_id)
    selected = tax.key_conversions
    names = sorted(set(vis) | set(selected or ()), key=lambda n: (-len(vis.get(n, ())), n))
    count = lambda v: len(v) if len(v) >= k or not v else None   # noqa: E731  (1 to k-1: not shown)
    goals = [{"id": g.id, "label": g.label, "key": g.key, "pages": [rx.pattern for rx in g.pages], "events": list(g.events)}
             for g in tax.goals]
    if selected is None:      # every conversion counts: list the ones seen, so saving keeps them
        named = tax.conversion_names
        goals += [{"id": goalcfg.slug(n), "label": n, "key": True, "pages": [], "events": [goalcfg.CONV + n]} for n in sorted(vis) if n not in named]
    used = lambda g: [t.label for t in tax.tasks if g["label"] in t.success_goals or set(g["events"]) & set(t.success_events)]   # noqa: E731
    return {
        "goals": [{**g, "page_words": [pattern_words(p, tax) for p in g["pages"]], "visitors": count(reached.get(g["label"], ())), "used_by": used(g)} for g in goals],
        "events": [{"name": n, "visitors": len(vis[n]) if len(vis.get(n, ())) >= k else None, "seen": n in vis,
                    "selected": selected is None or n in selected} for n in names],
        "goal_pages": [{"id": g["id"], "pattern": p, "label": g["label"], "visitors": count(reached.get(g["label"], ()))}
                       for g in goals if g["key"] for p in g["pages"]],
        "customised": any(key in ov for key in ("goals", *goalcfg.LEGACY)),
        "k": k,
    }


def pages_view(sessions: list[Session], tax: Taxonomy, ov: dict, k: int, limit: int = 25) -> dict:
    """The page rules, and the most visited pages no rule covers."""
    unmapped: dict[str, set] = defaultdict(set)
    views = Counter()
    for s in sessions:
        for e in s.events:
            if e.type != "pageview" or not e.url:
                continue
            path = tax.normalize(e.url)
            hit = tax.page(e.url) is not None
            views["mapped" if hit else "unmapped"] += 1
            if not hit:
                unmapped[path].add(s.visitor_id)
    top = sorted(((p, len(v)) for p, v in unmapped.items() if len(v) >= k), key=lambda x: -x[1])[:limit]
    total = views["mapped"] + views["unmapped"]
    from .analysis.aggregate import feeling_settings
    return {
        "stages": STAGES,
        "rules": [rule_dict(r, i) for i, r in enumerate(tax.pages)],
        "topics": sorted({r.topic for r in tax.pages}),
        "mapped_share": round(views["mapped"] / total, 3) if total else None,
        "unmapped": [{"path": p, "visitors": n} for p, n in top],
        "feeling": feeling_settings(tax),
        "feeling_customised": bool(ov.get("feeling")),
        "k": k,
    }


def tasks_view(tax: Taxonomy, base: dict, ov: dict, stats: list[dict], k: int) -> dict:
    """The task definitions, what each one measured in the current analysis, and the goals a task
    can use as its success."""
    from .analysis.task_detail import describe
    seen = {t["id"]: t for t in stats}
    base_ids = {t["id"] for t in base.get("tasks", []) or []}
    return {
        "tasks": [{**describe(t, tax), "id": t.id, "label": t.label, "in_file": t.id in base_ids,
                   "job": t.job, "importance": t.importance, "visitors": (seen.get(t.id) or {}).get("visitors"),
                   "success_rate": (seen.get(t.id) or {}).get("success_rate")} for t in tax.tasks],
        "goals": [g.label for g in tax.goals],
        "customised": ov.get("tasks") is not None,
        "k": k,
    }


def test_url(tax: Taxonomy, url: str) -> dict:
    url = url.strip()
    if "://" in url:      # a full address pasted from the browser: keep the path
        url = urlsplit(url).path or "/"
    elif url and not url.startswith("/"):
        url = "/" + url
    path = tax.normalize(url)
    i, rule = next(((i, r) for i, r in enumerate(tax.pages) if r.pattern.search(path)), (None, None))
    goal = next((label for rx, label in tax.goal_pages if rx.search(path)), None)
    return {"path": path, "rule": rule_dict(rule, i) if rule else None, "goal": goal}
