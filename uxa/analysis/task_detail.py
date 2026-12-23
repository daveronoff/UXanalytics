"""One task in depth: how it is measured, its steps as a funnel, where people struggle and drop
off, and which personas do it. Everything is counted in visitors and cells under k are hidden."""
from __future__ import annotations

import re

from collections import Counter, defaultdict
from statistics import mean
from typing import Iterable, Optional

from ..taxonomy import TaskDef, Taxonomy
from .aggregate import FRICTION_LABELS
from .profiles import Profile, TaskAttempt, med

MAX_PAGES = 12
MAX_PATHS = 5


def pattern_words(rx: str, tax: Optional[Taxonomy] = None) -> str:
    """A page pattern in words, with what a look-ahead leaves out: "^/checkout/(?!confirmation)" -> '..., except “confirmation”'."""
    words = _pattern_words(rx, tax)
    out = [re.sub(r"[^a-z0-9]+", " ", b.lower()).strip() for m in re.findall(r"\(\?!([\w/|-]+)\)", rx) for b in m.split("|")]
    return words + (", except " + " and ".join(f"“{b}”" for b in out if b) if tax and any(out) else "")


def _pattern_words(rx: str, tax: Optional[Taxonomy]) -> str:
    """A page pattern in words, for people who don't read regular expressions:
    "^/support/ordering/(eprocurement|...)" -> 'a page under “Ordering” (ordering and webshop help)'."""
    if not tax:
        return f"a page matching {rx}"
    simple = re.sub(r"\(\?[!=<][^)]*\)", "", rx)                 # look-aheads say what is excluded
    simple = re.sub(r"\([^()]*\)\?", "", simple)                   # optional parts
    simple = re.sub(r"\(([^()|]*)\|[^()]*\)", r"\1", simple)       # first of several alternatives
    lit = re.match(r"\^?((?:[^()\[\]|?*+.$\\{}]|\\.)*)", simple).group(1).replace("\\", "")
    if not lit.startswith("/"):
        bits = [re.sub(r"[^a-z0-9]+", " ", b.lower()).strip() for b in re.split(r"\|", re.sub(r"\[[^\]]*\][*+]?", "", rx))]
        bits = [b for b in dict.fromkeys(bits) if b][:3]
        return ("a page with " + " or ".join(f"“{b}”" for b in bits) + " in its address") if bits else f"a page matching {rx}"
    whole = "|" not in rx and simple.rstrip("$") in ("^" + lit, lit)    # one address, nothing after it
    exact = whole and rx.endswith("$") and not lit.endswith("/")
    prefix = whole and not rx.endswith("$") and not lit.endswith("/")      # "^/shop/cart" also covers /shop/cart/edit
    base = lit.rstrip("/")
    if not base:
        return "any page"
    r = tax.page(base) or tax.page(lit)
    topic = f" ({r.topic})" if r else ""
    name = tax.page_name(base)
    if exact:
        return f"the page “{name}”{topic}"
    if prefix:
        return f"the page “{name}”{topic} or one under it"
    return f"a page under “{name}”{topic}"


def describe(t: TaskDef, tax: Optional[Taxonomy] = None) -> dict:
    """The job's rules, in words and as the raw patterns."""
    success = [f"the goal “{g}”" for g in t.success_goals]
    success += [f"the event “{e.split(':', 1)[-1]}”" if e.startswith("conversion:") else f"a “{e}” event" for e in t.success_events]
    success += [pattern_words(p.pattern, tax) for p in t.success_pages]
    return {
        "start": [p.pattern for p in t.start],
        "success_goals": list(t.success_goals),
        "unknown_goals": [g for g in t.success_goals if tax and g not in {x.label for x in tax.goals}],
        "success_events": list(t.success_events),
        "success_pages": [p.pattern for p in t.success_pages],
        "steps": [{"label": st.label, "pattern": st.pattern.pattern, "words": pattern_words(st.pattern.pattern, tax)} for st in t.steps],
        "start_words": [pattern_words(p.pattern, tax) for p in t.start],
        "source": t.source,
        "text": {
            "start": "A visit starts the job on " + " or ".join(dict.fromkeys(pattern_words(p.pattern, tax) for p in t.start)) + ".",
            "success": ("It succeeds when the same visit reaches " + " or ".join(success) + "."
                        if success else "No success rule is set, so the job can never succeed."),
            "count": "Each visit counts at most once. Job success = visitors with a successful visit ÷ visitors who started.",
        },
    }


