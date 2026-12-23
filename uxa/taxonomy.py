from __future__ import annotations

import re
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import yaml

from . import goals as goalcfg
from .jtbd import DIMENSIONS, JobDef, expand_jobs, hydrate_jobs
from .model import Session
from .privacy.policy import validate_taxonomy_tags

STAGES = ["awareness", "consideration", "decision", "onboarding", "adoption", "support", "retention"]


_CATALOG_NO = re.compile(r"\d{3}-\d{3}-\d{3}")  # e.g. 130-123-154, see uxa.privacy.core


@dataclass
class PageRule:
    pattern: re.Pattern
    topic: str
    stage: str
    roles: dict[str, float] = field(default_factory=dict)
    needs: list[str] = field(default_factory=list)
    source: str = "site"      # "site" (taxonomy.yaml) or "custom" (added in the app's Page mapping)


@dataclass
class TaskStep:
    label: str
    pattern: re.Pattern


@dataclass
class EventSignalRule:
    type: str
    action: re.Pattern | None = None
    kind: re.Pattern | None = None
    group: re.Pattern | None = None
    label: re.Pattern | None = None
    title: re.Pattern | None = None
    roles: dict[str, float] = field(default_factory=dict)
    needs: list[str] = field(default_factory=list)
    intent: float = 0.0

    def matches(self, e) -> bool:
        if e.type != self.type:
            return False
        p = e.props
        if self.action and not self.action.search(str(p.get("action") or "")):
            return False
        if self.kind and not self.kind.search(str(p.get("kind") or "")):
            return False
        if self.group and not self.group.search(str(p.get("group") or "")):
            return False
        if self.label and not self.label.search(str(p.get("label") or p.get("file") or "")):
            return False
        if self.title and not self.title.search(str(p.get("title") or "")):
            return False
        return True


@dataclass
class TaskDef:
    id: str
    label: str
    start: list[re.Pattern]
    success_pages: list[re.Pattern]
    success_events: list[str]
    job: dict[str, str]
    # Goals (Setup > Goals: a page goal's name or a key event) that complete the task.
    success_goals: list[str] = field(default_factory=list)
    # Optional pages between start and success, in order: the steps of the task's funnel.
    steps: list[TaskStep] = field(default_factory=list)
    source: str = "site"      # "site" (taxonomy.yaml), "edited" or "custom" (changed or added in Setup > Tasks)
    # How much the job matters to the people who do it, 1 to 10: the team's rating (None: not rated yet).
    importance: float | None = None
    # Set for one more way to do a job (Setup > Jobs): the id of that job. It isn't a job of its own.
    way_of: str = ""


DEFAULT_WORDS = {w.lower(): w for w in (
    "FAQ", "FAQs", "SDS", "PDF", "GMP", "GLP", "FDA", "EMA", "ISO", "CFR", "PBMC", "PBMCs", "NK", "MSC", "MSCs", "DNA", "RNA",
    "CAR", "TCR", "CDMO", "SOP", "SOPs", "CoA", "QC", "QA", "iPSC", "iPSCs", "ELISA", "PCR", "qPCR", "UK", "US", "USA", "EU", "AI", "API", "CRM", "B2B", "PO", "HR", "IT")}


def _word(w: str, words: dict[str, str]) -> str:
    lw = w.lower()
    if lw in words:
        return words[lw]
    if re.fullmatch(r"[a-z]{1,4}\d+[a-z]?", lw):    # cd4, cd34, il2: marker names are upper case
        return lw.upper()
    return w


