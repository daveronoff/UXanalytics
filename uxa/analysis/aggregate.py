"""Cohort-level aggregations. Every function takes a list of profiles and returns
k-anonymous, JSON-serialisable results. Used both site-wide and per persona."""
from __future__ import annotations

import math
import re
from collections import Counter, defaultdict
from statistics import mean

from ..privacy.policy import SuppressionLog, distribution, k_anonymize
from ..taxonomy import STAGES, Taxonomy
from .profiles import FRICTION_TYPES, Profile, med

FRICTION_LABELS = {
    "rage_click": "Rage clicks (repeated clicking out of frustration)",
    "dead_click": "Dead clicks (clicking things that aren't interactive)",
    "u_turn": "U-turns (straight back to the previous page)",
    "form_abandon": "Form abandonment",
    "form_error": "Form validation errors",
    "error": "Errors (4xx/5xx/JS)",
    "zero_results": "Searches with no results",
    "form_retry": "Forms started twice (input likely rejected)",
    "search_refine": "Searches reworded within a minute",
    "search_exit": "Visits ending right after a search",
    "filter_struggle": "Repeated filter changes without finding a match",
    "filter_exit": "Visits ending right after filtering",
    "not_found": "Pages not found (404)",
    "quick_exit": "One-page visits under 10 seconds",
    "task_fail": "Task given up",
}
FRICTION_WEIGHT = {"rage_click": 1.0, "dead_click": 0.6, "u_turn": 0.5, "form_abandon": 1.0,
                   "form_error": 0.7, "error": 1.0, "zero_results": 0.8, "task_fail": 0.7,
                   "form_retry": 0.7, "search_refine": 0.6, "search_exit": 0.8,
                   "filter_struggle": 0.6, "filter_exit": 0.7, "not_found": 1.0, "quick_exit": 0.3}
# Which source observes each signal directly. Everything else is derived from GA4 behaviour.
NEEDS_SOURCE = {"rage_click": "mouseflow", "dead_click": "mouseflow", "error": "mouseflow", "form_error": "mouseflow"}


def pain_key(e, tax: Taxonomy):
    """(signal, where) for a frustration event, or None."""
    if e.type in FRICTION_TYPES:
        if e.type in ("search_refine", "search_exit"):
            return (e.type, f"search: “{e.props.get('query', '')}”")
        return (e.type, _page_key(e.url, tax))
    if e.type == "search" and e.props.get("results") == 0:
        return ("zero_results", f"search: “{e.props.get('query', '')}”")
    return None

# Survey-only attributes (gender, age, seniority, goals, NPS) are shown only when at least this
# share of a cohort answered; below that they are hidden instead of over-read.
DECLARED_MIN_COVERAGE = 0.3

STOPWORDS = set("""a an the and or of to in on for with how what is are can i my we our do does
vs versus from by at be it this that your you me de der die das und mit für wie""".split())


def task_success_rate(attempts) -> float | None:
    """The one definition of task success used everywhere: of the (visitor, task) pairs where a
    visitor started a task, the share where that visitor succeeded at least once. Counting a
    visitor once per task keeps a person who retries five times from weighing five times."""
    started = {(a.visitor_id, a.task_id) for a in attempts}
    if not started:
        return None
    done = {(a.visitor_id, a.task_id) for a in attempts if a.success}
    return round(len(done) / len(started), 4)


def visitors(profiles: list[Profile]) -> int:
    return len(profiles)


# ------------------------------------------------------------------ tasks & JTBD

DEFAULT_IMPORTANCE = 5.0   # a task nobody has rated yet sits in the middle of the scale

