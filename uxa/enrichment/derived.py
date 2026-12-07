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
| filter_struggle| opened 3+ filter groups without applying one, or removed filters 2+x  |
| filter_exit    | the visit ends after using filters, with no result or action after    |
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

    # forms: match form_submit or conversion later in the session (handles /thank-you redirects)
    open_forms: list[tuple[str, object]] = []
    seen_starts: dict[str, int] = {}
    for e in ev:
        url = e.url.split("?")[0]
        if e.type == "form_start":
            seen_starts[url] = seen_starts.get(url, 0) + 1
            if seen_starts[url] == 2:
                out.append(_ev(e.ts, "form_retry", e.url, "started the same form twice before sending it"))
            open_forms = [(u, ts) for u, ts in open_forms if u != url]
            open_forms.append((url, e.ts))
        elif e.type == "form_submit":
            seen_starts.pop(url, None)
            if any(u == url for u, _ in open_forms):
                open_forms = [(u, ts) for u, ts in open_forms if u != url]
            elif open_forms:
                open_forms.pop()
                seen_starts.clear()
        elif e.type == "conversion" and open_forms:
            open_forms.clear()
            seen_starts.clear()
    for url, last in open_forms:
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

    # catalog / career filters
    filters = [e for e in ev if e.type == "filter"]
    if filters:
        by_page: dict[str, list[Event]] = {}
        for e in filters:
            by_page.setdefault(e.url.split("?")[0], []).append(e)
        for fevs in by_page.values():
            removes = [e for e in fevs if e.props.get("action") == "remove_filter"]
            opens = [e for e in fevs if e.props.get("action") == "open_filter_group"]
            adds = [e for e in fevs if e.props.get("action") == "add_filter"]
            if len(removes) >= 2:
                out.append(_ev(removes[1].ts, "filter_struggle", removes[1].url,
                               "removed filters repeatedly on the same page"))
            elif len(opens) >= 3 and not adds:
                out.append(_ev(opens[2].ts, "filter_struggle", opens[2].url,
                               "opened three or more filter groups without applying one"))
        if len(filters) >= 2:
            last_f = filters[-1]
            url_f = last_f.url or (pvs[-1].url if pvs else "")
            if not any(e.type == "pageview" and e.ts > last_f.ts for e in ev) and not any(
                    e.type in ("conversion", "download", "copy", "form_submit") and e.ts >= last_f.ts for e in ev):
                out.append(_ev(last_f.ts, "filter_exit", url_f, "left the site after using filters"))

    # 404s
    for e in pvs:
        path_only = (e.url or "").split("?")[0].lower()
        if NOT_FOUND_RE.search(e.props.get("title") or "") or path_only.endswith("/not-found"):
            out.append(_ev(e.ts, "not_found", e.url, "page title or address says the page was not found"))

    # quick exits
    if len(pvs) == 1:
        secs = sum(e.props.get("seconds", 0) or 0 for e in ev if e.type == "engagement")
        if secs < 10:
            out.append(_ev(pvs[0].ts, "quick_exit", pvs[0].url, "one page, under 10 s of engagement"))

    if out:
        s.events = sorted(ev + out, key=lambda e: e.ts)
    return s
