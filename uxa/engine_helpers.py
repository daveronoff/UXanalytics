"""Standalone analysis annotation, scheduling, and assumption-register helpers for Engine."""
from __future__ import annotations

import os
import threading
import time
from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Iterable, Optional

from .analysis.confidence import CAUSE_CAP, SIGNAL_RELIABILITY, claim
from .analysis.personas import core as core_rows
from .analysis.profiles import Profile
from .taxonomy import Taxonomy


# ---------------------------------------------------------------------- helpers

def _annotate(view: dict, has_clicks: bool) -> None:
    """Attach evidence labels to tasks, jobs, pains, journey stages and trend links."""
    for t in [*view["tasks"], *view.get("jobs", ())]:
        t["claims"] = {
            "success": claim("derived", 0.7, why="A task counts as attempted when someone opens one of its start pages, "
                                                 "and as successful when its success page or key event follows in the same visit.",
                             validate="Check the task rules in taxonomy.yaml with the product team."),
            "job": claim("assumption", 0.4 + min(0.2, t["visitors"] / 2000),
                         why="The job statement, including its situation, is a hypothesis written for this task.",
                         validate="Jobs-to-be-done interviews.", improve_with=["survey"]),
            "importance": claim("assumption", 0.4 if t.get("importance_source") == "team" else 0.2,
                                why=("Rated by your team in Setup › Tasks: how much this job matters to the people who do it."
                                     if t.get("importance_source") == "team" else
                                     "Not rated yet, so it sits in the middle of the scale (5 of 10). Rate it in Setup › Tasks."),
                                validate="Ask people who do the job how important it is to them, in a survey or interviews.",
                                improve_with=["survey"]),
        }
    for p in view["pains"]:
        rel = SIGNAL_RELIABILITY.get(p["signal"], 0.5)
        how = "measured by Mouseflow" if p["basis"] == "measured" else f"derived from GA4: {p.get('rule') or 'rule'}"
        p["claims"] = {
            "signal": claim(p["basis"], rel, why=f"The signal is {how}."),
            "cause": claim("assumption", min(CAUSE_CAP, rel), why="Why people struggle here is our interpretation of the signal.",
                           validate="Watch 5 session recordings or run a quick usability test on this page.",
                           improve_with=["mouseflow", "support"]),
        }
    feel = 0.65 if has_clicks else 0.4
    for st in view["journey_map"]["stages"]:
        st["claims"] = {"feeling": claim("assumption", feel,
                                         why=("Share of visitors who struggled in this stage (hit friction weighing at least one rage click), "
                                              "compared with the site average. "
                                              + ("Based on click-level friction (Mouseflow) and GA4 behaviour per page." if has_clicks else
                                                 "Based only on indirect GA4 signals (going back, unsent forms, reworded searches). "
                                                 "Connect a session analytics tool to measure friction directly.")),
                                         validate="Usability test of this stage with 5 people.", improve_with=["mouseflow"]),
                        "stage": claim("derived", 0.7, why="Pages are assigned to stages in taxonomy.yaml.")}
    for p in view["trends"]["pains"]:
        if p.get("linked_event"):
            ratio = p["linked_event"]["ratio"]
            p["linked_event"]["claim"] = claim(
                "assumption", 0.45 + (0.15 if ratio > 2 or ratio < 0.5 else 0),
                why=f"Before this event {round(100 * p['linked_event']['before'])}% of visitors on the page hit the problem, "
                    f"afterwards {round(100 * p['linked_event']['after'])}% (z = {p['linked_event']['z']}). "
                    "Timing matches; cause is not proven.",
                validate="Compare with release notes or run an A/B check.")
    view["needs"]["claim"] = claim(
        "derived" if view["needs"].get("content_gaps_basis") == "derived" else "measured",
        0.55 if view["needs"].get("content_gaps_basis") == "derived" else 0.85,
        why=("GA4 does not record search result counts. A search counts as a gap when at least half of the people "
             "who used it reworded it within a minute or left the site." if view["needs"].get("content_gaps_basis") == "derived"
             else "Searches that returned no results."),
        improve_with=["search_console"])


def _estimate_demographics(members: Iterable[Profile], demo: dict, k: int) -> Optional[dict]:
    """Mix Google's per-page age/gender by how often this group views each page."""
    views: Counter = Counter()
    for p in members:
        for s in p.sessions:
            for e in s.pageviews:
                views[e.url.split("?")[0]] += 1
    out = {}
    for dim in ("gender", "age"):
        mix: Counter = Counter()
        weight = 0
        for path, n in views.items():
            dist = demo["pages"].get(path, {}).get(dim)
            total = sum(dist.values()) if dist else 0
            if total >= k:
                weight += n
                for val, c in dist.items():
                    mix[val] += n * c / total
        if weight:
            out[dim] = [{"label": v, "share": round(c / weight, 3)} for v, c in mix.most_common()]
    if not out:
        return None
    out["claim"] = claim("assumption", 0.35, why="Estimated from Google's age and gender for the pages this group reads. "
                                                 "Google only knows about half of visitors, and page audiences overlap.",
                         validate="Ask in an optional survey.", improve_with=["survey"])
    return out


def _next_run(hhmm: str, now: Optional[datetime] = None) -> datetime:
    """Next local occurrence of HH:MM after `now` (default: the current time)."""
    h, m = (int(x) for x in hhmm.split(":"))
    now = now or datetime.now().astimezone()
    nxt = now.replace(hour=h, minute=m, second=0, microsecond=0)
    return nxt if nxt > now else nxt + timedelta(days=1)