class Taxonomy:
    def __init__(self, data: dict[str, Any]):
        data = expand_jobs(data)
        goalcfg.merge_goals(data, {})        # also reads the older key_conversions / goal_pages
        data["tasks"] = [goalcfg.adopt(t, data["goals"]) for t in data.get("tasks") or []]
        self.raw = data
        self.site = data.get("site", {})
        self.roles: dict[str, str] = {k: v.get("label", k) for k, v in data.get("roles", {}).items()}
        self.role_nouns: dict[str, str] = {v.get("label", k): v.get("noun", f"a {v.get('label', k).lower()}")
                                           for k, v in data.get("roles", {}).items()}
        # Optional "How it feels" tuning (struggle_at, band, floor, ceiling); see aggregate.FEELING_DEFAULTS.
        self.feeling: dict[str, float] = {k: float(v) for k, v in (data.get("feeling") or {}).items()
                                          if k in ("struggle_at", "band", "floor", "ceiling")}
        self.goals = [goalcfg.Goal(g["id"], g["label"], g["key"], [re.compile(p) for p in g["pages"]], g["events"]) for g in data["goals"]]
        # Conversion events that count as a key conversion (None: every one does, for sites that never named any).
        self.key_conversions: set[str] | None = None if data["count_all_conversions"] else goalcfg.conversions(data["goals"], key_only=True)
        # Every conversion event a goal names: imports read these from the analytics data.
        self.conversion_names: set[str] = goalcfg.conversions(data["goals"])
        self._key_by_event = {ev: g.label for g in reversed(self.goals) if g.key for ev in g.events}
        # Optional short persona title per role ("cell therapy developer"), keyed by label.
        self.role_titles: dict[str, str] = {v.get("label", k): v["title"]
                                            for k, v in data.get("roles", {}).items() if v.get("title")}
        self.role_icons: dict[str, str] = {v.get("label", k): v.get("icon", "user")
                                           for k, v in data.get("roles", {}).items()}
        self.role_groups: dict[str, dict] = {}     # role label -> group info
        for gid, g in data.get("role_groups", {}).items():
            for r in g.get("roles", []):
                if r in self.roles:
                    self.role_groups[self.roles[r]] = {"id": gid, "label": g["label"], "color": g.get("color", 1),
                                                      "icon": g.get("icon", "users")}
        self.evidence_caps: dict[str, float] = {k: float(v.get("evidence_cap", 0.7))
                                                for k, v in data.get("roles", {}).items()}
        self.role_synonyms: dict[str, list[str]] = {k: [x.lower() for x in v.get("synonyms", [])]
                                                    for k, v in data.get("roles", {}).items()}
        # Which topics signal deciding / gatekeeping / using (buying-committee role), depth of
        # use (expertise) and commercial intent. Unknown topic names are simply ignored.
        groups = data.get("topic_groups", {})
        self.topic_groups: dict[str, set[str]] = {g: set(groups.get(g, [])) for g in
                                                  ("decision", "gatekeeper", "user", "expertise", "intent")}
        # How words in page addresses and search terms are written (brand names, acronyms): the defaults
        # below plus the site's own `site.words` map in taxonomy.yaml.
        self.words: dict[str, str] = {**DEFAULT_WORDS, **{str(k).lower(): str(v) for k, v in (self.site.get("words") or {}).items()}}
        prefix = self.site.get("locale_prefix")
        self._prefix_re = re.compile(prefix) if prefix else None
        self.referrer_roles: dict[str, dict[str, float]] = data.get("referrer_role_signals", {})
        self.campaign_roles: dict[str, dict[str, float]] = data.get("campaign_role_signals", {})
        self.event_rules: list[EventSignalRule] = [
            EventSignalRule(
                type=str(r["type"]),
                action=re.compile(r["action"]) if r.get("action") else None,
                kind=re.compile(r["kind"]) if r.get("kind") else None,
                group=re.compile(r["group"]) if r.get("group") else None,
                label=re.compile(r["label"]) if r.get("label") else None,
                title=re.compile(r["title"]) if r.get("title") else None,
                roles={k: float(v) for k, v in (r.get("roles") or {}).items()},
                needs=list(r.get("needs") or []),
                intent=float(r.get("intent") or 0.0),
            )
            for r in (data.get("event_role_signals") or [])
        ]
        self.situations: dict[str, str] = data.get("situations", {})
        # Per role: the tasks that fit it (shown as its jobs to be done even when few attempt them)
        # and situation sentences that replace the generic per-channel ones above.
        self.role_keys: dict[str, str] = {v.get("label", k): k for k, v in data.get("roles", {}).items()}
        self.role_tasks: dict[str, set[str]] = {k: set(v.get("tasks", []) or [])
                                                for k, v in data.get("roles", {}).items()}
        self.role_situations: dict[str, dict[str, str]] = {k: dict(v.get("situations", {}) or {})
                                                           for k, v in data.get("roles", {}).items()}
        self.pages = [PageRule(re.compile(p["pattern"]), p["topic"], p["stage"], p.get("roles", {}),
                               p.get("needs", []), p.get("source", "site")) for p in data.get("pages", [])]
        # Pages that count as a key conversion, in order: the first match names the goal.
        self.goal_pages: list[tuple[re.Pattern, str]] = [(rx, g.label) for g in self.goals if g.key for rx in g.pages]
        self.tasks = [TaskDef(t["id"], t["label"], [re.compile(x) for x in t.get("start", []) or []],
                              [re.compile(x) for x in t.get("success_pages", []) or []],
                              list(t.get("success_events", []) or []), dict(t.get("job", {}) or {}),
                              list(t.get("success_goals", []) or []),
                              [TaskStep(st["label"], re.compile(st["pattern"])) for st in t.get("steps", []) or []],
                              t.get("source", "site"),
                              float(t["importance"]) if t.get("importance") is not None else None,
                              str(t.get("way_of") or ""))
                      for t in data.get("tasks", [])]
        raw_jobs = data.get("jobs") if data.get("jobs") is not None else hydrate_jobs(data)
        self.jobs: list[JobDef] = [
            JobDef(
                id=str(j["id"]), label=str(j["label"]),
                situation=str(j.get("situation") or ""), motivation=str(j.get("motivation") or ""),
                outcome=str(j.get("outcome") or ""), dimension=str(j.get("dimension") or "functional"),
                importance=float(j["importance"]) if j.get("importance") is not None else None,
                roles=list(j.get("roles") or []), task_ids=list(j.get("task_ids") or []),
                source=str(j.get("source") or "site"),
            )
            for j in raw_jobs
        ]
        # Fixed coordinate axes for behavioural feature vectors so dimensionality never shifts across batches.
        self.role_ids: tuple[str, ...] = tuple(sorted(self.roles))
        self.topics: tuple[str, ...] = tuple(sorted({p.topic for p in self.pages if p.topic}))
        self.task_ids: tuple[str, ...] = tuple(sorted(t.id for t in self.tasks))
        self.job_ids: tuple[str, ...] = tuple(sorted(j.id for j in self.jobs))
        self._validate()

    def _validate(self) -> None:
        tags: list[str] = list(self.roles) + list(self.roles.values()) + list(self.role_nouns.values())
        for p in self.pages:
            tags += [p.topic, *p.roles, *p.needs]
        for r in self.event_rules:
            tags += [*r.roles, *r.needs]
        for t in self.tasks:
            tags += [t.id, t.label, *(str(v) for v in t.job.values()), *(st.label for st in t.steps)]
        for j in self.jobs:
            tags += [j.id, j.label, j.situation, j.motivation, j.outcome]
        tags += list(self.situations.values())
        for sits in self.role_situations.values():
            tags += list(sits.values())
        validate_taxonomy_tags(tags)
        if self.feeling.get("band", 2) <= 1:
            raise ValueError("feeling.band must be greater than 1")
        for p in self.pages:
            if p.stage not in STAGES:
                raise ValueError(f"unknown stage {p.stage!r} for {p.pattern.pattern}")
            unknown = set(p.roles) - set(self.roles)
            if unknown:
                raise ValueError(f"unknown roles {unknown} in {p.pattern.pattern}")
        for r in self.event_rules:
            unknown = set(r.roles) - set(self.roles)
            if unknown:
                raise ValueError(f"unknown roles {unknown} in event_role_signals ({r.type})")
        task_ids = {t.id for t in self.tasks}
        for r, ts in self.role_tasks.items():
            if ts - task_ids:
                raise ValueError(f"unknown tasks {ts - task_ids} for role {r}")
        for j in self.jobs:
            if j.dimension not in DIMENSIONS:
                raise ValueError(f"unknown job dimension {j.dimension!r} for {j.id}")
            unknown_roles = set(j.roles) - set(self.roles)
            if unknown_roles:
                raise ValueError(f"unknown roles {unknown_roles} for job {j.id}")
            unknown_tasks = set(j.task_ids) - task_ids
            if unknown_tasks:
                raise ValueError(f"unknown tasks {unknown_tasks} for job {j.id}")

    @classmethod
    def load(cls, path: str | Path) -> "Taxonomy":
        with open(path) as f:
            return cls(yaml.safe_load(f))

    # ------------------------------------------------------------------ lookups

    def situation(self, channel: str, role: str | None = None) -> str:
        """The "When ..." part of a job statement: the role's own sentence for this channel if it
        has one, else the generic one."""
        return self.role_situations.get(role or "", {}).get(channel) or self.situations.get(channel, "")

    def role_needs(self, role: str | None) -> set[str]:
        """Needs on pages or events that count as evidence for this role."""
        r = role or ""
        return (
            {n for p in self.pages if p.roles.get(r, 0) > 0 for n in p.needs}
            | {n for ev in self.event_rules if ev.roles.get(r, 0) > 0 for n in ev.needs}
        )

    def display_words(self, text: str) -> str:
        """Write known acronyms and brand names the way they are spelled: "cd4 microbeads" -> "CD4 microbeads"."""
        return re.sub(r"[A-Za-z][A-Za-z0-9]*", lambda m: _word(m.group(0), self.words), text)

    def page_name(self, path: str) -> str:
        """A readable name for a page address: its last part without the file ending, in words.
        /products/cd4-microbeads-human.html -> "CD4 microbeads human"; /shop/cart -> "Cart"; / -> "Home page"."""
        parts = [x for x in re.split(r"[/?#]", path or "") if x]
        if not parts:
            return "Home page"
        last = re.sub(r"\.(html?|php|aspx?)$", "", parts[-1])
        if _CATALOG_NO.fullmatch(last):
            # /search/130-123-154: a product catalog number typed into search (or a redirect link)
            return f"Catalog number search: {last}" if "search" in parts[:-1] else f"Catalog number {last}"
        if last == "[phone]" and "search" in parts[:-1]:
            # Older data: before catalog numbers were kept, privacy masking replaced them with [phone]
            return "Catalog number search (number hidden)"
        if last in ("index", "default", "overview") and len(parts) > 1:
            last = parts[-2]
        words = re.sub(r"[-_]+", " ", last).strip() or path
        named = self.display_words(words)
        return named[:1].upper() + named[1:]

    def where_label(self, where: str) -> str:
        """A pain's place in words: "/shop/cart (shop cart and checkout)" -> '“Cart” (shop cart and checkout)'."""
        m = re.match(r"^(/\S*)(?: \((.+)\))?$", where or "")
        if not m:
            return self.display_words(where) if where.startswith("search: ") else where
        name = self.page_name(m.group(1))
        return f"“{name}” ({m.group(2)})" if m.group(2) else f"“{name}”"

    def normalize(self, url: str) -> str:
        """Path without query string and without the locale prefix (e.g. /DE-en)."""
        memo = self.__dict__.setdefault("_norm_memo", {})
        hit = memo.get(url)
        if hit is None:
            path = url.split("?")[0] or "/"
            if self._prefix_re:
                path = self._prefix_re.sub("", path, count=1) or "/"
            hit = memo[url] = path
        return hit

    def goal_page(self, url: str) -> str | None:
        """Goal label for a page URL (memoized per taxonomy)."""
        if not self.goal_pages or not url:
            return None
        memo = self.__dict__.setdefault("_goal_page_memo", {})
        if url in memo:
            return memo[url]
        path = self.normalize(url)
        memo[url] = next((label for rx, label in self.goal_pages if rx.search(path)), None)
        return memo[url]

    def goal(self, e) -> str | None:
        """The key conversion an event reaches, or None. An event counts for one key conversion: the first match."""
        if e.type == "pageview":
            return self.goal_page(e.url) if self.goal_pages and e.url else None
        if e.type == "conversion":
            name = e.props.get("goal")
            if hit := self._key_by_event.get(goalcfg.CONV + str(name)):
                return hit
            if self.key_conversions is None:
                return name or "conversion"
            return None
        return next((label for ev, label in self._key_by_event.items()
                     if not ev.startswith(goalcfg.CONV) and goalcfg.event_matches(e, ev)), None) if self._key_by_event else None

    def goals_reached(self, e) -> frozenset[str]:
        """Every goal whose pages or events fit this event, key conversion or not: what a job's success checks."""
        if e.type != "pageview":
            return frozenset(g.label for g in self.goals if any(goalcfg.event_matches(e, ev) for ev in g.events))
        if not e.url:
            return frozenset()
        memo = self.__dict__.setdefault("_goals_reached_memo", {})
        if e.url not in memo:
            path = self.normalize(e.url)
            memo[e.url] = frozenset(g.label for g in self.goals if any(rx.search(path) for rx in g.pages))
        return memo[e.url]

    def task(self, task_id: str) -> TaskDef | None:
        return next((t for t in self.tasks if t.id == task_id), None)

    def page(self, url: str) -> PageRule | None:
        # Memoised per taxonomy object: the analysis looks up the same few thousand addresses
        # hundreds of thousands of times. A changed rule set builds a new Taxonomy, so no stale hits.
        memo = self.__dict__.setdefault("_page_memo", {})
        if url in memo:
            return memo[url]
        path = self.normalize(url)
        memo[url] = next((rule for rule in self.pages if rule.pattern.search(path)), None)
        return memo[url]

    def page_key(self, url: str) -> str:
        """Normalized path plus topic label, memoized per taxonomy."""
        memo = self.__dict__.setdefault("_page_key_memo", {})
        hit = memo.get(url)
        if hit is None:
            path = self.normalize(url)
            r = self.page(url)
            hit = memo[url] = f"{path} ({r.topic})" if r else path
        return hit

    def task_start_hits(self, url: str) -> int:
        """Bitmask of task indices whose `start` patterns match `url`."""
        memo = self.__dict__.setdefault("_task_start_memo", {})
        hit = memo.get(url)
        if hit is None:
            path = self.normalize(url)
            mask = 0
            for idx, t in enumerate(self.tasks):
                if any(p.search(path) for p in t.start):
                    mask |= 1 << idx
            hit = memo[url] = mask
        return hit

    def task_success_page_hits(self, url: str) -> int:
        """Bitmask of task indices whose `success_pages` patterns match `url`."""
        memo = self.__dict__.setdefault("_task_succ_memo", {})
        hit = memo.get(url)
        if hit is None:
            path = self.normalize(url)
            mask = 0
            for idx, t in enumerate(self.tasks):
                if any(p.search(path) for p in t.success_pages):
                    mask |= 1 << idx
            hit = memo[url] = mask
        return hit

    def event_signals(self, s: Session) -> tuple[dict[str, float], list[str], float]:
        """Role weights, needs, and intent boost from non-pageview events (counted once per rule per session)."""
        if not self.event_rules:
            return {}, [], 0.0
        roles: dict[str, float] = defaultdict(float)
        needs: list[str] = []
        intent = 0.0
        seen: set[int] = set()
        for e in s.events:
            if e.type == "pageview":
                continue
            for idx, rule in enumerate(self.event_rules):
                if idx in seen or not rule.matches(e):
                    continue
                seen.add(idx)
                for r, w in rule.roles.items():
                    roles[r] += w
                needs.extend(rule.needs)
                intent += rule.intent
        return dict(roles), needs, intent

    def role_evidence(self, s: Session) -> dict[str, float]:
        scores: dict[str, float] = defaultdict(float)
        seen = set()
        for e in s.pageviews:
            rule = self.page(e.url)
            if rule and rule.pattern.pattern not in seen:   # count each page type once per session
                seen.add(rule.pattern.pattern)
                for r, w in rule.roles.items():
                    scores[r] += w
        ev_roles, _, _ = self.event_signals(s)
        for r, w in ev_roles.items():
            scores[r] += w
        if s.referrer_domain:
            for dom, sig in self.referrer_roles.items():
                if s.referrer_domain.endswith(dom):
                    for r, w in sig.items():
                        scores[r] += w
        if s.campaign and s.campaign in self.campaign_roles:
            for r, w in self.campaign_roles[s.campaign].items():
                scores[r] += w
        return dict(scores)

    def stages(self, s: Session) -> list[str]:
        """Ordered, de-duplicated (consecutive) stage path of a session."""
        out: list[str] = []
        for e in s.pageviews:
            rule = self.page(e.url)
            if rule and (not out or out[-1] != rule.stage):
                out.append(rule.stage)
        return out