def task_stats(profiles: list[Profile], tax: Taxonomy, k: int, log: SuppressionLog | None = None,
               role: str | None = None) -> list[dict]:
    """Per task: who attempts it and how well it goes. With a role (a persona's), job statements
    use that role's situation sentences."""
    n_total = len(profiles) or 1
    per_task: dict[str, list] = defaultdict(list)
    for p in profiles:
        for a in p.tasks:
            per_task[a.task_id].append(a)

    out = []
    for t in tax.tasks:
        atts = per_task.get(t.id, [])
        vis = {a.visitor_id for a in atts}
        if len(vis) < k:
            if vis and log:
                log.add("task", len(vis))
            continue
        succ_vis = {a.visitor_id for a in atts if a.success}
        success_rate = len(succ_vis) / len(vis)
        # Opportunity after Ulwick, on a 0-10 scale: importance + max(importance - satisfaction, 0).
        # Importance is how much the job matters to the people who do it (the team's rating in
        # Setup > Tasks, an assumption until a survey asks); satisfaction is the observed success.
        # How many people try a job is deliberately not part of it: a rare job can matter a lot to the
        # few who have it. Reach shows as the bubble size and as the number of visitors who fail.
        imp10 = t.importance if t.importance is not None else DEFAULT_IMPORTANCE
        sat10 = 10 * success_rate
        failed = [a for a in atts if not a.success]
        exit_pages = k_anonymize(dict(Counter(a.exit_url for a in failed if a.exit_url)), k, "task_exit", log)
        win_topics = Counter(tp for a in atts if a.success for tp in a.topics_before)
        lose_topics = Counter(tp for a in atts if not a.success for tp in a.topics_before)
        n_s, n_f = max(1, len([a for a in atts if a.success])), max(1, len(failed))
        drivers = sorted(((tp, win_topics[tp] / n_s - lose_topics[tp] / n_f) for tp in win_topics),
                         key=lambda x: -x[1])
        situation_channel = Counter(a.channel for a in atts).most_common(1)[0][0]
        out.append({
            "id": t.id, "label": t.label,
            "visitors": len(vis), "share": round(len(vis) / n_total, 3), "attempts": len(atts),
            "importance": round(imp10, 1), "importance_source": "team" if t.importance is not None else "default",
            "satisfaction": round(sat10, 1),
            "failing_visitors": len(vis) - len(succ_vis),
            "other_goal_visitors": len({a.visitor_id for a in atts if a.other_goal} - succ_vis),
            "opportunity": round(imp10 + max(imp10 - sat10, 0), 1),
            "success_rate": round(success_rate, 3),
            "median_steps": med([a.steps for a in atts]),
            "median_seconds": med([a.seconds for a in atts]),
            "friction_per_attempt": round(mean(a.friction for a in atts), 2),
            "top_exit_pages": [{"url": u, "visitors": n, "name": _exit_name(u, tax)} for u, n in list(exit_pages.items())[:5]],
            "success_drivers": [{"topic": tp, "lift": round(l, 2)} for tp, l in drivers[:4] if l > 0.05],
            "job": jtbd_statement(t.job, t.job.get("situation") or tax.situation(situation_channel, role)),
            "job_dimension": t.job.get("dimension", "functional"),
        })
    return sorted(out, key=lambda x: -x["opportunity"])


def jtbd_statement(job: dict[str, str], situation: str) -> dict[str, str]:
    situation = situation or "I have a need"
    return {
        "situation": situation,
        "motivation": job.get("motivation", ""),
        "outcome": job.get("outcome", ""),
        "text": f"When {situation}, I want to {job.get('motivation', '…')}, so I can {job.get('outcome', '…')}.",
    }


# ------------------------------------------------------------------ pains

def pain_id(sig: str, where: str) -> str:
    """A short, stable id for a (signal, where) pair, so a status set in the app sticks to it."""
    import hashlib
    return sig + "-" + hashlib.sha1(where.encode()).hexdigest()[:10]


