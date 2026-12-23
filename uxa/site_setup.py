"""Setting up a site with any AI assistant: one template file, a prompt, and a check of the result."""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

import yaml

from .site_setup_prompts import TEMPLATE, build_prompt, followup_prompt
from .site_setup_sitemap import (
    MAX_BYTES,
    MAX_SITEMAPS,
    MAX_URLS,
    PROMPT_PAGES,
    SetupError,
    _get,
    _locs,
    fetch_sitemap,
    load_paths,
    parse_page_list,
    sample_paths,
    save_paths,
    section_summary,
    to_paths,
)
from .jtbd import expand_jobs
from .taxonomy import STAGES, Taxonomy

VERSIONS = "versions"
CHANNELS = ("organic", "paid", "social", "referral", "email", "direct", "ai_assistant", "developer_community")
DIMENSIONS = ("functional", "emotional", "social")


# ------------------------------------------------------------------ checking a filled-in file

def _extract_yaml(text: str) -> str:
    """The YAML inside an AI answer: the ```yaml block if there is one, else the whole text."""
    m = re.search(r"```(?:ya?ml)?[ \t]*\n(.*?)```", text or "", re.S)
    return m.group(1) if m else (text or "")


def _rx(p: Any, where: str, errors: list[str]) -> Optional[re.Pattern]:
    if not isinstance(p, str) or not p.strip():
        errors.append(f"{where}: the pattern is empty.")
        return None
    try:
        return re.compile(p)
    except re.error as e:
        errors.append(f"{where}: the pattern “{p[:80]}” isn't a valid regular expression ({e}).")
        return None


def _list(v) -> list:
    return v if isinstance(v, list) else ([] if v is None else [v])


