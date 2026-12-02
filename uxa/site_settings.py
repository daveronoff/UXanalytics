"""Site settings the team edits in the app (Goals, Page mapping), stored next to the data.

taxonomy.yaml stays the site's starting point. What is changed in the app is kept as overrides in
the store (key "site_settings") and laid over the file whenever the taxonomy is built:

  key_conversions   which conversion events count as a goal (replaces the file's list when set)
  goal_pages        goals reached by visiting a page: [{pattern, label}]
  custom_pages      page rules added in the app: [{pattern, topic, stage}]; they come before the
                    file's rules, so they win when both match
  feeling           "How it feels" tuning: {struggle_at, band, floor}

Nothing here is about individual visitors: counts below k are not shown.
"""
from __future__ import annotations

import copy
import re
from collections import Counter, defaultdict
from typing import Any
from urllib.parse import urlsplit

import yaml

from .model import Session
from .taxonomy import STAGES, Taxonomy

KEY = "site_settings"
MAX_RULES = 300
MAX_PATTERN = 300


class SettingsError(ValueError):
    pass


def load_base(path: str) -> dict:
    with open(path) as f:
        return yaml.safe_load(f)


def merge(base: dict, ov: dict | None) -> dict:
    """The taxonomy data with the app's overrides applied."""
    data = copy.deepcopy(base)
    ov = ov or {}
    if ov.get("key_conversions") is not None:
        data["key_conversions"] = list(ov["key_conversions"])
    if ov.get("goal_pages") is not None:
        data["goal_pages"] = [dict(g) for g in ov["goal_pages"]]
    if ov.get("custom_pages"):
        data["pages"] = [{**r, "source": "custom"} for r in ov["custom_pages"]] + list(data.get("pages", []))
    if ov.get("feeling"):
        data["feeling"] = {**(data.get("feeling") or {}), **ov["feeling"]}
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


def clean(ov: dict) -> dict:
    """Validate and normalise overrides sent by the app. Raises SettingsError with a readable message."""
    out: dict[str, Any] = {}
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
            gp.append({"pattern": _pattern(g.get("pattern"), f"Page goal {i + 1}"), "label": label or str(g.get("pattern"))})
        if len(gp) > MAX_RULES:
            raise SettingsError(f"At most {MAX_RULES} page goals.")
        out["goal_pages"] = gp
    if "custom_pages" in ov:
        rules = []
        for i, r in enumerate(ov["custom_pages"] or []):
            topic = str(r.get("topic") or "").strip()[:80]
            if not topic:
                raise SettingsError(f"Rule {i + 1}: give the pages a topic, such as “product page”.")
            if r.get("stage") not in STAGES:
                raise SettingsError(f"Rule {i + 1}: choose a journey stage.")
            rules.append({"pattern": _pattern(r.get("pattern"), f"Rule {i + 1}"), "topic": topic, "stage": r["stage"]})
        if len(rules) > MAX_RULES:
            raise SettingsError(f"At most {MAX_RULES} custom rules.")
        out["custom_pages"] = rules
    if "feeling" in ov:
        f = ov["feeling"] or {}
        try:
            fe = {k: float(f[k]) for k in ("struggle_at", "band", "floor") if f.get(k) is not None}
        except (TypeError, ValueError):
            raise SettingsError("The “How it feels” settings must be numbers.")
        if fe.get("band", 2) <= 1 or fe.get("band", 2) > 4:
            raise SettingsError("“Clearly different” must be between 1% and 300%.")
        if not 0.1 <= fe.get("struggle_at", 1) <= 10:
            raise SettingsError("The struggle threshold must be between 0.1 and 10.")
        if not 0 <= fe.get("floor", 0) <= 0.5:
            raise SettingsError("The minimum share must be between 0% and 50%.")
        out["feeling"] = fe
    return out


def build(base: dict, ov: dict | None) -> Taxonomy:
    try:
        return Taxonomy(merge(base, ov))
    except (ValueError, re.error) as e:   # e.g. a topic the privacy check rejects
        raise SettingsError(str(e))


# ------------------------------------------------------------------ what the settings pages show

def rule_dict(r, i: int) -> dict:
    return {"index": i, "pattern": r.pattern.pattern, "topic": r.topic, "stage": r.stage, "source": r.source}


def goals_view(sessions: list[Session], tax: Taxonomy, base: dict, ov: dict, k: int) -> dict:
    """Conversion events seen in the data (visitors per event) and the configured goals."""
    vis: dict[str, set] = defaultdict(set)
    page_vis: dict[str, set] = defaultdict(set)
    for s in sessions:
        for e in s.events:
            if e.type == "conversion":
                vis[e.props.get("goal") or "conversion"].add(s.visitor_id)
            elif e.type == "pageview" and tax.goal_pages and e.url:
                g = tax.goal(e)
                if g:
                    page_vis[g].add(s.visitor_id)
    selected = tax.key_conversions
    names = sorted(set(vis) | set(selected or ()), key=lambda n: (-len(vis.get(n, ())), n))
    count = lambda v: len(v) if len(v) >= k else None   # noqa: E731  (below k: not shown)
    return {
        "events": [{"name": n, "visitors": count(vis.get(n, set())), "seen": n in vis,
                    "selected": selected is None or n in selected} for n in names],
        "all_events_count": selected is None,
        "goal_pages": [{"pattern": rx.pattern, "label": label, "visitors": count(page_vis.get(label, set()))}
                       for rx, label in tax.goal_pages],
        "defaults": {"key_conversions": base.get("key_conversions"), "goal_pages": base.get("goal_pages", [])},
        "customised": any(key in ov for key in ("key_conversions", "goal_pages")),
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