def pain_stats(profiles: list[Profile], tax: Taxonomy, k: int, log: SuppressionLog | None = None,
               limit: int = 15, overlay_profiles: list[Profile] | None = None) -> list[dict]:
    """Rank (signal, page) pairs by share of affected visitors x signal weight.

    Each pain also gets an estimate of the conversions it costs: of the visitors who were exposed
    (saw the page, ran the search, started the task), those with the pain reached a key conversion
    less often than those without. lost = affected x (rate without - rate with), when both groups
    have at least k visitors. It is a correlation, not proof that fixing it wins them back.
    `overlay_profiles` supplies unlinked Mouseflow recordings for page-level click friction
    without mixing them into GA4 visitor/conversion denominators."""
    affected: dict[tuple[str, str], set] = defaultdict(set)
    count: Counter = Counter()
    rules: dict[tuple[str, str], str] = {}
    measured: set = set()
    paths: dict[tuple[str, str], str] = {}
    exposed_page: dict[str, set] = defaultdict(set)      # page key -> visitors who saw it
    exposed_task: dict[str, set] = defaultdict(set)      # task label -> visitors who started it
    converted = {p.visitor_id for p in profiles if p.converted}
    for p in profiles:
        for s in p.sessions:
            for e in s.events:
                if e.type == "pageview":
                    exposed_page[_page_key(e.url, tax)].add(p.visitor_id)
                key = pain_key(e, tax)
                if key:
                    affected[key].add(p.visitor_id)
                    count[key] += 1
                    if not key[1].startswith("search: "):
                        paths.setdefault(key, tax.normalize(e.url))
                    if e.props.get("derived"):
                        rules[key] = e.props.get("rule", "")
                    else:
                        measured.add(key)
        for a in p.tasks:
            exposed_task[_task_label(a.task_id, tax)].add(p.visitor_id)
            if not a.success and a.exit_url:
                key = ("task_fail", f"{_task_label(a.task_id, tax)} → left at {_page_key(a.exit_url, tax)}")
                affected[key].add(p.visitor_id)
                count[key] += 1
                paths.setdefault(key, tax.normalize(a.exit_url))

    overlay_keys: set[tuple[str, str]] = set()
    overlay_affected: dict[tuple[str, str], set] = defaultdict(set)
    overlay_exposed: dict[str, set] = defaultdict(set)
    if overlay_profiles:
        for p in overlay_profiles:
            for s in p.sessions:
                for e in s.events:
                    if e.type == "pageview":
                        overlay_exposed[_page_key(e.url, tax)].add(p.visitor_id)
                    elif e.props.get("source") == "mouseflow":
                        key = pain_key(e, tax)
                        if key:
                            overlay_affected[key].add(p.visitor_id)
                            overlay_keys.add(key)
                            count[key] += 1
                            if not key[1].startswith("search: "):
                                paths.setdefault(key, tax.normalize(e.url))
                            measured.add(key)

    searchers: dict[str, set] = defaultdict(set)
    for p in profiles:
        for q, _ in p.searches:
            searchers[f"search: “{q}”"].add(p.visitor_id)
    n = len(profiles) or 1
    n_overlay = len(overlay_profiles) if overlay_profiles else 0

    def impact(sig: str, where: str, vis: set) -> dict | None:
        # Single-page exits (<10s) almost never convert by definition; comparing them to multi-page
        # readers overstates conversion loss on landing pages.
        if sig == "quick_exit":
            return None
        if where.startswith("search: "):
            exposed = searchers.get(where, set()) | vis
        elif sig == "task_fail":
            exposed = exposed_task.get(where.split(" → ")[0], set()) | vis
        else:
            exposed = exposed_page.get(where, set()) | vis
        rest = exposed - vis
        if len(vis) < k or len(rest) < k:
            return None
        with_rate = len(vis & converted) / len(vis)
        without_rate = len(rest & converted) / len(rest)
        lost = len(vis) * max(0.0, without_rate - with_rate)
        return {"exposed": len(exposed), "rate_with": round(with_rate, 3), "rate_without": round(without_rate, 3),
                "lost_conversions": round(lost) if lost >= 1 else 0}

    rows = []
    all_keys = set(affected) | overlay_keys
    for key in all_keys:
        sig, where = key
        vis = affected.get(key, set())
        ov_vis = overlay_affected.get(key, set())
        is_overlay_only = not vis and bool(ov_vis)
        use_vis = ov_vis if is_overlay_only else vis
        if sig in ("search_refine", "search_exit") and len(use_vis) / max(1, len(searchers.get(where, ()))) < 0.5:
            continue
        if len(use_vis) < k:
            if log:
                log.add("pain", len(use_vis))
            continue
        denom = n_overlay if is_overlay_only else n
        share = len(use_vis) / max(1, denom)
        rows.append({
            "id": pain_id(sig, where),
            "signal": sig, "signal_label": FRICTION_LABELS[sig], "where": where,
            "path": paths.get(key),
            "visitors": len(use_vis), "share": round(share, 3), "events": count[key],
            "severity": round(100 * share * FRICTION_WEIGHT[sig], 1),
            "statement": pain_statement(sig, where, tax),
            "impact": None if is_overlay_only else impact(sig, where, vis),
            "overlay_only": is_overlay_only,
            "overlay_visitors": len(ov_vis) if len(ov_vis) >= k else 0,
            # how we know: measured by a tool, or derived from GA4 behaviour by a rule
            "basis": "measured" if key in measured else "derived",
            "source": "mouseflow" if is_overlay_only else NEEDS_SOURCE.get(sig, "ga4"),
            "rule": rules.get(key) or ("task started but its success page or event never came"
                                       if sig == "task_fail" else None),
        })
    rows.sort(key=lambda r: -r["severity"])
    # keep the list varied: at most 3 entries per signal type
    per_signal: Counter = Counter()
    varied = []
    for r in rows:
        per_signal[r["signal"]] += 1
        if per_signal[r["signal"]] <= 3:
            varied.append(r)
    return varied[:limit]


