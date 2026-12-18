"""Downloads: the tables behind each section as CSV, for the chosen period and persona.

Everything exported is what the app shows: cohort-level, k-anonymous numbers. Each table starts
with its title on a line of its own, followed by its header row; tables are separated by an empty
line, so a spreadsheet opens the file as one sheet with the tables one under the other.
"""
from __future__ import annotations

import csv
import io
from typing import Any, Callable, Iterable, Optional

Table = tuple[str, list[str], list[list[Any]]]
SECTIONS = ("overview", "personas", "journeys", "jobs", "pains", "trends", "marketing")


def _pct(x: Optional[float]) -> Optional[float]:
    return None if x is None else round(100 * x, 1)


def _scope(r: dict, persona: Optional[str]) -> dict:
    if persona and persona != "all":
        if persona.startswith("group:"):
            gid = persona.split(":", 1)[1]
            g = next((x for x in r.get("groups", []) if x["id"] == gid), None)
            if g is None:
                raise KeyError(persona)
            return {**r, **{k: g[k] for k in ("tasks", "pains", "needs", "journey_map", "metrics", "trends", "insights",
                                              "marketing", "who") if k in g}, "journeys": g.get("journey", r["journeys"]),
                    "_group": g}
        # a dormant persona has no journey or task view of its own: only the personas table lists it
        p = next((x for x in r["personas"] if x["id"] == persona or x["alias"].lower() == persona.lower()), None)
        if p is None:
            raise KeyError(persona)
        return {**r, **{k: p[k] for k in ("tasks", "pains", "needs", "journey_map", "metrics", "trends", "insights",
                                          "marketing", "who") if k in p}, "journeys": p.get("journey", r["journeys"]),
                "_persona": p}
    return r


def _overview(r: dict) -> list[Table]:
    per = r["trends"]["periods"]
    c, pv = per.get("current") or {}, per.get("previous") or {}
    rows = [[label, fmt(c.get(key)), fmt(pv.get(key))] for label, key, fmt in (
        ("Visitors", "visitors", lambda x: x),
        ("Key conversion rate (%)", "conversion_rate", _pct),
        ("Task success rate (%)", "task_success_rate", _pct),
        ("Friction signals per visit", "friction_per_session", lambda x: x),
        ("Pages per visit", "pages_per_session", lambda x: x))]
    out = [("Key numbers", ["Metric", r["period"]["label"], r["period"]["previous"]["label"]], rows)]
    groups = {g["id"]: g["label"] for g in r["insights"]["groups"]}
    out.append(("What changed and why", ["Group", "Finding", "Detail", "Evidence"],
                [[groups.get(i["group"], i["group"]), i["title"], i["text"], i["basis"]] for i in r["insights"]["items"]]))
    out += _who(r)
    return out


def _who(r: dict) -> list[Table]:
    rows = []
    for dim, label in (("role", "Job role"), ("buying_role", "Role in the purchase"), ("channel", "First-touch channel"),
                       ("device", "Device"), ("country", "Country")):
        for v in (r.get("who", {}).get(dim) or {}).get("values", []):
            rows.append([label, v["label"], v.get("visitors"), _pct(v.get("share"))])
    return [("Who they are", ["Dimension", "Value", "Visitors", "Share (%)"], rows)] if rows else []


def _personas(r: dict) -> list[Table]:
    """Every persona of the period, active and dormant; the table is not narrowed by the persona chosen."""
    rows = []
    for p in r.get("personas", []):
        metrics = p.get("metrics") or {}
        rows.append([p["alias"], p["title"], _group_label(p), p.get("visitors"), _pct(p.get("share")),
                     _pct(metrics.get("conversion_rate")), _pct(metrics.get("task_success_rate")),
                     "; ".join(p.get("jobs", [])), ((p.get("claims") or {}).get("identity") or {}).get("basis"),
                     p.get("summary", ""), "active"])
    for p in r.get("dormant_personas", []):
        metrics = p.get("metrics") or {}
        rows.append([p["alias"], p["title"], _group_label(p), p.get("last_visitors"), _pct(p.get("last_share")),
                     _pct(metrics.get("conversion_rate")), _pct(metrics.get("task_success_rate")),
                     "; ".join(p.get("top_jobs") or []), p.get("identity_source"), p.get("summary") or "",
                     p.get("status_label") or p.get("status")])
    return [("Personas", ["Persona", "Title", "Group", "Visitors", "Share of engaged visitors (%)", "Key conversion rate (%)",
                          "Task success rate (%)", "Main jobs", "Evidence", "Summary", "Status"], rows)]


def _group_label(p: dict) -> Optional[str]:
    g = p.get("group")
    return g.get("label") if isinstance(g, dict) else g


def _jobs(r: dict) -> list[Table]:
    ch = {t["id"]: t for t in r["trends"].get("tasks", [])}
    rows = [[t["label"], t["job"]["text"], t["job_dimension"], t["visitors"], _pct(t["success_rate"]),
             None if t["id"] not in ch else round(100 * ch[t["id"]]["change_points"], 1),
             t["importance"], t.get("importance_source"), t["satisfaction"], t["opportunity"], t.get("failing_visitors"),
             "; ".join(x["url"] for x in t["top_exit_pages"][:3])] for t in r.get("jobs", [])]
    return [("Jobs to be done", ["Job", "Job statement", "Dimension", "Visitors who started", "Success (%)",
                                 "Change (points)", "Importance (1-10)", "Importance from", "Satisfaction (0-10)",
                                 "Opportunity", "Visitors who don't succeed", "Top drop-off pages"], rows)]