def _public_url() -> str:
    """Where the app is reachable, for links in alerts: UXA_PUBLIC_URL, or Railway's public domain."""
    url = os.environ.get("UXA_PUBLIC_URL") or ""
    if not url and os.environ.get("RAILWAY_PUBLIC_DOMAIN"):
        url = "https://" + os.environ["RAILWAY_PUBLIC_DOMAIN"]
    return url


def start_daily_sync(engine: "Engine") -> Optional[threading.Thread]:
    """Background thread that runs engine.run_sync() once a day at UXA_SYNC_TIME (local time).
    Disable with UXA_DAILY_SYNC=0, e.g. when a cron job runs `python -m uxa sync` instead."""
    if os.environ.get("UXA_DAILY_SYNC", "1") != "1":
        return None
    hhmm = os.environ.get("UXA_SYNC_TIME", "06:30")

    def loop() -> None:
        while True:
            wait = (_next_run(hhmm) - datetime.now().astimezone()).total_seconds()
            time.sleep(max(1.0, min(wait, 3600)))     # wake at least hourly; survives sleep/clock changes
            if (_next_run(hhmm) - datetime.now().astimezone()).total_seconds() > 23.9 * 3600:
                engine.run_sync("schedule")

    t = threading.Thread(target=loop, name="uxa-daily-sync", daemon=True)
    t.start()
    return t


def _persona_groups(personas: list[dict]) -> list[dict]:
    groups: dict[str, dict] = {}
    for p in personas:
        g = groups.setdefault(p["group"]["id"], {**p["group"], "personas": [], "visitors": 0, "share": 0.0})
        g["personas"].append(p["id"])
        g["visitors"] += p["visitors"]
        g["share"] = round(g["share"] + p["share"], 3)
    return sorted(groups.values(), key=lambda g: g["color"])


def _assumption_register(r: dict, has_clicks: bool) -> list[dict]:
    """Every interpretation the dashboard makes, with its confidence and how to check it."""
    out: list[dict] = []

    def add(area: str, subject: str, subject_id: Optional[str], text: str, c: dict) -> None:
        out.append({"id": f"a{len(out) + 1}", "area": area, "subject": subject, "persona": subject_id,
                    "claim": text, **c})

    for p in r["personas"]:
        c = p["claims"]
        who = f"{p['alias']}, {p['title']}"
        add("persona", who, p["id"], f"This behaviour group is “{p['name']}” ({p['role'] or 'unknown role'}).", c["identity"])
        add("persona", who, p["id"], f"In purchases, {p['alias']} mostly acts as "
            f"{next((v['label'] for v in p['who']['buying_role']['values']), 'unknown')}.", c["buying_role"])
        if p["jobs"]:
            add("job", who, p["id"], p["jobs"][0], c["jobs"])
        if own_needs := core_rows(p["needs"]["content_needs"]):
            add("need", who, p["id"], f"{p['alias']} needs to " + "; ".join(n["label"] for n in own_needs[:3]) + ".",
                c["needs"])
        if p.get("demographics_estimate") and p["demographics_estimate"].get("age"):
            d = p["demographics_estimate"]
            add("demographics", who, p["id"], f"Most likely aged {d['age'][0]['label']}"
                + (f", {d['gender'][0]['label']} slightly more often" if d.get("gender") else "") + ".", d["claim"])
    for p in r["personas"]:
        if p.get("draft"):
            d = p["draft"]
            add("persona", f"{p['alias']}, {p['title']}", p["id"],
                f"Draft: this group could be “{d['alias']}, {d['title']}”. {d.get('summary', '')}",
                claim("assumption", 0.25, why=f"Drafted by {d['drafted_by']} from the group's aggregated behaviour. "
                                              "Not reviewed by a person yet.",
                      validate=d.get("validate", ""), improve_with=["persona_cards", "survey"]))
    for h in r["unsupported_hypotheses"]:
        add("persona", f"{h['alias']}, {h['title']}", None,
            f"Hypothesis “{h['title']}” is not supported as a separate group"
            + (f": its behaviour overlaps with {h['overlaps_with']} (fit {h['best_fit']:.2f}), who fits that group better."
               if h.get("overlaps_with") else f" (best fit {h['best_fit']:.2f})."),
            claim("assumption", 0.2, why=h.get("rationale") or "", validate=h.get("validate") or "",
                  improve_with=["persona_cards", "crm"]))
    for st in r["journey_map"]["stages"]:
        add("journey", st["stage"].capitalize(), None, f"The {st['stage']} stage feels {st['feeling']}.", st["claims"]["feeling"])
    for p in r["pains"][:6]:
        add("pain", p["where"], None, p["statement"], p["claims"]["cause"])
    for p in r["trends"]["pains"]:
        ev = p.get("linked_event")
        if ev and ev.get("claim"):
            add("trend", p["where"], None, f"The change in “{p['signal_label'].split(' (')[0].lower()}” is related to "
                f"“{ev['label']}”.", ev["claim"])
    if r["needs"].get("content_gaps"):
        add("need", "Site search", None, "People don't find what they search for: "
            + ", ".join(f"“{g['query']}”" for g in r["needs"]["content_gaps"][:4]) + ".", r["needs"]["claim"])
    if r["tasks"]:
        add("job", "All tasks", None, "Task attempts and success follow the rules defined per task.", r["tasks"][0]["claims"]["success"])
    order = {"low": 0, "medium": 1, "high": 2}
    return sorted(out, key=lambda a: (order.get(a.get("confidence"), 3), a["area"]))