def _page_key(url: str, tax: Taxonomy) -> str:
    return tax.page_key(url)


def _exit_name(url: str, tax: Taxonomy) -> str:
    """An exit page in words; the k-anonymity bucket keeps its own label."""
    if not url or not url.startswith("/") and "://" not in url:
        return url
    return tax.page_name(tax.normalize(url))


def _task_label(task_id: str, tax: Taxonomy) -> str:
    return next((t.label for t in tax.tasks if t.id == task_id), task_id)


def pain_statement(sig: str, where: str, tax: Taxonomy | None = None) -> str:
    """The pain in one sentence. With the taxonomy, pages are named in words instead of addresses."""
    if tax is not None:
        if sig == "task_fail":
            task, _, page = where.partition(" → left at ")
            where = f"{task} → left at {tax.where_label(page)}"
        else:
            where = tax.where_label(where)
    return {
        "rage_click": f"Repeated clicks on {where} suggest an element didn't respond as expected.",
        "dead_click": f"Visitors on {where} clicked elements that aren't interactive.",
        "u_turn": f"Visitors returned from {where} to the previous page within 10 seconds.",
        "form_abandon": f"Visitors started a form on {where} without completing it.",
        "form_error": f"Validation errors interrupted submissions on {where}.",
        "error": f"Visitors hit errors on {where}.",
        "zero_results": f"Searches for {where.removeprefix('search: ')} returned no results.",
        "form_retry": f"Visitors started the form on {where} more than once before sending it.",
        "search_refine": f"Visitors reworded their search for {where.removeprefix('search: ')} within a minute.",
        "search_exit": f"Visitors left right after searching for {where.removeprefix('search: ')}.",
        "filter_struggle": f"Visitors struggled with filters on {where} (browsing groups without selecting, or repeatedly removing filters).",
        "filter_exit": f"Visitors used filters on {where} and then left the site without opening a result.",
        "not_found": f"Visitors landed on a missing page (404): {where}.",
        "quick_exit": f"Visitors landing on {where} left within 10 seconds.",
        "task_fail": f"Visitors started “{where.split(' → ')[0]}” and exited from {where.split('left at ')[-1]}.",
    }[sig]


# ------------------------------------------------------------------ needs

