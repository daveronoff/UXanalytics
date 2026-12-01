"""The only path from vendor data to the analytics store.

RawSession (may hold IP, vendor ids, raw URLs)
   -> consent gate          : no analytics consent -> dropped entirely
   -> pseudonymise ids      : keyed HMAC with rotation
   -> scrub URLs / events   : allow-listed query params, ids in paths, PII in text
   -> enrichment            : org lookup from truncated IP (enrichment consent only)
   -> drop IP + user agent  : never stored
   -> declared filter       : allow-listed, Art. 9 terms rejected, needs research consent
   -> Session (stored)
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone

from ..enrichment.channel import classify_channel, referrer_domain
from ..enrichment.derived import derive_signals
from ..enrichment.firmographics import NullResolver, OrgResolver
from ..model import Event, RawSession, Session
from .core import Pseudonymizer, scrub_search_query, scrub_text, scrub_url, truncate_ip
from .policy import filter_declared


@dataclass
class IngestStats:
    received: int = 0
    dropped_no_consent: int = 0
    dropped_retention: int = 0
    stored: int = 0
    enriched_org: int = 0
    declared_kept: int = 0
    declared_dropped_no_consent: int = 0
    by_source: dict[str, int] = field(default_factory=dict)


class PrivacyPipeline:
    def __init__(self, pseudonymizer: Pseudonymizer, resolver: OrgResolver | None = None,
                 retention_days: int = 395, own_domain: str | None = None):
        self.pseudo = pseudonymizer
        self.resolver = resolver or NullResolver()
        self.retention = timedelta(days=retention_days)
        self.own_domain = own_domain
        self.stats = IngestStats()

    def _scrub_event(self, e: Event) -> Event | None:
        props = {}
        for k, v in e.props.items():
            if k == "query" and isinstance(v, str):
                q = scrub_search_query(v)
                if q is None:
                    continue
                props[k] = q
            elif isinstance(v, str):
                props[k] = scrub_text(v)[:200]
            elif isinstance(v, (int, float, bool)) or v is None:
                props[k] = v
            # nested/unknown structures are dropped (minimisation)
        return Event(ts=e.ts, type=e.type, url=scrub_url(e.url), props=props)

    def process(self, raw: RawSession, now: datetime | None = None) -> Session | None:
        now = now or datetime.now(timezone.utc)
        self.stats.received += 1
        self.stats.by_source[raw.source] = self.stats.by_source.get(raw.source, 0) + 1

        if not raw.consent.analytics:
            self.stats.dropped_no_consent += 1
            return None
        started = raw.started_at if raw.started_at.tzinfo else raw.started_at.replace(tzinfo=timezone.utc)
        if now - started > self.retention:
            self.stats.dropped_retention += 1
            return None

        org = None
        if raw.consent.enrichment:
            tip = truncate_ip(raw.ip)
            if tip:
                org = self.resolver.resolve(tip)
                if org:
                    self.stats.enriched_org += 1
        # raw.ip / raw.user_agent are intentionally not copied anywhere below.

        declared = {}
        if raw.declared:
            if raw.consent.research:
                declared = filter_declared(raw.declared)
                self.stats.declared_kept += 1
            else:
                self.stats.declared_dropped_no_consent += 1

        events = [ev for ev in (self._scrub_event(e) for e in sorted(raw.events, key=lambda e: e.ts)) if ev]
        utm = {k: scrub_text(v) for k, v in raw.utm.items() if k.startswith("utm_")}
        self.stats.stored += 1
        return derive_signals(Session(
            session_id=self.pseudo("s", f"{raw.source}:{raw.raw_session_id}", started),
            visitor_id=self.pseudo("v", f"{raw.source}:{raw.raw_visitor_id}", started),
            source=raw.source,
            started_at=started,
            events=events,
            channel=classify_channel(raw.referrer, utm, self.own_domain),
            referrer_domain=referrer_domain(raw.referrer),
            campaign=utm.get("utm_campaign"),
            device=raw.device,
            country=raw.country,
            language=(raw.language or "")[:2] or None,
            org=org,
            declared=declared,
            vendor_scores={k: float(v) for k, v in raw.vendor_scores.items()},
        ))
