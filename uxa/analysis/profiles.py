"""Visitor-level behavioural profiles.

Profiles are an *internal* intermediate: they are pseudonymous, never exposed through the
API one-by-one, and only feed cohort-level outputs (personas, journeys, JTBD) that are
k-anonymised.
"""
from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass, field
from datetime import datetime
from statistics import median
from typing import Any

from ..model import Event, Organization, Session
from ..taxonomy import STAGES, Taxonomy

FRICTION_TYPES = ("rage_click", "dead_click", "u_turn", "form_abandon", "form_error", "error",
                  # derived from GA4 behaviour (enrichment/derived.py)
                  "form_retry", "search_refine", "search_exit", "filter_struggle", "filter_exit",
                  "not_found", "quick_exit")
SEARCH_SIGNALS = ("search_refine", "search_exit")


@dataclass(slots=True)
class TaskAttempt:
    task_id: str
    visitor_id: str
    session_id: str
    success: bool
    steps: int
    seconds: float
    friction: int
    exit_url: str | None           # where a failed attempt ended
    topics_before: set[str]        # topics seen in the session before the attempt ended
    channel: str
    path: list[str] = field(default_factory=list)       # page paths from start to the end of the attempt
    friction_at: list[tuple[str, str]] = field(default_factory=list)   # (page path, signal) inside the attempt
    step: int = 0                  # how many of the task's steps were reached, in order (all of them on success)
    # The goal reached instead, when the attempt did not succeed but the visit reached another goal
    # (an order, a form): such a visit did not give up, so it is no drop-off and no pain.
    other_goal: str | None = None


@dataclass(slots=True)
class Profile:
    visitor_id: str
    sessions: list[Session] = field(default_factory=list)
    role_scores: dict[str, float] = field(default_factory=dict)
    role: str | None = None
    role_confidence: float = 0.0
    role_source: str = "unknown"    # declared | inferred | unknown
    buying_role: str = "unknown"
    topics: Counter = field(default_factory=Counter)
    needs: Counter = field(default_factory=Counter)
    stages: list[str] = field(default_factory=list)     # multi-session stage path
    tasks: list[TaskAttempt] = field(default_factory=list)
    friction: Counter = field(default_factory=Counter)
    searches: list[tuple[str, int]] = field(default_factory=list)
    search_problems: list[str] = field(default_factory=list)   # queries followed by rewording or leaving
    declared: dict[str, Any] = field(default_factory=dict)
    org: Organization | None = None
    converted: bool = False
    intent: float = 0.0
    expertise: str = "new"

    # --- convenience
    @property
    def first(self) -> Session:
        return self.sessions[0]

    @property
    def channel(self) -> str:
        return self.first.channel

    @property
    def device(self) -> str:
        return Counter(s.device for s in self.sessions).most_common(1)[0][0]

    @property
    def country(self) -> str | None:
        return self.first.country

    @property
    def pageviews(self) -> int:
        return sum(len(s.pageviews) for s in self.sessions)

    @property
    def active_days(self) -> float:
        return (self.sessions[-1].started_at - self.sessions[0].started_at).total_seconds() / 86400

    @property
    def furthest_stage(self) -> str | None:
        idx = [STAGES.index(s) for s in self.stages if s in STAGES]
        return STAGES[max(idx)] if idx else None

    @property
    def weekday_share(self) -> float:
        return sum(s.started_at.weekday() < 5 for s in self.sessions) / len(self.sessions)


def _event_matches(e: Event, spec: str) -> bool:
    if ":" in spec:
        t, sub = spec.split(":", 1)
        if e.type != t:
            return False
        if e.props.get("goal") == sub:
            return True
        sub_l = sub.lower()
        return any(str(e.props.get(k) or "").lower() == sub_l for k in ("kind", "action"))
    return e.type == spec


def task_success(e: Event, t, tax: Taxonomy, first: bool) -> bool:
    """Does this event complete the task? A success page (not the page the attempt started on),
    a success event, or one of the task's goals from Setup > Goals."""
    if e.type == "pageview" and not first and any(p.search(tax.normalize(e.url)) for p in t.success_pages):
        return True
    if any(_event_matches(e, spec) for spec in t.success_events):
        return True
    if t.success_goals:
        if e.type == "conversion" and (e.props.get("goal") or "conversion") in t.success_goals:
            return True
        g = tax.goal(e)
        if g and g in t.success_goals and not (first and e.type == "pageview"):
            return True
    return False


MAX_PATH = 40