def need_stats(profiles: list[Profile], k: int, log: SuppressionLog | None = None,
               min_coverage: float = DECLARED_MIN_COVERAGE, tax: Taxonomy | None = None) -> dict:
    need_vis: dict[str, set] = defaultdict(set)
    term_vis: dict[str, set] = defaultdict(set)
    gap_vis: dict[str, set] = defaultdict(set)
    goal_vis: dict[str, set] = defaultdict(set)
    zero_vis: dict[str, set] = defaultdict(set)
    searched_vis: dict[str, set] = defaultdict(set)
    for p in profiles:
        for nd in p.needs:
            need_vis[nd].add(p.visitor_id)
        for q, res in p.searches:
            for term in _terms(q):
                term_vis[term].add(p.visitor_id)
            if res == 0:
                zero_vis[q].add(p.visitor_id)
        for q in p.search_problems:
            gap_vis[q].add(p.visitor_id)
        for q, _ in p.searches:
            searched_vis[q].add(p.visitor_id)
        if g := p.declared.get("goal"):
            goal_vis[str(g).lower()].add(p.visitor_id)
    n = len(profiles) or 1

    def table(d, dim, key="label"):
        safe = k_anonymize({kk: len(v) for kk, v in d.items()}, k, dim, log, other_label="")
        safe.pop("", None)
        return [{key: kk, "visitors": vv, "share": round(vv / n, 3)} for kk, vv in safe.items()]

    # A single word that almost only appears inside one longer phrase ("cd4" in "cd4 microbeads") is the
    # same search counted twice: keep the phrase.
    terms = sorted(table(term_vis, "search_term", "term"), key=lambda r: -r["visitors"])
    phrases = [r for r in terms if " " in r["term"]]
    terms = [r for r in terms if " " in r["term"] or not any(
        r["term"] in ph["term"].split() and ph["visitors"] >= 0.8 * r["visitors"] for ph in phrases)]
    say = tax.display_words if tax is not None else (lambda x: x)
    for r in terms:
        r["label"] = say(r["term"])
    gaps = table(zero_vis, "content_gap", "query")[:10] if zero_vis else _search_gaps(gap_vis, searched_vis, k, n, log)
    for r in gaps:
        r["label"] = say(r["query"])
    return {
        "content_needs": table(need_vis, "need")[:12],
        "search_terms": terms[:15],
        # with a result count (site search tracking) we know a search found nothing; with plain
        # GA4 we only see people rewording the search or leaving after it
        "content_gaps": sorted(gaps, key=lambda r: -r["visitors"]),
        "content_gaps_basis": "measured" if zero_vis else "derived",
        "declared_goals": table(goal_vis, "declared_goal")[:10]
        if len({v for vs in goal_vis.values() for v in vs}) >= min_coverage * n else [],
    }


def _search_gaps(problem: dict, searched: dict, k: int, n: int, log) -> list[dict]:
    """Queries that unusually often end in rewording or leaving. Popular queries are not gaps
    just because many people search them, so rank by the share of searchers who struggle."""
    rows = []
    for q, vis in problem.items():
        total = len(searched.get(q, ())) or len(vis)
        rate = len(vis) / total
        if len(vis) >= k and rate >= 0.5:
            rows.append({"query": q, "visitors": len(vis), "share": round(len(vis) / n, 3),
                         "struggle_rate": round(rate, 2)})
        elif vis and log:
            log.add("content_gap", len(vis))
    rows.sort(key=lambda r: (-r["struggle_rate"], -r["visitors"]))
    # "lot certificate download protocol" is a rewording of "lot certificate download": keep the original
    queries = [r["query"] for r in rows]
    rows = [r for r in rows if not any(o != r["query"] and r["query"].startswith(o + " ") for o in queries)]
    return rows[:10]


def _terms(q: str) -> list[str]:
    words = [w for w in re.findall(r"[a-zäöüß0-9]+", q.lower()) if w not in STOPWORDS and len(w) > 2]
    return words + [f"{a} {b}" for a, b in zip(words, words[1:])]


# ------------------------------------------------------------------ journeys

def journey_stats(profiles: list[Profile], k: int, log: SuppressionLog | None = None) -> dict:
    n = len(profiles) or 1
    reach = Counter()
    transitions: Counter = Counter()
    paths: Counter = Counter()
    for p in profiles:
        for st in set(p.stages):
            reach[st] += 1
        path = ["entry", *p.stages, "converted" if p.converted else "exit"]
        for a, b in zip(path, path[1:]):
            transitions[(a, b)] += 1
        # stages in order of first visit; "↺" marks back-and-forth between them
        firsts = list(dict.fromkeys(p.stages))
        paths[" → ".join(firsts) + (" ↺" if len(p.stages) > len(firsts) else "")] += 1
    conv = [p for p in profiles if p.converted]
    safe_paths = k_anonymize(dict(paths), k, "journey_path", log, other_label="")
    safe_paths.pop("", None)
    entry_topics = Counter()
    for p in profiles:
        first_pv = next((e for e in p.first.events if e.type == "pageview"), None)
        if first_pv:
            entry_topics[first_pv.url.split("?")[0]] += 1
    return {
        "funnel": [{"stage": st, "visitors": reach[st], "share": round(reach[st] / n, 3)} for st in STAGES
                   if reach[st] == 0 or reach[st] >= k],
        "transitions": [{"from": a, "to": b, "visitors": c} for (a, b), c in transitions.most_common()
                        if c >= k],
        "top_paths": [{"path": pth, "visitors": c, "share": round(c / n, 3)} for pth, c in list(safe_paths.items())[:8]],
        "entry_pages": [{"url": u, "visitors": c} for u, c in
                        k_anonymize(dict(entry_topics), k, "entry_page", log, other_label="").items() if u][:8],
        "conversion_rate": round(len(conv) / n, 3),
        "median_sessions_to_convert": med([len(p.sessions) for p in conv]),
        "median_days_to_convert": med([p.active_days for p in conv]),
        "median_sessions": med([len(p.sessions) for p in profiles]),
    }


