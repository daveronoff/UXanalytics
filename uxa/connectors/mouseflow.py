"""Mouseflow REST API connector.

Mouseflow is the richest source of *friction* signals (rage clicks, dead/error clicks,
u-turns, form abandonment). Auth: HTTP basic with account e-mail + API key.
Regions: https://api-eu.mouseflow.com (EU data residency) or https://api-us.mouseflow.com.

Field names follow Mouseflow's public REST API docs; verify against your account's
responses (`uxa sync --source mouseflow --dry-run`) and adjust TAG_MAP if needed.
Mouseflow does not expose IPs, so no organisation enrichment happens from this source.
Configure Mouseflow to only record visitors who gave consent; every recording returned
here is treated as analytics-consented.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Iterable

from ..model import Consent, Event, RawSession
from .base import device_from

# Mouseflow friction / behaviour tags -> canonical event types
TAG_MAP = {
    "click-rage": "rage_click",
    "rage-click": "rage_click",
    "click-error": "dead_click",
    "error-click": "dead_click",
    "dead-click": "dead_click",   # the name Mouseflow's API actually returns
    "click-dead": "dead_click",
    "u-turn": "u_turn",
    "uturn": "u_turn",
    "form-interact": "form_start",
    "form-submit": "form_submit",
    "submit-failure": "form_error",
    "form-abandon": "form_abandon",
    "error-js": "error",
}


class MouseflowConnector:
    name = "mouseflow"

    def __init__(self, email: str, api_key: str, website_id: str, region: str = "eu",
                 page_size: int = 100, max_recordings: int = 5000):
        self.base = f"https://api-{region}.mouseflow.com"
        self.auth = (email, api_key)
        self.website_id = website_id
        self.page_size = page_size
        self.max_recordings = max_recordings

    def _get(self, client, path: str, **params) -> Any:
        r = client.get(f"{self.base}{path}", params=params, auth=self.auth, timeout=30)
        r.raise_for_status()
        return r.json()

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        import httpx
        with httpx.Client() as client:
            fetched = 0
            while fetched < self.max_recordings:
                data = self._get(client, f"/websites/{self.website_id}/recordings",
                                 fromdate=since.strftime("%Y-%m-%d"), todate=until.strftime("%Y-%m-%d"),
                                 limit=self.page_size, offset=fetched)
                recs = data.get("recordings", data if isinstance(data, list) else [])
                if not recs:
                    break
                for rec in recs:
                    detail = self._get(client, f"/websites/{self.website_id}/recordings/{rec['id']}")
                    s = self.recording_to_session({**rec, **detail})
                    if s:
                        yield s
                fetched += len(recs)
                if len(recs) < self.page_size:
                    break

    @staticmethod
    def recording_to_session(rec: dict) -> RawSession | None:
        start = _parse_ts(rec.get("created"))
        if not start:
            return None
        events: list[Event] = []
        for pv in rec.get("pageViews") or rec.get("pages") or []:
            if not isinstance(pv, dict):
                continue
            ts = _parse_ts(pv.get("startTime")) or start
            url = pv.get("url") or pv.get("uri") or ""
            events.append(Event(ts=ts, type="pageview", url=url))
            if pv.get("scroll") is not None:
                events.append(Event(ts=ts + timedelta(seconds=1), type="scroll", url=url,
                                    props={"depth": pv.get("scroll")}))
            for tag in pv.get("tags") or []:
                t = TAG_MAP.get(tag)
                if t:
                    events.append(Event(ts=ts + timedelta(seconds=2), type=t, url=url))
        # session-level tags without page attribution -> attach to entry page
        entry = rec.get("entryUrl") or rec.get("entryPage") or (events[0].url if events else "")
        for tag in rec.get("tags") or []:
            t = TAG_MAP.get(tag)
            if t and not any(e.type == t for e in events):
                events.append(Event(ts=start, type=t, url=entry))
        if not events:
            return None
        return RawSession(
            source="mouseflow", raw_session_id=str(rec["id"]),
            raw_visitor_id=str(rec.get("visitorId") or rec.get("visitor") or rec["id"]),
            started_at=start, events=sorted(events, key=lambda e: e.ts),
            consent=Consent(analytics=True),
            referrer=rec.get("referrer") or "",
            utm={k: rec[v] for k, v in {"utm_source": "utmSource", "utm_medium": "utmMedium",
                                        "utm_campaign": "utmCampaign"}.items() if rec.get(v)},
            device=device_from(rec.get("device")), country=rec.get("country"), language=rec.get("language"),
            vendor_scores={"mouseflow_friction": float(rec.get("friction") or 0)},
        )


def _parse_ts(v: Any) -> datetime | None:
    if not v:
        return None
    try:
        dt = datetime.fromisoformat(str(v).replace("Z", "+00:00"))
    except ValueError:
        return None
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
