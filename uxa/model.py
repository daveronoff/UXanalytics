"""Canonical, source-agnostic data model.

Every connector (GA4, Mouseflow, Hotjar, CSV, ...) maps its raw records onto these
types *before* anything is stored. Only the privacy pipeline may turn a
`RawSession` into a `Session`; analysis code only ever sees `Session`.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from sys import intern
from types import MappingProxyType
from typing import Any, Mapping

_EMPTY_MAP: Mapping[str, Any] = MappingProxyType({})
_INTERN_PROP_VALUES = frozenset({"source", "rule", "goal", "action", "kind", "variant"})


def _intern_props(p: dict[str, Any] | None) -> Mapping[str, Any]:
    if not p:
        return _EMPTY_MAP
    return {intern(k): (intern(v) if isinstance(v, str) and k in _INTERN_PROP_VALUES else v)
            for k, v in p.items()}

# Event types understood by the analysis layer. Connectors map vendor events onto these.
EVENT_TYPES = {
    "pageview",
    "click",
    "rage_click",      # repeated clicks on the same spot  -> frustration
    "dead_click",      # click on a non-interactive element -> wrong affordance
    "u_turn",          # user returned to previous page within seconds
    "form_start",
    "form_submit",
    "form_abandon",
    "form_error",      # validation error shown
    "search",          # props: {"query": str, "results": int}
    "error",           # 4xx/5xx/JS errors
    "scroll",          # props: {"depth": 0..100}
    "conversion",      # props: {"goal": str}
    "download",
    "copy",            # props: {"kind": "sku"|"product_identifier", "label": str}
    "filter",          # props: {"action": str, "group": str, "label": str}
    "product_finder",  # props: {"kind": "step"|"match", "action": str, "step": str, "label": str}
    "teaser_cta",      # props: {"action": "click_cta", "variant": str, "label": str, "title": str}
    "video_play",
    "engagement",      # props: {"seconds": n} (GA4 user_engagement)
    # derived from GA4 behaviour (see enrichment/derived.py)
    "form_retry", "search_refine", "search_exit", "filter_struggle", "filter_exit", "not_found", "quick_exit",
}


@dataclass(slots=True)
class Consent:
    """Consent state as reported by the site's CMP (e.g. via GA4 consent mode)."""
    analytics: bool = False        # required for any processing at all
    enrichment: bool = False       # firmographic lookup (company from IP)
    research: bool = False         # use of self-declared survey answers in personas


@dataclass(slots=True)
class Event:
    ts: datetime
    type: str
    url: str = ""
    props: dict[str, Any] = field(default_factory=dict)


@dataclass(slots=True)
class RawSession:
    """What a connector hands over. May still contain personal data (IP, raw ids)."""
    source: str                    # "ga4" | "mouseflow" | "demo" | ...
    raw_session_id: str
    raw_visitor_id: str
    started_at: datetime
    events: list[Event]
    consent: Consent
    ip: str | None = None
    user_agent: str | None = None
    referrer: str = ""
    utm: dict[str, str] = field(default_factory=dict)
    device: str = "desktop"        # desktop | mobile | tablet
    country: str | None = None
    language: str | None = None
    declared: dict[str, Any] = field(default_factory=dict)   # self-declared survey answers
    vendor_scores: dict[str, float] = field(default_factory=dict)  # e.g. mouseflow friction


@dataclass(slots=True)
class Organization:
    """Company-level (never person-level) firmographics."""
    name: str
    domain: str | None = None
    industry: str | None = None
    size_band: str | None = None   # "1-10", "11-50", "51-200", "201-1000", "1000+"
    country: str | None = None