def check(text: str, paths: list[str]) -> dict:
    """Check a filled-in setup file. Returns {ok, errors, warnings, stats, topics, unmatched, data}:
    errors stop the file from being used; warnings are worth fixing but don't."""
    errors: list[str] = []
    warnings: list[str] = []
    body = _extract_yaml(text)
    if not body.strip():
        return {"ok": False, "errors": ["The file is empty."], "warnings": [], "topics": [], "unmatched": {"count": 0, "examples": []}}
    try:
        data = yaml.safe_load(body)
    except yaml.YAMLError as e:
        mark = getattr(e, "problem_mark", None)
        where = f" in line {mark.line + 1}" if mark else ""
        problem = getattr(e, "problem", None) or str(e).splitlines()[0]
        return {"ok": False, "errors": [f"The file isn't valid YAML{where}: {problem}. Often a value with a colon or a "
                                        f"quote needs quotes around it, or the indentation is off."],
                "warnings": [], "topics": [], "unmatched": {"count": 0, "examples": []}}
    if not isinstance(data, dict):
        return {"ok": False, "errors": ["The file should start with “site:”, “roles:” and the other sections of the template."],
                "warnings": [], "topics": [], "unmatched": {"count": 0, "examples": []}}

    original, data = data, expand_jobs(data)
    site = data.get("site") if isinstance(data.get("site"), dict) else {}
    if not site.get("name"):
        errors.append("site: give the site a name.")
    if site.get("locale_prefix"):
        _rx(site["locale_prefix"], "site › locale_prefix", errors)

    roles = data.get("roles") if isinstance(data.get("roles"), dict) else {}
    if not roles:
        errors.append("roles: describe at least one role.")
    for rid, r in roles.items():
        if not isinstance(r, dict) or not r.get("label"):
            errors.append(f"roles › {rid}: give the role a label.")
    role_ids = set(roles)

    pages = _list(data.get("pages"))
    if not pages:
        errors.append("pages: add page rules, or the app can't tell what any page is about.")
    rules: list[tuple[re.Pattern, str, str]] = []
    for i, p in enumerate(pages, 1):
        if not isinstance(p, dict):
            errors.append(f"pages › rule {i}: write it as {{pattern: ..., topic: ..., stage: ...}}.")
            continue
        where = f"pages › rule {i} ({p.get('topic') or 'no topic'})"
        rx = _rx(p.get("pattern"), where, errors)
        if not p.get("topic"):
            errors.append(f"{where}: give it a topic.")
        if p.get("stage") not in STAGES:
            errors.append(f"{where}: the stage “{p.get('stage')}” isn't one of {', '.join(STAGES)}.")
        unknown = set((p.get("roles") or {})) - role_ids
        if unknown:
            errors.append(f"{where}: the role{'s' if len(unknown) > 1 else ''} {', '.join(sorted(unknown))} "
                          f"{'are' if len(unknown) > 1 else 'is'} not defined under roles.")
        for r, w in (p.get("roles") or {}).items():
            if not isinstance(w, (int, float)):
                errors.append(f"{where}: the weight of {r} should be a number, such as 1 or 2.5.")
        if rx is not None and p.get("topic"):
            rules.append((rx, str(p["topic"]), str(p.get("stage"))))
    topics = {t for _, t, _ in rules}

    goal_labels = set(_list(data.get("key_conversions")))
    for i, g in enumerate(_list(data.get("goals")), 1):
        if not isinstance(g, dict) or not g.get("label"):
            errors.append(f"goals › {i}: write it as {{label: ..., key: true, pages: [...], events: [...]}}.")
            continue
        where = f"goals › {g['label']}"
        if g["label"] in goal_labels:
            errors.append(f"{where}: the name is used twice.")
        goal_labels.add(g["label"])
        if not (_list(g.get("pages")) or _list(g.get("events"))):
            errors.append(f"{where}: add a page or an event that reaches it.")
        for p in _list(g.get("pages")):
            _rx(p, f"{where} › pages", errors)
    for i, g in enumerate(_list(data.get("goal_pages")), 1):
        if not isinstance(g, dict):
            errors.append(f"goal_pages › {i}: write it as {{pattern: ..., label: ...}}.")
            continue
        _rx(g.get("pattern"), f"goal_pages › {i} ({g.get('label') or 'no label'})", errors)
        goal_labels.add(g.get("label") or g.get("pattern"))

    tasks = _list(data.get("tasks"))
    word = "tasks" if _list(original.get("tasks")) else "jobs"      # jobs may also be written as tasks (older files)
    ends = "success_goals, success_events or success_pages" if word == "tasks" else "goals"
    if not tasks:
        warnings.append("jobs: no jobs yet, so Jobs to be done stays empty.")
    task_ids: set[str] = set()
    for i, t in enumerate(tasks, 1):
        if not isinstance(t, dict):
            errors.append(f"{word} › {i}: write each one with id, label, start and the goals that finish it.")
            continue
        tid = t.get("id")
        where = f"{word} › {tid or i}"
        if not tid or not re.fullmatch(r"[a-z0-9_]+", str(tid)):
            errors.append(f"{where}: give it an id in lower_case_with_underscores.")
        elif tid in task_ids:
            errors.append(f"{where}: the id is used twice.")
        task_ids.add(str(tid))
        if not t.get("label"):
            errors.append(f"{where}: give it a label.")
        starts = _list(t.get("start"))
        if not starts:
            errors.append(f"{where}: add at least one start pattern.")
        for p in starts:
            _rx(p, f"{where} › start", errors)
        for p in _list(t.get("success_pages")):
            _rx(p, f"{where} › success_pages", errors)
        for st in _list(t.get("steps")):
            if not isinstance(st, dict) or not st.get("label"):
                errors.append(f"{where} › steps: write each step as {{label: ..., pattern: ...}}.")
            else:
                _rx(st.get("pattern"), f"{where} › step “{st['label']}”", errors)
        if not (t.get("success_pages") or t.get("success_events") or t.get("success_goals")):
            errors.append(f"{where}: add what finishes it ({ends}).")
        for g in _list(t.get("success_goals")):
            if g not in goal_labels:
                errors.append(f"{where}: the goal “{g}” is neither a goal nor a key conversion.")
        imp = t.get("importance")
        if imp is not None and (not isinstance(imp, (int, float)) or not 1 <= imp <= 10):
            errors.append(f"{where}: importance should be a number from 1 to 10.")
        dim = (t.get("job") or {}).get("dimension") if isinstance(t.get("job"), dict) else None
        if dim and dim not in DIMENSIONS:
            warnings.append(f"{where}: the job's dimension “{dim}” isn't functional, emotional or social.")

    for rid, r in roles.items():
        if isinstance(r, dict):
            unknown = set(_list(r.get("tasks"))) - task_ids
            if unknown:
                errors.append(f"roles › {rid}: the job{'s' if len(unknown) > 1 else ''} {', '.join(sorted(unknown))} "
                              f"{'are' if len(unknown) > 1 else 'is'} not defined under {word}.")

    groups = data.get("role_groups") if isinstance(data.get("role_groups"), dict) else {}
    grouped = set()
    for gid, g in groups.items():
        if not isinstance(g, dict) or not g.get("label"):
            errors.append(f"role_groups › {gid}: give the group a label.")
            continue
        if g.get("color") not in (1, 2, 3, 4):
            warnings.append(f"role_groups › {gid}: color should be 1, 2, 3 or 4; 1 is used.")
        unknown = set(_list(g.get("roles"))) - role_ids
        if unknown:
            errors.append(f"role_groups › {gid}: {', '.join(sorted(unknown))} is not defined under roles.")
        grouped |= set(_list(g.get("roles")))
    if roles and groups and role_ids - grouped:
        warnings.append(f"role_groups: {', '.join(sorted(role_ids - grouped))} belong{'s' if len(role_ids - grouped) == 1 else ''} "
                        f"to no group; they are put into “Other visitors”.")

    for g, names in (data.get("topic_groups") or {}).items() if isinstance(data.get("topic_groups"), dict) else []:
        unknown = set(_list(names)) - topics
        if unknown:
            warnings.append(f"topic_groups › {g}: {', '.join(sorted(unknown)[:4])} {'is' if len(unknown) == 1 else 'are'} "
                            f"not a topic under pages and {'is' if len(unknown) == 1 else 'are'} ignored.")

    personas = _list(data.get("personas"))
    if not personas:
        warnings.append("personas: no persona hypotheses. The app still finds visitor groups and drafts personas for them.")
    pids = set()
    for i, h in enumerate(personas, 1):
        if not isinstance(h, dict):
            errors.append(f"personas › {i}: write each persona with id, alias, title, role, jobs and topics.")
            continue
        where = f"personas › {h.get('alias') or h.get('id') or i}"
        for k in ("id", "alias", "title"):
            if not h.get(k):
                errors.append(f"{where}: {k} is missing.")
        if h.get("id") in pids:
            errors.append(f"{where}: the id is used twice.")
        pids.add(h.get("id"))
        if h.get("role") and h["role"] not in role_ids:
            errors.append(f"{where}: the role “{h['role']}” is not defined under roles.")
        unknown = set(_list(h.get("tasks"))) - task_ids
        if unknown:
            errors.append(f"{where}: the job{'s' if len(unknown) > 1 else ''} {', '.join(sorted(unknown))} "
                          f"{'are' if len(unknown) > 1 else 'is'} not defined under {word}.")
        if not isinstance(h.get("topics") or {}, dict):
            errors.append(f"{where}: write topics as {{topic name: weight}}.")
        else:
            unknown = set(h.get("topics") or {}) - topics
            if unknown:
                warnings.append(f"{where}: {', '.join(sorted(unknown)[:3])} {'is' if len(unknown) == 1 else 'are'} not a topic "
                                f"under pages, so {'it is' if len(unknown) == 1 else 'they are'} ignored when matching.")

    # how the rules cover the site's pages
    prefix = None
    if site.get("locale_prefix"):
        try:
            prefix = re.compile(site["locale_prefix"])
        except re.error:
            prefix = None
    per_topic: dict[str, list[str]] = defaultdict(list)
    unmatched: list[str] = []
    for path in paths:
        p = prefix.sub("", path, count=1) or "/" if prefix else path
        hit = next((t for rx, t, _ in rules if rx.search(p)), None)
        if hit is None:
            unmatched.append(path)
        else:
            per_topic[hit].append(path)
    stage_of = {}
    for _, t, st in rules:
        stage_of.setdefault(t, st)
    topic_rows = [{"topic": t, "stage": stage_of.get(t), "pages": len(per_topic.get(t, [])), "examples": per_topic.get(t, [])[:3]}
                  for t in dict.fromkeys(t for _, t, _ in rules)]
    covered = (len(paths) - len(unmatched)) / len(paths) if paths else None
    if paths:
        empty = [r["topic"] for r in topic_rows if not r["pages"] and r["topic"] not in ("home", "site search")]
        if covered is not None and covered < 0.8:
            warnings.append(f"Only {covered:.0%} of the sitemap's pages match a page rule. Add rules for the pages listed "
                            f"under “No topic”, or use the follow-up prompt.")
        if len(empty) > max(3, len(topic_rows) // 3):
            warnings.append(f"{len(empty)} topics match no page in the sitemap. Check their patterns, or ignore this for "
                            f"pages the sitemap leaves out (cart, account, search).")

    out_data = None
    if not errors:
        try:
            tax_data, _ = split(data)
            Taxonomy(tax_data)
            out_data = original
        except ValueError as e:
            msg = str(e)
            if "special-category" in msg:
                msg = ("Some words would describe people by health, religion, ethnicity, political views, sexual orientation "
                       "or union membership, which this app never infers (GDPR). Rename them: " + msg.split("Taxonomy tags ")[-1].split(" would")[0])
            errors.append(msg)
        except Exception as e:     # anything else the analysis would trip over
            errors.append(f"The app couldn't use the file: {type(e).__name__}: {str(e)[:200]}")

    return {"ok": not errors, "errors": errors, "warnings": warnings,
            "stats": {"roles": len(roles), "topics": len(topics), "rules": len(pages), "tasks": len(tasks),
                      "personas": len(personas), "goals": len(_list(data.get("goals"))) or len(_list(data.get("goal_pages"))),
                      "pages": len(paths), "covered": round(covered, 3) if covered is not None else None},
            "topics": topic_rows, "unmatched": {"count": len(unmatched), "examples": unmatched[:40]},
            "data": out_data}


# ------------------------------------------------------------------ files on disk

def split(data: dict) -> tuple[dict, dict]:
    """The one setup file as the app's two files: taxonomy.yaml and personas.yaml."""
    tax = {k: v for k, v in data.items() if k != "personas"}
    roles = list((tax.get("roles") or {}).keys())
    groups = dict(tax.get("role_groups") or {})
    grouped = {r for g in groups.values() if isinstance(g, dict) for r in _list(g.get("roles"))}
    rest = [r for r in roles if r not in grouped]
    if rest:
        if "other" in groups:
            groups["other"] = {**groups["other"], "roles": _list(groups["other"].get("roles")) + rest}
        else:
            groups["other"] = {"label": "Other visitors", "color": 4, "icon": "users", "roles": rest}
    for g in groups.values():
        if isinstance(g, dict) and g.get("color") not in (1, 2, 3, 4):
            g["color"] = 1
    tax["role_groups"] = groups
    hyps = [{k: v for k, v in h.items()} for h in _list(data.get("personas")) if isinstance(h, dict)]
    return tax, {"hypotheses": hyps}


def combine(site_dir: Path) -> str:
    """A site's current files as one setup file, for download and editing."""
    tax = yaml.safe_load((site_dir / "taxonomy.yaml").read_text(encoding="utf-8")) or {}
    personas = []
    if (site_dir / "personas.yaml").exists():
        personas = (yaml.safe_load((site_dir / "personas.yaml").read_text(encoding="utf-8")) or {}).get("hypotheses", [])
    head = ("# UX Analytics: site setup file (the rules for every section are in the template under Setup › Sites).\n"
            f"# Exported {datetime.now(timezone.utc).date().isoformat()}. Edit it and upload it again to change the site.\n\n")
    return head + yaml.safe_dump({**tax, "personas": personas}, sort_keys=False, allow_unicode=True, width=120)


def write(site_dir: Path, data: dict) -> None:
    tax, personas = split(data)
    note = "# Written by UX Analytics from the site setup file. Change it there (Setup › Sites) and upload it again.\n"
    (site_dir / "taxonomy.yaml").write_text(note + yaml.safe_dump(tax, sort_keys=False, allow_unicode=True, width=120), encoding="utf-8")
    (site_dir / "personas.yaml").write_text(note + yaml.safe_dump(personas, sort_keys=False, allow_unicode=True, width=120), encoding="utf-8")


def versions(site_dir: Path) -> list[dict]:
    p = site_dir / VERSIONS / "index.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else []


def save_version(site_dir: Path, text: str, by: str, note: str, stats: dict) -> dict:
    d = site_dir / VERSIONS
    d.mkdir(exist_ok=True)
    index = versions(site_dir)
    n = max((v["n"] for v in index), default=0) + 1
    (d / f"v{n:03d}.yaml").write_text(_extract_yaml(text), encoding="utf-8")
    entry = {"n": n, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "by": by, "note": note[:200],
             "stats": {k: stats.get(k) for k in ("roles", "topics", "tasks", "personas", "covered")}}
    (d / "index.json").write_text(json.dumps([entry] + index, indent=2), encoding="utf-8")
    return entry


def read_version(site_dir: Path, n: int) -> str:
    p = site_dir / VERSIONS / f"v{int(n):03d}.yaml"
    if not p.exists():
        raise SetupError(f"There is no version {n}.")
    return p.read_text(encoding="utf-8")



def unmatched_from_visits(engine, days: int = 30, top: int = 300) -> list[tuple[str, int]]:
    """Visited pages no page rule covers, with their number of visits in the last `days` days."""
    from datetime import timedelta
    since = engine.clock() - timedelta(days=days)
    tax, c = engine.taxonomy, Counter()
    for s in engine._iter_sessions(since=since):
        for path in {tax.normalize(e.url) for e in s.pageviews if e.url and tax.page(e.url) is None}:
            c[path] += 1
    return c.most_common(top)