def _pains(r: dict) -> list[Table]:
    status = r.get("pain_status") or {}
    rows = [[p["signal_label"], p["statement"], p.get("path"), p["visitors"], _pct(p["share"]), p["severity"],
             (p.get("impact") or {}).get("lost_conversions"), (status.get(p.get("id")) or {}).get("status", "open").replace("_", " "),
             (status.get(p.get("id")) or {}).get("since"), p.get("basis")]
            for p in r["pains"]]
    out = [("Pains", ["Signal", "Statement", "Page", "Visitors", "Share of visitors (%)", "Severity",
                      "Conversions lost (estimate)", "Status", "Status since", "Evidence"], rows)]
    gaps = r["needs"].get("content_gaps", [])
    if gaps:
        out.append(("Searches people struggle with", ["Search", "Visitors"], [[g["query"], g.get("visitors")] for g in gaps]))
    return out


def _journeys(r: dict) -> list[Table]:
    rows = []
    for st in r["journey_map"]["stages"]:
        rows.append([st["stage"], st.get("visitors"), _pct(st.get("share")), st.get("feeling"), st.get("emotion"),
                     _pct(st.get("struggle_share")), (st.get("pain") or {}).get("statement")])
    return [("Journey stages", ["Stage", "Visitors", "Reach (%)", "How it feels", "Mood (-2 to +2)",
                                "Visitors who struggled (%)", "Main problem"], rows)]


def _trends(r: dict) -> list[Table]:
    w = r["trends"]["weeks"]
    out = [("Per week", ["Week starting", "Visitors", "New visitors", "Key conversion rate (%)", "Task success rate (%)",
                         "Friction signals per visit", "Week in progress"],
            [[x["week"], x["visitors"], x["new_visitors"], _pct(x["conversion_rate"]), _pct(x["task_success_rate"]),
              x["friction_per_session"], "yes" if x["partial"] else ""] for x in w])]
    ann = r["trends"].get("annotations") or []
    if ann:
        out.append(("Logged events", ["Event", "Kind", "Start", "End"], [[a["label"], a["kind"], a["start"], a.get("end")] for a in ann]))
    return out


def _marketing(r: dict) -> list[Table]:
    m = r.get("marketing") or {}
    head = ["Visitors", "Visits", "Share of visitors (%)", "Converted in the same visit", "Conversion (%)",
            "Single-page visits (%)", "Pages per visit", "Personas"]

    def base(x):
        return [x["visitors"], x["visits"], _pct(x["share"]), x["converted"], _pct(x["conversion_rate"]),
                _pct(x["single_page_rate"]), x["pages_per_visit"],
                "; ".join(f"{p['alias']} {round(100 * p['share'])}%" for p in x["personas"])]
    return [
        ("Channels", ["Channel", *head], [[x["key"], *base(x)] for x in m.get("channels", [])]),
        ("Campaigns", ["Campaign", "First day", "Last day", "Main landing page", *head],
         [[x["key"], x["first_day"], x["last_day"], x.get("landing_page"), *base(x)] for x in m.get("campaigns", [])]),
        ("Landing pages", ["Landing page", "Topic", "Stage", *head],
         [[x["key"], x.get("topic"), x.get("stage"), *base(x)] for x in m.get("landing_pages", [])]),
        ("Referring sites", ["Site", *head], [[x["key"], *base(x)] for x in m.get("sources", [])]),
    ]


BUILDERS: dict[str, Callable[[dict], list[Table]]] = {
    "overview": _overview, "personas": _personas, "journeys": _journeys, "jobs": _jobs, "pains": _pains,
    "trends": _trends, "marketing": _marketing,
}


FORMULA_START = ("=", "+", "-", "@", "\t", "\r")


def _cell(v: Any) -> Any:
    """Empty cells stay empty. Text that a spreadsheet would read as a formula gets a quote in front."""
    if v is None:
        return ""
    if isinstance(v, str) and v.startswith(FORMULA_START):
        return "'" + v
    return v


def to_csv(r: dict, section: str, persona: Optional[str] = None, sep: str = ",") -> str:
    # the personas table lists every persona of the period, so a persona chosen in the app does not narrow it
    scoped = r if section == "personas" else _scope(r, persona)
    tables = BUILDERS[section](scoped)
    buf = io.StringIO()
    w = csv.writer(buf, delimiter=sep, lineterminator="\r\n")
    who = (f", persona {scoped['_persona']['alias']}" if "_persona" in scoped
           else f", group {scoped['_group']['label']}" if "_group" in scoped else "") if section != "personas" else ""
    w.writerow([f"UX Analytics, {r['site'].get('name', '')}: {section}, {r['period']['label']}{who}"])
    w.writerow([f"Cohort-level numbers only; cells with fewer than {r['k_anonymity']} visitors are left out."])
    for title, header, rows in tables:
        w.writerow([])
        w.writerow([title])
        w.writerow(header)
        for row in rows:
            w.writerow([_cell(v) for v in row])
    return "﻿" + buf.getvalue()     # BOM: spreadsheets then read the umlauts and dashes right


def filename(r: dict, section: str, persona: Optional[str]) -> str:
    p = r["period"]
    safe = (persona or "").replace(":", "-")
    tail = f"-{safe}" if safe and safe != "all" else ""
    return f"uxa-{section}{tail}-{p['from']}-to-{p['to']}.csv"


def sections() -> Iterable[str]:
    return SECTIONS
