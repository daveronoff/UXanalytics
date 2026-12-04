"""Canonical, source-agnostic data model.

Every connector (GA4, Mouseflow, Hotjar, CSV, ...) maps its raw records onto these
types *before* anything is stored. Only the privacy pipeline may turn a
`RawSession` into a `Session`; analysis code only ever sees `Session`.
"""
from __future__ import annotations

from dataclasses import dataclass, field, asdict
from datetime import datetime
from typing import Any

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

    @property
    def pageviews(self) -> list[Event]:
        return [e for e in self.events if e.type == "pageview"]

    @property
    def duration_s(self) -> float:
        if len(self.events) < 2:
            return 0.0
        return (self.events[-1].ts - self.events[0].ts).total_seconds()

    def to_dict(self) -> dict[str, Any]:
        d = asdict(self)
        d["started_at"] = self.started_at.isoformat()
        for e in d["events"]:
            e["ts"] = e["ts"].isoformat()
        return d

    @classmethod
    def from_dict(cls, d: dict[str, Any]) -> "Session":
        from sys import intern
        d = dict(d)
        d["started_at"] = datetime.fromisoformat(d["started_at"])
        d["source"] = intern(d["source"])
        d["channel"] = intern(d["channel"])
        d["device"] = intern(d["device"])
        if d.get("country"):
            d["country"] = intern(d["country"])
        if d.get("language"):
            d["language"] = intern(d["language"])
        if d.get("referrer_domain"):
            d["referrer_domain"] = intern(d["referrer_domain"])
        if d.get("campaign"):
            d["campaign"] = intern(d["campaign"])
        d["events"] = [Event(ts=datetime.fromisoformat(e["ts"]), type=intern(e["type"]),
                             url=intern(e["url"]) if e["url"] else "", props=e["props"])
                       for e in d["events"]]
        d["org"] = Organization(**d["org"]) if d.get("org") else None
        return cls(**d)