@dataclass(slots=True)
class Session:
    """A sanitised, pseudonymous session. Safe to store and analyse."""
    session_id: str                # keyed hash
    visitor_id: str                # keyed hash
    source: str
    started_at: datetime
    events: list[Event]
    channel: str                   # organic | paid | social | referral | email | direct
    referrer_domain: str | None
    campaign: str | None
    device: str
    country: str | None
    language: str | None
    org: Organization | None = None
    declared: dict[str, Any] = field(default_factory=dict)
    vendor_scores: dict[str, float] = field(default_factory=dict)
    _duration_s: float | None = field(default=None, repr=False, compare=False)

    @property
    def pageviews(self) -> list[Event]:
        return [e for e in self.events if e.type == "pageview"]

    @property
    def duration_s(self) -> float:
        if self._duration_s is not None:
            return self._duration_s
        if len(self.events) < 2:
            return 0.0
        return (self.events[-1].ts - self.events[0].ts).total_seconds()

    def to_dict(self) -> dict[str, Any]:
        evs = []
        for e in self.events:
            ed: dict[str, Any] = {"ts": e.ts.isoformat(), "type": e.type}
            if e.url:
                ed["url"] = e.url
            if e.props:
                ed["props"] = dict(e.props)
            evs.append(ed)
        d: dict[str, Any] = {
            "session_id": self.session_id,
            "visitor_id": self.visitor_id,
            "source": self.source,
            "started_at": self.started_at.isoformat(),
            "events": evs,
            "channel": self.channel,
            "device": self.device,
        }
        if self.referrer_domain is not None:
            d["referrer_domain"] = self.referrer_domain
        if self.campaign is not None:
            d["campaign"] = self.campaign
        if self.country is not None:
            d["country"] = self.country
        if self.language is not None:
            d["language"] = self.language
        if self.org is not None:
            o = self.org
            d["org"] = {"name": o.name, "domain": o.domain, "industry": o.industry,
                        "size_band": o.size_band, "country": o.country}
        if self.declared:
            d["declared"] = dict(self.declared)
        if self.vendor_scores:
            d["vendor_scores"] = dict(self.vendor_scores)
        return d

    @classmethod
    def from_dict(cls, d: dict[str, Any], *, drop_event_types: frozenset[str] = frozenset(),
                  strip_pageview_title: bool = False) -> "Session":
        raw_events = d["events"]
        dur: float | None = None
        if drop_event_types and raw_events:
            if len(raw_events) >= 2:
                dur = (datetime.fromisoformat(raw_events[-1]["ts"])
                       - datetime.fromisoformat(raw_events[0]["ts"])).total_seconds()
            else:
                dur = 0.0
        events: list[Event] = []
        for e in raw_events:
            et = intern(e["type"])
            if et in drop_event_types:
                continue
            raw_p = e.get("props")
            if strip_pageview_title and et == "pageview" and raw_p:
                if len(raw_p) == 1 and "title" in raw_p:
                    props: Mapping[str, Any] = _EMPTY_MAP
                elif "title" in raw_p:
                    props = _intern_props({k: v for k, v in raw_p.items() if k != "title"})
                else:
                    props = _intern_props(raw_p)
            else:
                props = _intern_props(raw_p)
            url = e.get("url")
            events.append(Event(ts=datetime.fromisoformat(e["ts"]), type=et,
                                url=intern(url) if url else "", props=props))
        org_d = d.get("org")
        org = Organization(
            name=intern(org_d["name"]),
            domain=intern(org_d["domain"]) if org_d.get("domain") else None,
            industry=intern(org_d["industry"]) if org_d.get("industry") else None,
            size_band=intern(org_d["size_band"]) if org_d.get("size_band") else None,
            country=intern(org_d["country"]) if org_d.get("country") else None,
        ) if org_d else None
        ref = d.get("referrer_domain")
        camp = d.get("campaign")
        country = d.get("country")
        lang = d.get("language")
        declared = d.get("declared")
        vscores = d.get("vendor_scores")
        return cls(
            session_id=d["session_id"],
            visitor_id=intern(d["visitor_id"]),
            source=intern(d["source"]),
            started_at=datetime.fromisoformat(d["started_at"]),
            events=events,
            channel=intern(d["channel"]),
            referrer_domain=intern(ref) if ref else None,
            campaign=intern(camp) if camp else None,
            device=intern(d["device"]),
            country=intern(country) if country else None,
            language=intern(lang) if lang else None,
            org=org,
            declared=declared if declared else _EMPTY_MAP,
            vendor_scores=vscores if vscores else _EMPTY_MAP,
            _duration_s=dur,
        )