# ------------------------------------------------------------------ who

def _declared_only(d: dict, min_coverage: float) -> dict:
    if d["coverage"] < min_coverage:
        return {"hidden": True, "coverage": d["coverage"], "n": 0, "values": [],
                "reason": f"Only {round(100 * d['coverage'])}% of this group answered; "
                          f"shown from {round(100 * min_coverage)}%."}
    return d


def who_stats(profiles: list[Profile], tax: Taxonomy, k: int, log: SuppressionLog | None = None,
              min_coverage: float = DECLARED_MIN_COVERAGE) -> dict:
    by = lambda f: {p.visitor_id: f(p) for p in profiles}  # noqa: E731
    role_label = lambda p: tax.roles.get(p.role) if p.role else None  # noqa: E731
    return {
        "role": distribution(by(role_label), k, "role", log),
        "role_source": distribution(by(lambda p: p.role_source), k, "role_source", log),
        "buying_role": distribution(by(lambda p: p.buying_role if p.buying_role != "unknown" else None), k, "buying_role", log),
        "expertise": distribution(by(lambda p: p.expertise), k, "expertise", log),
        # Survey-only attributes: never inferred, and hidden below the coverage threshold.
        "seniority": _declared_only(distribution(by(lambda p: p.declared.get("seniority")), k, "seniority", log), min_coverage),
        "gender": _declared_only(distribution(by(lambda p: p.declared.get("gender")), k, "gender", log), min_coverage),
        "age_band": _declared_only(distribution(by(lambda p: p.declared.get("age_band")), k, "age_band", log), min_coverage),
        "industry": distribution(by(lambda p: (p.org.industry if p.org else None) or p.declared.get("industry")), k, "industry", log),
        "company_size": distribution(by(lambda p: (p.org.size_band if p.org else None) or p.declared.get("company_size")), k, "company_size", log),
        "country": distribution(by(lambda p: p.country), k, "country", log),
        "device": distribution(by(lambda p: p.device), k, "device", log),
        "channel": distribution(by(lambda p: p.channel), k, "channel", log),
        "work_context": distribution(by(lambda p: "mostly weekdays" if p.weekday_share >= 0.7 else "mixed / weekends"), k, "work_context", log),
    }


def metric_stats(profiles: list[Profile], k: int, min_coverage: float = DECLARED_MIN_COVERAGE) -> dict:
    n = len(profiles) or 1
    engaged = sum(1 for p in profiles if p.pageviews >= 2)
    sess = sum(len(p.sessions) for p in profiles) or 1
    atts = [a for p in profiles for a in p.tasks]
    nps = [int(p.declared["nps"]) for p in profiles if str(p.declared.get("nps", "")).isdigit()]
    csat = [int(p.declared["satisfaction"]) for p in profiles if str(p.declared.get("satisfaction", "")).isdigit()]
    out = {
        "visitors": len(profiles),
        "engaged_visitors": engaged,
        "bounced_visitors": max(0, len(profiles) - engaged),
        "sessions": sess,
        "conversion_rate": round(sum(p.converted for p in profiles) / n, 3),
        "avg_intent": round(mean(p.intent for p in profiles), 1) if profiles else 0,
        "task_success_rate": task_success_rate(atts),
        "friction_per_session": round(sum(sum(p.friction.values()) for p in profiles) / sess, 2),
        "pages_per_session": round(sum(p.pageviews for p in profiles) / sess, 1),
        "nps": None, "csat": None,
    }
    if len(nps) >= k and len(nps) >= min_coverage * len(profiles):
        out["nps"] = round(100 * (sum(x >= 9 for x in nps) - sum(x <= 6 for x in nps)) / len(nps))
    if len(csat) >= k and len(csat) >= min_coverage * len(profiles):
        out["csat"] = round(mean(csat), 2)
    return out