def detect_tasks(s: Session, tax: Taxonomy) -> list[TaskAttempt]:
    tasks = tax.tasks
    if not tasks:
        return []
    events = s.events
    start_idx: dict[int, int] = {}
    want_all = (1 << len(tasks)) - 1
    found_mask = 0
    for i, e in enumerate(events):
        if e.type != "pageview" or not e.url:
            continue
        hits = tax.task_start_hits(e.url) & ~found_mask
        if hits:
            m = hits
            while m:
                lsb = m & -m
                idx = lsb.bit_length() - 1
                start_idx[idx] = i
                m ^= lsb
            found_mask |= hits
            if found_mask == want_all:
                break
    if not start_idx:
        return []

    n_ev = len(events)
    ev_goals = [tax.goal(e) for e in events]
    ev_succ_mask = [tax.task_success_page_hits(e.url) if (e.type == "pageview" and e.url) else 0 for e in events]
    ev_norm = [tax.normalize(e.url) if (e.type == "pageview" and e.url) else "" for e in events]
    ev_topic = [(r.topic if (r := tax.page(e.url)) else None) if (e.type == "pageview" and e.url) else None for e in events]

    attempts = []
    for idx, t in enumerate(tasks):
        si = start_idx.get(idx)
        if si is None:
            continue
        bit = 1 << idx
        success_i = None
        for j in range(si, n_ev):
            e = events[j]
            first = j == si
            if not first and (ev_succ_mask[j] & bit):
                success_i = j
                break
            if t.success_events and any(_event_matches(e, spec) for spec in t.success_events):
                success_i = j
                break
            if t.success_goals:
                if e.type == "conversion" and (e.props.get("goal") or "conversion") in t.success_goals:
                    success_i = j
                    break
                g = ev_goals[j]
                if g and g in t.success_goals and not (first and e.type == "pageview"):
                    success_i = j
                    break
        end_i = success_i if success_i is not None else n_ev - 1
        topics = {tp for tp in ev_topic[:end_i + 1] if tp}
        last_pv = next((events[k].url for k in range(end_i, si - 1, -1) if events[k].type == "pageview"), None)
        other_goal = None
        if success_i is None:
            other_goal = next((ev_goals[k] for k in range(si, end_i + 1) if ev_goals[k]), None)
        path, friction_at, here = [], [], None
        pv_count = 0
        fric_count = 0
        for k in range(si, end_i + 1):
            e = events[k]
            if e.type == "pageview":
                pv_count += 1
                p_norm = ev_norm[k]
                here = p_norm
                if not path or path[-1] != p_norm:
                    path.append(p_norm)
            elif e.type in FRICTION_TYPES:
                fric_count += 1
                friction_at.append((tax.normalize(e.url) if e.url else (here or ""), e.type))
        step = 0
        for pth in path:
            if step < len(t.steps) and t.steps[step].pattern.search(pth):
                step += 1
        attempts.append(TaskAttempt(
            task_id=t.id, visitor_id=s.visitor_id, session_id=s.session_id,
            success=success_i is not None,
            steps=pv_count,
            seconds=(events[end_i].ts - events[si].ts).total_seconds(),
            friction=fric_count,
            exit_url=None if success_i is not None or other_goal else last_pv,
            topics_before=topics, channel=s.channel,
            path=path[:MAX_PATH], friction_at=friction_at[:MAX_PATH],
            step=len(t.steps) if success_i is not None else step, other_goal=other_goal))
    return attempts


def _session_features(s: Session, tax: Taxonomy):
    """Per-session behavioural summary (reused across full and period profile builds)."""
    role_ev = tax.role_evidence(s)
    _, ev_needs, ev_intent = tax.event_signals(s)
    stages = tax.stages(s)
    topics: Counter = Counter()
    needs: Counter = Counter(ev_needs)
    friction: Counter = Counter()
    searches: list[tuple[str, int]] = []
    search_problems: list[str] = []
    converted = False
    for e in s.events:
        if e.type == "pageview" and (r := tax.page(e.url)):
            topics[r.topic] += 1
            needs.update(r.needs)
        elif e.type in FRICTION_TYPES:
            friction[e.type] += 1
            if e.type in SEARCH_SIGNALS and e.props.get("query"):
                search_problems.append(e.props["query"])
        elif e.type == "search" and e.props.get("query"):
            searches.append((e.props["query"], int(e.props.get("results", -1) or 0)))
        if tax.goal(e):
            converted = True
    tasks = detect_tasks(s, tax)
    return (
        role_ev or None,
        tuple(stages) if stages else None,
        topics or None,
        needs or None,
        friction or None,
        tuple(searches) if searches else None,
        tuple(search_problems) if search_problems else None,
        converted,
        tuple(tasks) if tasks else None,
        ev_intent,
    )


