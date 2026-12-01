from __future__ import annotations

import re
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import yaml

from .model import Session
from .privacy.policy import validate_taxonomy_tags

STAGES = ["awareness", "consideration", "decision", "onboarding", "adoption", "support", "retention"]


@dataclass
class PageRule:
    pattern: re.Pattern
    topic: str
    stage: str
    roles: dict[str, float] = field(default_factory=dict)
    needs: list[str] = field(default_factory=list)


@dataclass
class TaskDef:
    id: str
    label: str
    start: list[re.Pattern]
    success_pages: list[re.Pattern]
    success_events: list[str]
    job: dict[str, str]


class Taxonomy:
    def __init__(self, data: dict[str, Any]):
        self.raw = data
        self.site = data.get("site", {})
        self.roles: dict[str, str] = {k: v.get("label", k) for k, v in data.get("roles", {}).items()}
        self.role_nouns: dict[str, str] = {v.get("label", k): v.get("noun", f"a {v.get('label', k).lower()}")
                                           for k, v in data.get("roles", {}).items()}
        self.key_conversions: set[str] | None = set(data["key_conversions"]) if data.get("key_conversions") else None
        self.referrer_roles: dict[str, dict[str, float]] = data.get("referrer_role_signals", {})
        self.campaign_roles: dict[str, dict[str, float]] = data.get("campaign_role_signals", {})
        self.situations: dict[str, str] = data.get("situations", {})
        self.pages = [PageRule(re.compile(p["pattern"]), p["topic"], p["stage"], p.get("roles", {}),
                               p.get("needs", [])) for p in data.get("pages", [])]
        self.tasks = [TaskDef(t["id"], t["label"], [re.compile(x) for x in t.get("start", [])],
                              [re.compile(x) for x in t.get("success_pages", [])],
                              t.get("success_events", []), t.get("job", {}))
                      for t in data.get("tasks", [])]
        self._validate()

    def _validate(self) -> None:
        tags: list[str] = list(self.roles) + list(self.roles.values())
        for p in self.pages:
            tags += [p.topic, *p.roles, *p.needs]
        for t in self.tasks:
            tags += [t.id, t.label, *t.job.values()]
        validate_taxonomy_tags(tags)
        for p in self.pages:
            if p.stage not in STAGES:
                raise ValueError(f"unknown stage {p.stage!r} for {p.pattern.pattern}")
            unknown = set(p.roles) - set(self.roles)
            if unknown:
                raise ValueError(f"unknown roles {unknown} in {p.pattern.pattern}")

    @classmethod
    def load(cls, path: str | Path) -> "Taxonomy":
        with open(path) as f:
            return cls(yaml.safe_load(f))

    # ------------------------------------------------------------------ lookups

    def page(self, url: str) -> PageRule | None:
        path = url.split("?")[0] or "/"
        for rule in self.pages:
            if rule.pattern.search(path):
                return rule
        return None

    def role_evidence(self, s: Session) -> dict[str, float]:
        scores: dict[str, float] = defaultdict(float)
        seen = set()
        for e in s.pageviews:
            rule = self.page(e.url)
            if rule and rule.pattern.pattern not in seen:   # count each page type once per session
                seen.add(rule.pattern.pattern)
                for r, w in rule.roles.items():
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