# ------------------------------------------------------------------ journey map

# "How it feels" compares each stage with the site's own baseline instead of a fixed cutoff, because
# how many friction signals a site produces depends mostly on the tools measuring it (Mouseflow records
# far more than GA4 lets us derive). A visitor *struggled* in a stage when the severity-weighted friction
# they hit there (FRICTION_WEIGHT: a rage click 1.0, a quick exit 0.3, ...) reaches `struggle_at`.
# The stage's struggle share is then compared with the share across all stages and visitors of the site:
#   ratio <= 1 / band   positive (clearly fewer people struggle than usual)
#   ratio >= band       frustrated (clearly more)
#   otherwise           neutral
# Stages where almost nobody struggles (below `floor`) are positive whatever the ratio.
# All three can be set per site in taxonomy.yaml under `feeling:`.
FEELING_DEFAULTS = {"struggle_at": 1.0, "band": 1.25, "floor": 0.02, "ceiling": 0.25}


def feeling_settings(tax: Taxonomy | None) -> dict:
    return {**FEELING_DEFAULTS, **(getattr(tax, "feeling", None) or {})}


def emotion_score(ratio: float, band: float = FEELING_DEFAULTS["band"]) -> float:
    """Struggle share relative to the site baseline -> mood from +2 (smooth) to -2 (frustrating).
    Logarithmic, so twice as many strugglers is as bad as half as many is good. The feeling
    thresholds (ratio = band, ratio = 1/band) land exactly on -0.5 and +0.5."""
    if ratio <= 0:
        return 2.0
    score = -0.5 * math.log(ratio) / math.log(band)
    return round(max(-2.0, min(2.0, score)), 2)


def feeling_label(share: float, ratio: float, band: float = FEELING_DEFAULTS["band"],
                  floor: float = FEELING_DEFAULTS["floor"], ceiling: float | None = None) -> str:
    if share < floor:
        return "positive"
    s = emotion_score(ratio, band)
    if ceiling is not None and share >= ceiling and s >= 0.5:
        return "neutral"
    return "positive" if s >= 0.5 else "frustrated" if s <= -0.5 else "neutral"


def _stage_struggle(profiles: list[Profile], tax: Taxonomy) -> tuple[dict[str, set], dict[str, set]]:
    """Per stage: the visitors who reached it, and those who struggled there."""
    limit = feeling_settings(tax)["struggle_at"]
    reached: dict[str, set] = defaultdict(set)
    weight: dict[tuple, float] = defaultdict(float)
    for p in profiles:
        for s in p.sessions:
            current = None
            for e in s.events:
                if e.type == "pageview":
                    rule = tax.page(e.url) if e.url else None
                    if rule:
                        current = rule.stage
                        reached[current].add(p.visitor_id)
                elif e.type in FRICTION_TYPES and current:
                    weight[(current, p.visitor_id)] += FRICTION_WEIGHT.get(e.type, 0.5)
    struggled: dict[str, set] = defaultdict(set)
    for (st, vid), w in weight.items():
        if w >= limit - 1e-9:
            struggled[st].add(vid)
    return reached, struggled


def struggle_baseline(profiles: list[Profile], tax: Taxonomy) -> float:
    """Share of (visitor, stage) pairs in which the visitor struggled, across the whole site."""
    reached, struggled = _stage_struggle(profiles, tax)
    total = sum(len(v) for v in reached.values())
    return sum(len(v) for v in struggled.values()) / total if total else 0.0