def _visitors(atts: Iterable[TaskAttempt]) -> set[str]:
    return {a.visitor_id for a in atts}


def task_detail(t: TaskDef, scope: list[Profile], personas: list[dict], members: dict[str, set],
                tax: Taxonomy, k: int, mouseflow_site: Optional[str] = None) -> dict:
    atts = [a for p in scope for a in p.tasks if a.task_id == t.id]
    vis = _visitors(atts)
    n = len(vis)
    out = {"id": t.id, "label": t.label, "definition": describe(t, tax), "k": k,
           "visitors": n if n >= k else None, "enough": n >= k,
           "mouseflow": f"https://app.mouseflow.com/websites/{mouseflow_site}/recordings" if mouseflow_site else None}
    if n < k:
        return {**out, "funnel": [], "pages": [], "paths": [], "personas": [], "exits": []}
    succ = _visitors(a for a in atts if a.success)
    out.update({
        "attempts": len(atts),
        "success_visitors": len(succ) if len(succ) >= k or not succ else None,
        "success_rate": round(len(succ) / n, 3),
        "median_steps": med([a.steps for a in atts]),
        "median_seconds": med([a.seconds for a in atts]),
        "friction_per_attempt": round(mean(a.friction for a in atts), 2),
    })
    other = len({a.visitor_id for a in atts if a.other_goal} - succ)     # started here, finished on another goal
    out["other_goal_visitors"] = other if other >= k or other == 0 else None

    # ---- funnel: started → each step in order → succeeded (furthest point per visitor)
    best: dict[str, int] = defaultdict(int)
    last = len(t.steps) + 1
    for a in atts:
        best[a.visitor_id] = max(best[a.visitor_id], last if a.success else a.step)
    names = ["Started"] + [st.label for st in t.steps] + ["Succeeded"]
    patterns = [None] + [st.pattern for st in t.steps] + [None]
    funnel = []
    for i, name in enumerate(names):
        reached = sum(1 for v in best.values() if v >= i)
        stopped = sum(1 for v in best.values() if v == i) if i < last else 0
        # friction on this step's pages, from visitors who got that far
        sig: Counter = Counter()
        hit: set[str] = set()
        for a in atts:
            for pth, s in a.friction_at:
                on_step = (any(p.search(pth) for p in t.start) and not any(st.pattern.search(pth) for st in t.steps)
                           if i == 0 else bool(patterns[i] and patterns[i].search(pth)))
                if on_step:
                    sig[s] += 1
                    hit.add(a.visitor_id)
        funnel.append({
            "step": name, "pattern": patterns[i].pattern if patterns[i] else None,
            "visitors": reached if reached >= k or reached == 0 else None,
            "share": round(reached / n, 3),
            "dropped": stopped if stopped >= k or stopped == 0 else None,
            "drop_share": round(stopped / max(1, reached), 3) if i < last else None,
            "struggled": round(len(hit) / max(1, reached), 3) if len(hit) >= k else None,
            "signals": [{"signal": s, "label": FRICTION_LABELS.get(s, s), "count": c}
                        for s, c in sig.most_common(3)] if len(hit) >= k else [],
        })
    out["funnel"] = funnel

    # ---- the pages inside attempts: how many visitors, how they do, where friction is
    page_vis: dict[str, set] = defaultdict(set)
    page_succ: dict[str, set] = defaultdict(set)
    page_fric: dict[str, Counter] = defaultdict(Counter)
    page_fric_vis: dict[str, set] = defaultdict(set)
    for a in atts:
        for pth in set(a.path):
            page_vis[pth].add(a.visitor_id)
            if a.success:
                page_succ[pth].add(a.visitor_id)
        for pth, s in a.friction_at:
            page_fric[pth][s] += 1
            page_fric_vis[pth].add(a.visitor_id)
    pages = []
    for pth, v in sorted(page_vis.items(), key=lambda kv: -len(kv[1])):
        if len(v) < k:
            continue
        rule = tax.page(pth)
        fv = page_fric_vis.get(pth, set())
        pages.append({
            "path": pth, "name": tax.page_name(pth), "topic": rule.topic if rule else None,
            "step": next((st.label for st in t.steps if st.pattern.search(pth)), "Start" if any(p.search(pth) for p in t.start) else None),
            "visitors": len(v), "share": round(len(v) / n, 3),
            "success_rate": round(len(page_succ.get(pth, set())) / len(v), 3),
            "struggled": round(len(fv) / len(v), 3) if len(fv) >= k else (0 if not fv else None),
            "signals": [{"signal": s, "label": FRICTION_LABELS.get(s, s), "count": c}
                        for s, c in page_fric[pth].most_common(3)] if len(fv) >= k else [],
        })
        if len(pages) >= MAX_PAGES:
            break
    out["pages"] = pages

    # ---- the most common routes (as page topics, so similar pages group together)
    def label(pth: str) -> str:
        r = tax.page(pth)
        return r.topic if r else pth
    routes: dict[tuple, set] = defaultdict(set)
    route_succ: dict[tuple, set] = defaultdict(set)
    for a in atts:
        seq: list[str] = []
        for pth in a.path:
            x = label(pth)
            if not seq or seq[-1] != x:
                seq.append(x)
        key = tuple(seq[:6]) + (("…",) if len(seq) > 6 else ())
        routes[key].add(a.visitor_id)
        if a.success:
            route_succ[key].add(a.visitor_id)
    out["paths"] = [{"pages": list(r), "visitors": len(v), "share": round(len(v) / n, 3),
                     "success_rate": round(len(route_succ.get(r, set())) / len(v), 3)}
                    for r, v in sorted(routes.items(), key=lambda kv: -len(kv[1])) if len(v) >= k][:MAX_PATHS]

    # ---- where unsuccessful attempts ended
    exits: dict[str, set] = defaultdict(set)
    for a in atts:
        if not a.success and a.exit_url:
            exits[tax.normalize(a.exit_url)].add(a.visitor_id)
    out["exits"] = [{"path": p, "name": tax.page_name(p), "visitors": len(v)} for p, v in sorted(exits.items(), key=lambda kv: -len(kv[1]))
                    if len(v) >= k][:5]

    # ---- who does it: personas (from all visitors, not only the current scope)
    rows = []
    covered: set[str] = set()
    for p in personas:
        mv = members.get(p["id"], set())
        pv = {a.visitor_id for a in atts if a.visitor_id in mv}
        covered |= pv
        if len(pv) < k:
            continue
        ps = {a.visitor_id for a in atts if a.success and a.visitor_id in mv}
        rows.append({"id": p["id"], "alias": p["alias"], "title": p["title"], "group": p.get("group"),
                     "visitors": len(pv), "share_of_task": round(len(pv) / n, 3),
                     "share_of_persona": round(len(pv) / max(1, len(mv)), 3),
                     "success_rate": round(len(ps) / len(pv), 3),
                     "fits_role": any(x.get("id") == t.id and (x.get("fits_role") or x.get("core")) for x in p.get("tasks", []))})
    rows.sort(key=lambda r: -r["visitors"])
    rest = n - len(covered)
    out["personas"] = rows
    out["no_persona"] = rest if rest >= k else None
    return out