def build_profiles(sessions: list[Session], tax: Taxonomy,
                   session_cache: dict[str, tuple] | None = None) -> dict[str, Profile]:
    by_v: dict[str, list[Session]] = defaultdict(list)
    for s in sessions:
        by_v[s.visitor_id].append(s)

    profiles: dict[str, Profile] = {}
    for vid, ss in by_v.items():
        if len(ss) > 1:
            ss.sort(key=lambda s: s.started_at)
        p = Profile(visitor_id=vid, sessions=ss)
        scores: Counter = Counter()
        orgs: Counter = Counter()
        ev_intent_total = 0.0
        for s in ss:
            if session_cache is not None:
                feat = session_cache.get(s.session_id)
                if feat is None:
                    feat = session_cache[s.session_id] = _session_features(s, tax)
            else:
                feat = _session_features(s, tax)
            role_ev, stages, topics, needs, friction, searches, search_problems, converted, tasks, ev_intent = feat
            ev_intent_total += ev_intent
            if role_ev:
                scores.update(role_ev)
            if stages:
                for stg in stages:
                    if not p.stages or p.stages[-1] != stg:
                        p.stages.append(stg)
            if topics:
                p.topics.update(topics)
            if needs:
                p.needs.update(needs)
            if friction:
                p.friction.update(friction)
            if search_problems:
                p.search_problems.extend(search_problems)
            if searches:
                p.searches.extend(searches)
            if converted:
                p.converted = True
            if tasks:
                p.tasks.extend(tasks)
            if s.declared:
                p.declared.update(s.declared)
            if s.org:
                orgs[(s.org.name, s.org.domain, s.org.industry, s.org.size_band, s.org.country)] += 1
        if orgs:
            name, domain, industry, size, country = orgs.most_common(1)[0][0]
            p.org = Organization(name, domain, industry, size, country)

        # ---- role: declared beats inferred
        total = sum(scores.values())
        p.role_scores = {r: round(v / total, 3) for r, v in scores.items()} if total else {}
        # Behaviour first. A self-declared role only fills in where behaviour is not conclusive.
        if total >= 2:
            role, v = scores.most_common(1)[0]
            conf = v / total
            if conf >= 0.4:
                p.role, p.role_confidence, p.role_source = role, round(conf, 2), "inferred"
        if p.role is None:
            declared_role = _normalise_role(p.declared.get("role"), tax)
            if declared_role:
                p.role, p.role_confidence, p.role_source = declared_role, 1.0, "declared"

        # ---- buying-committee role (B2B)
        tg = tax.topic_groups
        dec = sum(p.topics[t] for t in tg["decision"])
        gate = sum(p.topics[t] for t in tg["gatekeeper"])
        use = sum(p.topics[t] for t in tg["user"])
        if dec >= 2 and dec >= use:
            p.buying_role = "decision maker"
        elif gate >= 2 and gate >= use:
            p.buying_role = "gatekeeper"
        elif use >= 2:
            p.buying_role = "end user"
        elif dec + gate + use > 0:
            p.buying_role = "influencer"

        # ---- expertise: docs depth, returning usage
        depth = sum(p.topics[t] for t in tg["expertise"])
        if depth >= 4:
            p.expertise = "expert"
        elif len(ss) >= 3 or depth >= 1:
            p.expertise = "intermediate"

        # ---- purchase/usage intent 0..100
        fs = p.furthest_stage
        stage_pts = {"awareness": 10, "consideration": 30, "decision": 60, "onboarding": 80,
                     "adoption": 85, "support": 70, "retention": 40}.get(fs or "", 0)
        p.intent = min(100.0, stage_pts + 5 * min(len(ss), 4) + 10 * sum(p.topics[t] for t in tg["intent"]) ** 0.5
                       + min(25.0, ev_intent_total) + (15 if p.converted else 0))
        profiles[vid] = p
    return profiles


def _normalise_role(value: Any, tax: Taxonomy) -> str | None:
    if not value or not isinstance(value, str):
        return None
    v = value.lower()
    synonyms = {
        "developer": ["develop", "engineer", "programmer", "devops", "cto", "architect"],
        "it_security": ["security", "it admin", "ciso", "compliance", "it "],
        "marketing": ["market", "growth", "content", "brand", "seo"],
        "operations": ["operations", "project", "product manager", "pm", "coordinator", "ops"],
        "executive": ["founder", "ceo", "owner", "managing director", "vp", "head of", "executive"],
        "finance_procurement": ["finance", "procure", "purchas", "controller", "cfo", "legal"],
        "people_hr": ["hr", "people", "recruit", "talent"],
        "student_researcher": ["student", "research", "academic", "phd"],
        "job_seeker": ["job", "candidate", "applicant"],
    }
    if v in tax.roles:
        return v
    if any(tax.role_synonyms.values()):
        synonyms = tax.role_synonyms
    for role, keys in synonyms.items():
        if role in tax.roles and any(k in f"{v} " for k in keys):
            return role
    return None


def med(xs: list[float]) -> float:
    return round(median(xs), 1) if xs else 0.0