def journey_map(profiles: list[Profile], tax: Taxonomy, k: int, log: SuppressionLog | None = None,
                baseline: float | None = None) -> dict:
    """Classic UX journey map: one column per stage with what people do, how it feels,
    what goes wrong and where they go next. All cells are k-anonymous.
    `baseline` is the site-wide struggle share (struggle_baseline); pass it when `profiles` is a
    subset such as one persona, so the persona is compared with the whole site, not with itself."""
    n = len(profiles) or 1
    fs = feeling_settings(tax)
    _, struggled = _stage_struggle(profiles, tax)
    if baseline is None:
        baseline = struggle_baseline(profiles, tax)
    reach: dict[str, set] = defaultdict(set)
    topic_vis: dict[str, dict[str, set]] = defaultdict(lambda: defaultdict(set))
    pageviews: Counter = Counter()
    friction: Counter = Counter()
    pain_vis: dict[str, dict[tuple, set]] = defaultdict(lambda: defaultdict(set))
    next_vis: dict[str, dict[str, set]] = defaultdict(lambda: defaultdict(set))
    dwell: dict[str, list] = defaultdict(list)
    converted_after: dict[str, set] = defaultdict(set)

    for p in profiles:
        for s in p.sessions:
            current = None
            last_pv = None
            for e in s.events:
                if e.type == "pageview":
                    rule = tax.page(e.url) if e.url else None
                    if last_pv is not None and current:
                        dwell[current].append(min(600.0, (e.ts - last_pv).total_seconds()))
                    last_pv = e.ts
                    if rule:
                        current = rule.stage
                        reach[current].add(p.visitor_id)
                        topic_vis[current][rule.topic].add(p.visitor_id)
                        pageviews[current] += 1
                elif e.type in FRICTION_TYPES and current:
                    friction[current] += 1
                    pain_vis[current][(e.type, _page_key(e.url, tax))].add(p.visitor_id)
        path = [*p.stages, "converted" if p.converted else "left the site"]
        for a, b in zip(path, path[1:]):
            next_vis[a][b].add(p.visitor_id)
        if p.converted:
            for st in set(p.stages):
                converted_after[st].add(p.visitor_id)

    stages = []
    for st in STAGES:
        vis = reach.get(st, set())
        if len(vis) < k:
            continue
        rate = friction[st] / max(1, pageviews[st])
        share = len(struggled.get(st, set())) / len(vis)
        ratio = share / baseline if baseline else 0.0
        topics = k_anonymize({t: len(v) for t, v in topic_vis[st].items()}, k, "journey_topic", log, other_label="")
        topics.pop("", None)
        pains = sorted(((sig, where, len(v)) for (sig, where), v in pain_vis[st].items() if len(v) >= k),
                       key=lambda x: -x[2])
        nxt = sorted(((b, len(v)) for b, v in next_vis[st].items() if len(v) >= k), key=lambda x: -x[1])
        nxt_total = sum(len(v) for v in next_vis[st].values()) or 1
        emo = emotion_score(ratio, fs["band"])
        if share < fs["floor"]:
            emo = max(0.5, emo)
        elif fs.get("ceiling") is not None and share >= fs["ceiling"] and emo >= 0.5:
            emo = 0.45
        stages.append({
            "stage": st,
            "visitors": len(vis),
            "share": round(len(vis) / n, 3),
            "doing": [{"topic": t, "visitors": c, "share": round(c / len(vis), 3)} for t, c in list(topics.items())[:3]],
            "friction_rate": round(rate, 3),
            "struggle_share": round(share, 3),
            "struggle_ratio": round(ratio, 2),
            "feeling": feeling_label(share, ratio, fs["band"], fs["floor"], fs.get("ceiling")),
            "emotion": emo,
            "median_seconds_per_page": round(sorted(dwell[st])[len(dwell[st]) // 2]) if dwell[st] else None,
            "pain": {"signal": pains[0][0], "signal_label": FRICTION_LABELS[pains[0][0]], "where": pains[0][1],
                     "visitors": pains[0][2], "statement": pain_statement(pains[0][0], pains[0][1], tax)} if pains else None,
            "next": [{"to": b, "visitors": c, "share": round(c / nxt_total, 3)} for b, c in nxt[:3]],
            "converted_later": round(len(converted_after[st]) / len(vis), 3),
        })
    return {"stages": stages, "visitors": len(profiles), "struggle_baseline": round(baseline, 3),
            "feeling_settings": fs}
