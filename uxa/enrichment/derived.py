"""Frustration signals derived from plain GA4 events.

GA4 does not record clicks that do nothing, errors, or how many results a search returned.
It does record the sequence and timing of page views, form starts and submits, and searches.
These rules turn that sequence into indirect signals. Each derived event carries
``props.rule`` so the UI can say how it was derived, and ``props.derived = True``.

| signal         | rule                                                                 |
|----------------|----------------------------------------------------------------------|
| u_turn         | page A, then page B, then back to A within 10 s of arriving at B     |
| form_abandon   | form started on a page, never submitted in that visit                 |
| form_retry     | the same form started twice before any submit (likely rejected input) |
| search_refine  | a different search within 60 s of the previous one                    |
| search_exit    | the visit ends after a search, with no page opened afterwards         |
| not_found      | a page whose title says "not found" or "404"                          |
| quick_exit     | a one-page visit with less than 10 s of engagement                    |
"""
from __future__ import annotations

import re

from ..model import Event, Session

NOT_FOUND_RE = re.compile(r"not found|404|page cannot be found|seite nicht gefunden", re.I)


def _ev(ts, type_, url, rule, **props) -> Event:
    return Event(ts=ts, type=type_, url=url, props={"derived": True, "rule": rule, **props})


def derive_signals(s: Session) -> Session:
    ev = s.events
    out: list[Event] = []
    pvs = [e for e in ev if e.type == "pageview"]
    have = {(e.type, e.url.split("?")[0]) for e in ev if e.props.get("source") == "mouseflow"}

    # u-turns
    for a, b, c in zip(pvs, pvs[1:], pvs[2:]):
        if a.url.split("?")[0] == c.url.split("?")[0] and a.url != b.url and (c.ts - b.ts).total_seconds() <= 10:
            if ("u_turn", b.url.split("?")[0]) not in have:
                out.append(_ev(c.ts, "u_turn", b.url, "returned to the previous page within 10 s"))

    # forms
    open_forms: dict[str, int] = {}
    for e in ev:
        url = e.url.split("?")[0]
        if e.type == "form_start":
            open_forms[url] = open_forms.get(url, 0) + 1
            if open_forms[url] == 2:
                out.append(_ev(e.ts, "form_retry", e.url, "started the same form twice before sending it"))
        elif e.type == "form_submit":
            open_forms.pop(url, None)
    for url, _ in open_forms.items():
        last = max(e.ts for e in ev if e.type == "form_start" and e.url.split("?")[0] == url)
        if ("form_abandon", url) not in have:
            out.append(_ev(last, "form_abandon", url, "started the form but did not send it"))

    # searches
    searches = [e for e in ev if e.type == "search"]
    for a, b in zip(searches, searches[1:]):
        if (b.ts - a.ts).total_seconds() <= 60 and a.props.get("query") != b.props.get("query"):
            out.append(_ev(b.ts, "search_refine", b.url, "searched again within 60 s", query=a.props.get("query", "")))
    if searches:
        last = searches[-1]
        if not any(e.type == "pageview" and e.ts > last.ts for e in ev) and not any(
                e.type == "conversion" and e.ts >= last.ts for e in ev):
            out.append(_ev(last.ts, "search_exit", last.url, "left the site after searching", query=last.props.get("query", "")))

    # 404s
    for e in pvs:
        if NOT_FOUND_RE.search(e.props.get("title") or ""):
            out.append(_ev(e.ts, "not_found", e.url, "page title says the page was not found"))

    # quick exits
    if len(pvs) == 1:
        secs = sum(e.props.get("seconds", 0) or 0 for e in ev if e.type == "engagement")
        if secs < 10:
            out.append(_ev(pvs[0].ts, "quick_exit", pvs[0].url, "one page, under 10 s of engagement"))

    if out:
        s.events = sorted(ev + out, key=lambda e: e.ts)
    return s
