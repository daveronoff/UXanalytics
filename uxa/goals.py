"""Goals: the named finish lines of the jobs. A goal is reached by a page, an event or both; goals marked as key
conversions make up the key conversion rate.

    goals:
      - {label: Online order placed, key: true, pages: ["^/checkout/confirmation"], events: ["conversion:purchase"]}
      - {label: Document downloaded, key: false, events: [download]}

An event is written like a job's success events: `conversion:<analytics event>`, `download`, `copy:sku`.
Site files and saved settings in the older format (`key_conversions` and `goal_pages`) are read into the same list.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any, Callable

CONV = "conversion:"
MAX_GOALS = 60
LEGACY = ("key_conversions", "goal_pages")
# Events that aren't analytics conversions; any other bare name is one ("book_demo" -> "conversion:book_demo").
INTERACTIONS = {"scroll", "click", "download", "copy", "filter", "product_finder", "teaser_cta", "error", "search", "form_start",
                "form_submit", "video_play", "engagement", "rage_click", "dead_click", "form_abandon", "conversion"}


@dataclass
class Goal:
    id: str
    label: str
    key: bool = True
    pages: list[re.Pattern] = field(default_factory=list)
    events: list[str] = field(default_factory=list)


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", str(text).lower()).strip("_")[:60] or "goal"


def event_matches(e, spec: str) -> bool:
    """Does an event fit `type`, `type:kind` or `conversion:<goal>`?"""
    if ":" in spec:
        t, sub = spec.split(":", 1)
        if e.type != t:
            return False
        if e.props.get("goal") == sub:
            return True
        sub_l = sub.lower()
        return any(str(e.props.get(k) or "").lower() == sub_l for k in ("kind", "action"))
    return e.type == spec


def conversions(goals: list[dict], key_only: bool = False) -> set[str]:
    """Names of the analytics conversions the goals are reached by."""
    return {ev[len(CONV):] for g in goals if g.get("key", True) or not key_only
            for ev in g.get("events") or () if ev.startswith(CONV)}


def _with_ids(goals: list[dict]) -> list[dict]:
    seen: set[str] = set()
    out = []
    for g in goals:
        base = gid = str(g.get("id") or slug(g["label"]))
        n = 2
        while gid in seen:
            gid, n = f"{base}_{n}", n + 1
        seen.add(gid)
        out.append({"id": gid, "label": g["label"], "key": bool(g.get("key", True)),
                    "pages": list(g.get("pages") or ()), "events": list(g.get("events") or ())})
    return out


def from_legacy(key_conversions, goal_pages, base: list[dict] = ()) -> list[dict]:
    """The goals for a list of event names and page goals. What counts stays exactly the same: every page and
    event given is a key conversion, nothing else is. `base` (the site file's goals) says which page and event
    are the same outcome, names the events, and adds the goals that aren't key conversions."""
    base = [g for g in base or ()]
    key_base = [g for g in base if g["key"]]
    left = list(dict.fromkeys(str(n) for n in key_conversions or ()))
    out: list[dict] = []
    by_label: dict[str, dict] = {}

    def take(owner: dict | None) -> list[str]:
        mine = [ev for ev in (owner or {}).get("events", ()) if ev.startswith(CONV) and ev[len(CONV):] in left]
        for ev in mine:
            left.remove(ev[len(CONV):])
        return mine

    def add(label: str, owner: dict | None, pages: list[str], events: list[str], gid: str | None = None) -> None:
        if label in by_label:
            by_label[label]["pages"] += pages
            by_label[label]["events"] += events
            return
        by_label[label] = {"id": gid or (owner or {}).get("id") or slug(label), "label": label, "key": True,
                           "pages": pages, "events": events}
        out.append(by_label[label])

    for gp in goal_pages or ():
        owner = next((g for g in key_base if gp["pattern"] in g["pages"]), None)
        add(str(gp.get("label") or gp["pattern"]), owner, [gp["pattern"]], take(owner), (owner or {}).get("id") or gp.get("id"))
    for owner in key_base:
        if events := take(owner):
            taken = owner["label"] in by_label
            add(events[0][len(CONV):] if taken else owner["label"], None if taken else owner, [], events)
    for name in sorted(left):
        add(name, None, [], [CONV + name])
    out += [{**g} for g in base if not g["key"] and g["label"] not in by_label]
    return _with_ids(out)


def file_goals(data: dict) -> list[dict]:
    """The goals a site file defines, in either format."""
    if data.get("goals") is not None:
        return _with_ids([{**g, "label": str(g.get("label") or g.get("id") or "Goal")} for g in data["goals"] or ()])
    return from_legacy(data.get("key_conversions"), data.get("goal_pages"))


def merge_goals(data: dict, ov: dict) -> None:
    """Lay the goals saved in the app over the site file's (changes `data` in place). Without `goals` or
    `key_conversions` in the file every conversion event counts, as before."""
    base = file_goals(data)
    counts_all = data.get("count_all_conversions", data.get("goals") is None and not data.get("key_conversions"))
    if ov.get("goals") is not None:
        data["goals"], counts_all = _with_ids(ov["goals"]), False
    elif any(ov.get(k) is not None for k in LEGACY):
        kc, gp = ov.get("key_conversions"), ov.get("goal_pages")
        if kc is None:
            kc = sorted(conversions(base, key_only=True))
        else:
            counts_all = not kc
        if gp is None:
            gp = [{"pattern": p, "label": g["label"]} for g in base if g["key"] for p in g["pages"]]
        data["goals"] = from_legacy(kc, gp, base)
    else:
        data["goals"] = base
    data["count_all_conversions"] = counts_all
    for k in LEGACY:
        data.pop(k, None)


def retire(ov: dict, changed: set[str]) -> None:
    """Saved settings hold the goals in one format: the one saved last (changes `ov` in place)."""
    if "goals" in changed:
        for k in LEGACY:
            ov.pop(k, None)
    elif changed & set(LEGACY):
        ov.pop("goals", None)


def adopt(task: dict, goals: list[dict]) -> dict:
    """Write a job's success as goals where that means exactly the same: a goal is used once all its pages and
    events are already among the job's own. Whatever no goal covers stays as it is."""
    labels = {g["label"]: g for g in goals}
    wanted = [str(x) for x in task.get("success_goals") or ()]
    pages, events = list(task.get("success_pages") or ()), list(task.get("success_events") or ())
    loose = [x for x in wanted if x not in labels]             # a conversion event named directly
    have_p, have_e = set(pages), set(events) | {CONV + x for x in loose}
    for x in wanted:
        if x in labels:
            have_p |= set(labels[x]["pages"])
            have_e |= set(labels[x]["events"])
    used = [g for g in goals if g["label"] in wanted or ((g["pages"] or g["events"]) and set(g["pages"]) <= have_p and set(g["events"]) <= have_e)]
    if not used:
        return task
    cov_p, cov_e = {p for g in used for p in g["pages"]}, {ev for g in used for ev in g["events"]}
    return {**task, "success_goals": [g["label"] for g in used] + [x for x in loose if CONV + x not in cov_e],
            "success_pages": [p for p in pages if p not in cov_p], "success_events": [ev for ev in events if ev not in cov_e]}


def clean_goals(raw: Any, pattern: Callable[[Any, str], str], err: type[Exception]) -> list[dict]:
    """Validate the goals sent by the app; raises `err` with a readable message."""
    out: list[dict] = []
    for i, g in enumerate(raw or ()):
        if not isinstance(g, dict):
            raise err(f"Goal {i + 1}: write it with a name and how it is reached.")
        label = str(g.get("label") or "").strip()[:80]
        if not label:
            raise err(f"Goal {i + 1}: give the goal a name, such as “Order placed”.")
        if any(label.lower() == o["label"].lower() for o in out):
            raise err(f"Two goals are called “{label}”. Give each goal its own name.")
        pages = list(dict.fromkeys(pattern(p, f"“{label}”") for p in g.get("pages") or () if str(p or "").strip()))
        events = []
        for ev in (str(x).strip() for x in g.get("events") or () if str(x or "").strip()):
            if not re.fullmatch(r"[\w.\-:]{1,80}", ev):
                raise err(f"“{label}”: event names may only contain letters, digits, _ . - and :")
            if ev.split(":")[0] == "pageview":
                raise err(f"“{label}”: add a page instead of the event “{ev}”.")
            events.append(ev if ":" in ev or ev in INTERACTIONS else CONV + ev)
        if not (pages or events):
            raise err(f"“{label}”: add at least one page or event that reaches the goal.")
        out.append({"id": slug(g["id"]) if g.get("id") else slug(label), "label": label, "key": bool(g.get("key", False)),
                    "pages": pages, "events": list(dict.fromkeys(events))})
    if len(out) > MAX_GOALS:
        raise err(f"At most {MAX_GOALS} goals.")
    return _with_ids(out)


def keep_success(task: dict, goals: list[dict], known: list[dict]) -> dict:
    """A job whose goal is gone keeps counting that goal's pages and events, so removing a goal never
    silently changes how a job is measured. `known`: the goals as they were, or as the site file has them."""
    have, was = {g["label"] for g in goals}, {g["label"]: g for g in known}
    gone = [was[x] for x in task.get("success_goals") or () if x not in have and x in was]
    if not gone:
        return task
    names = {g["label"] for g in gone}
    more = lambda key, part: list(dict.fromkeys([*(task.get(key) or ()), *(x for g in gone for x in g[part])]))   # noqa: E731
    return {**task, "success_goals": [x for x in task["success_goals"] if x not in names],
            "success_pages": more("success_pages", "pages"), "success_events": more("success_events", "events")}


def follow_goals(before: list[dict], after: list[dict], tasks: list[dict]) -> list[dict] | None:
    """The tasks after a change of the goals: a renamed goal (same id, or same page) is used under its new name,
    a removed one leaves its pages and events behind. None if no task is affected."""
    kept = {g["label"] for g in after}
    by_id = {g["id"]: g["label"] for g in after}
    by_page = {p: g["label"] for g in after for p in g["pages"]}
    renames = {}
    for g in before:
        new = None if g["label"] in kept else by_id.get(g["id"]) or next((by_page[p] for p in g["pages"] if p in by_page), None)
        if new:
            renames[g["label"]] = new
    out = []
    for t in tasks:
        names = list(dict.fromkeys(renames.get(x, x) for x in t.get("success_goals") or ()))
        out.append(keep_success({**t, "success_goals": names} if names != list(t.get("success_goals") or ()) else t, after, before))
    return out if any(a is not b for a, b in zip(out, tasks)) else None
