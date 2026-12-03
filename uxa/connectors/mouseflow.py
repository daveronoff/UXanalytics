"""Mouseflow REST API connector.

Mouseflow is the richest source of *friction* signals (rage clicks, dead/error clicks,
u-turns, form abandonment). Auth: HTTP basic with account e-mail + API key.
Regions: https://api-eu.mouseflow.com (EU data residency) or https://api-us.mouseflow.com.

Field names and tag spellings were checked against a real EU account (December 2026).
The API returns IP address, city and coordinates per recording; the connector drops them on
arrival (PERSONAL_FIELDS), so no organisation enrichment happens from this source.
Configure Mouseflow to only record visitors who gave consent; every recording returned
here is treated as analytics-consented.

In the app, the daily sync pulls Mouseflow when MOUSEFLOW_EMAIL, MOUSEFLOW_API_KEY and
MOUSEFLOW_WEBSITE_ID are set (see Engine.sync_mouseflow).
"""
from __future__ import annotations

import os
import random
import re
import time
from datetime import date, datetime, timedelta, timezone
from typing import Any, Callable, Iterable, Optional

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

TAGS_OF: dict[str, list[str]] = {}
for _tag, _sig in TAG_MAP.items():
    TAGS_OF.setdefault(_sig, []).append(_tag)


# Fields Mouseflow returns that identify a person or link to the replay. They are dropped the moment a
# recording arrives, before anything is stored: the analysis only needs country, device and behaviour.
PERSONAL_FIELDS = ("ip", "lat", "lng", "city", "region", "userAgent", "playbackUrl", "playbackPath", "token",
                   "entry", "visitorName", "email")

DEFAULT_PER_DAY = 0            # 0: every recording of the day; a number: a sample of that many (one call per day)
PAGE = 1000                    # the most recordings the API returns per call
MAX_PAGES_PER_DAY = 200        # 200,000 recordings a day; a safety stop, not a sample
DEFAULT_BACKFILL_DAYS = 65     # on the first sync
DEFAULT_MAX_CALLS_PER_RUN = 1000
MONTHLY_QUOTA = 75000          # Mouseflow's API quota for this plan, shown in the app


class MouseflowError(Exception):
    """A readable problem with the Mouseflow API (wrong credentials, unknown website, quota).
    `str(e)` is one short sentence for the UI; `detail` holds what helps fixing it."""

    def __init__(self, message: str, detail: str = ""):
        super().__init__(message)
        self.detail = detail


class CallBudgetReached(MouseflowError):
    """A run used the calls it may use. fetch_records keeps what it has and says where to go on."""


def per_day_from_env() -> int:
    """MOUSEFLOW_PER_DAY: unset, "all" or 0 pulls every recording; a number pulls a sample of that many."""
    v = (os.environ.get("MOUSEFLOW_PER_DAY") or "").strip().lower()
    return 0 if v in ("", "all", "0") else max(1, int(v))


def strip_personal(rec: dict) -> dict:
    return {k: v for k, v in rec.items() if k not in PERSONAL_FIELDS}


def variables_of(rec: dict) -> dict[str, str]:
    """Mouseflow custom variables as a dict. The API sends a list of "key=value" strings; uploads may
    use a dict or a list of {key, value} pairs."""
    v = rec.get("variables") or rec.get("customVariables") or {}
    if isinstance(v, dict):
        return {str(k): str(x) for k, x in v.items()}
    out: dict[str, str] = {}
    for item in v if isinstance(v, list) else []:
        if isinstance(item, str) and "=" in item:
            k, x = item.split("=", 1)
            out[k.strip()] = x.strip()
        elif isinstance(item, dict):
            k = item.get("key") or item.get("name")
            if k:
                out[str(k)] = str(item.get("value", ""))
    return out


class MouseflowConnector:
    """Pulls recordings from the Mouseflow REST API.

    Only the recordings *list* is used: it already carries page views, tags and the friction score,
    so no per-recording detail call (rate-limited to about 40 per 2 minutes) is needed. By default
    every recording of a day is read, 1,000 per call. With `per_day` set, each day is one call that
    samples that many recordings from a random, reproducible offset within the day, so the sample
    covers the whole day rather than only its last hours (the API lists newest first).
    """
    name = "mouseflow"

    def __init__(self, email: str, api_key: str, website_id: str, region: str = "eu",
                 per_day: int = DEFAULT_PER_DAY, max_calls: int = DEFAULT_MAX_CALLS_PER_RUN,
                 client: Any = None, sleep: Callable[[float], None] = time.sleep):
        self.base = f"https://api-{region}.mouseflow.com"
        self.region = region
        self.auth = (email, api_key)
        self.website = website_id
        self.website_id: Optional[str] = website_id if _ID.match(website_id or "") else None
        self.per_day = per_day
        self.max_calls = max_calls
        self.calls = 0
        self.site: Optional[dict] = None
        self.day_totals: dict[str, int] = {}     # recordings Mouseflow reports per day
        self.day_pulled: dict[str, int] = {}     # recordings read per day
        self.incomplete_from: Optional[date] = None   # newest day a run had to leave unfinished
        self._client = client
        self._sleep = sleep

    # -------------------------------------------------------------- setup

    @staticmethod
    def configured() -> bool:
        return all(os.environ.get(k) for k in ("MOUSEFLOW_EMAIL", "MOUSEFLOW_API_KEY", "MOUSEFLOW_WEBSITE_ID"))

    @classmethod
    def from_env(cls, website: str = "", **kw) -> "MouseflowConnector":
        """Credentials from the server variables; `website` (a site's own Mouseflow website) replaces
        MOUSEFLOW_WEBSITE_ID, which belongs to the default site."""
        website = website or os.environ.get("MOUSEFLOW_WEBSITE_ID", "")
        if not (os.environ.get("MOUSEFLOW_EMAIL") and os.environ.get("MOUSEFLOW_API_KEY") and website):
            raise MouseflowError("Set MOUSEFLOW_EMAIL, MOUSEFLOW_API_KEY and MOUSEFLOW_WEBSITE_ID "
                                 "(and MOUSEFLOW_REGION=eu for EU accounts).")
        return cls(os.environ["MOUSEFLOW_EMAIL"], os.environ["MOUSEFLOW_API_KEY"], website,
                   region=os.environ.get("MOUSEFLOW_REGION", "eu"),
                   per_day=per_day_from_env(),
                   max_calls=int(os.environ.get("MOUSEFLOW_MAX_CALLS_PER_RUN", DEFAULT_MAX_CALLS_PER_RUN)), **kw)

    # -------------------------------------------------------------- HTTP

    def _get(self, path: str, **params) -> Any:
        import httpx
        if self.calls >= self.max_calls:
            raise CallBudgetReached("Stopped early to protect your API quota.",
                                 f"A run may use {self.max_calls} calls (MOUSEFLOW_MAX_CALLS_PER_RUN). "
                                 "The next pull continues.")
        client = self._client or httpx.Client(timeout=60)
        try:
            for attempt in range(6):
                self.calls += 1
                try:
                    r = client.get(f"{self.base}{path}", params=params, auth=self.auth)
                except httpx.TransportError as e:
                    if attempt == 5:
                        raise MouseflowError(f"Can't reach {self.base}: {e}. Check that the server may "
                                             "connect to this host.") from e
                    self._sleep(2 ** attempt)
                    continue
                if r.status_code == 429 or r.status_code >= 500:   # rate limit: back off and retry
                    self._sleep(min(60, 3 * 2 ** attempt))
                    continue
                if r.status_code in (401, 403):
                    raise MouseflowError("Mouseflow refused the credentials.",
                                         "Check MOUSEFLOW_EMAIL (the account e-mail) and MOUSEFLOW_API_KEY.")
                if r.status_code == 404:
                    raise MouseflowError(f"Mouseflow has no {path} for this account.")
                r.raise_for_status()
                return r.json() if r.content else None
            raise MouseflowError("Mouseflow kept rate-limiting the requests. The next sync continues.")
        finally:
            if self._client is None:
                client.close()

    def resolve_website(self) -> dict:
        """The configured website. MOUSEFLOW_WEBSITE_ID may be the id or the domain. The API's
        /websites list names each site by `name` (usually its domain) and has no `domain` field."""
        sites = _list(self._get("/websites"), "websites", "items")

        def host(v: Any) -> str:
            return str(v or "").lower().strip().removeprefix("https://").removeprefix("http://").split("/")[0]
        want = host(self.website)
        bare = want.removeprefix("www.")
        for s in sites:
            names = {host(s.get(k)) for k in ("name", "domain")} | {host(d) for d in s.get("domains") or []}
            if s.get("id") == self.website or want in names or bare in {n.removeprefix("www.") for n in names if n}:
                self.website_id = s["id"]
                self.site = {"id": s["id"], "domain": s.get("domain") or s.get("name"), "name": s.get("name")}
                return self.site
        names = "\n".join(f"{s.get('name') or s.get('domain')}: {s.get('id')}" for s in sites) or "none"
        raise MouseflowError(f"No Mouseflow website called {self.website}.",
                             f"Set MOUSEFLOW_WEBSITE_ID to one of these names or ids:\n{names}")

    def test(self) -> dict:
        site = self.resolve_website()
        return {"ok": True, "website": site, "region": self.region, "calls": self.calls}

    # -------------------------------------------------------------- data

    def fetch_records(self, since: date, until: date,
                      progress: Optional[Callable[[int, int, int], None]] = None) -> list[dict]:
        """Recordings from `since` to `until` (both dates inclusive), newest day first, with personal
        fields already removed: all of them, or a sample of `per_day` per day. `progress(days_done,
        days_total, recordings)` is called after each day. When the run's call budget runs out, what
        was read is returned and `incomplete_from` names the newest day that isn't complete."""
        self.incomplete_from = None
        out, seen = [], set()
        try:
            if not self.site:                          # also names the site for the app (one call)
                self.resolve_website()
            wid = self.website_id
            stats = self._get(f"/websites/{wid}/stats", fromdate=since.isoformat(),
                              todate=(until + timedelta(days=1)).isoformat()) or {}
        except CallBudgetReached:
            self.incomplete_from = until
            return out
        per_day_sessions = {str(k)[:10]: int(v or 0) for k, v in (stats.get("sessionChart") or {}).items()}
        total, done = (until - since).days + 1, 0
        day = until
        while day >= since:
            a = day.isoformat()
            n = per_day_sessions.get(a, 0)
            self.day_totals[a] = n
            got = 0
            try:
                for rec in self._day(wid, day, n):
                    rid = rec.get("id")
                    if rid and rid not in seen:
                        seen.add(rid)
                        out.append(strip_personal(rec))
                        got += 1
            except CallBudgetReached:
                self.day_pulled[a] = got
                self.incomplete_from = day
                return out
            self.day_pulled[a] = got
            day -= timedelta(days=1)
            done += 1
            if progress:
                progress(done, total, len(out))
        return out

    def _day(self, wid: str, day: date, reported: int) -> Iterable[dict]:
        """One day's recordings: every one, page by page, or a sample of `per_day`."""
        base: dict[str, Any] = {"fromdate": day.isoformat(), "todate": (day + timedelta(days=1)).isoformat()}
        if self.per_day:
            params = {**base, "limit": self.per_day}
            if reported > self.per_day:                # random block within the day, same for re-runs
                params["offset"] = random.Random(f"{wid}:{day.isoformat()}").randint(0, max(0, int(reported * 0.9) - self.per_day))
            yield from _list(self._get(f"/websites/{wid}/recordings", **params), "recordings", "items")
            return
        for page in range(MAX_PAGES_PER_DAY):
            params = {**base, "limit": PAGE, **({"offset": page * PAGE} if page else {})}
            recs = _list(self._get(f"/websites/{wid}/recordings", **params), "recordings", "items")
            yield from recs
            if len(recs) < PAGE:
                return

    def find_recordings(self, matches: Callable[[str], bool], tags: Iterable[str], until: date, days: int = 7,
                        want: int = 5, per_call: int = 100) -> list[dict]:
        """Recordings from the last `days` days with a page view on a page that `matches`, and, when
        `tags` are given, one of those Mouseflow tags on that page. Asked for when someone opens a
        pain's "Why" in the app; nothing found here is stored. Returns playback links, day and
        duration only (one API call per day, newest day first, stops once `want` are found)."""
        if not self.site:
            self.resolve_website()
        tags = set(tags)
        out: list[dict] = []
        for i in range(days):
            day = until - timedelta(days=i)
            recs = _list(self._get(f"/websites/{self.website_id}/recordings", fromdate=day.isoformat(),
                                   todate=(day + timedelta(days=1)).isoformat(), limit=per_call), "recordings", "items")
            for rec in recs:
                hit = None
                for pv in rec.get("pageViews") or rec.get("pages") or []:
                    if isinstance(pv, dict) and matches(pv.get("url") or pv.get("uri") or ""):
                        if not tags or tags & set(pv.get("tags") or []):
                            hit = pv
                            break
                if hit is None and tags and matches(rec.get("entryUrl") or rec.get("entryPage") or ""):
                    hit = {} if tags & set(rec.get("tags") or []) else None
                url = rec.get("playbackUrl") or (f"https://app.mouseflow.com/websites/{self.website_id}/recordings/{rec.get('id')}/play"
                                                 if rec.get("id") else None)
                if hit is not None and url:
                    out.append({"url": url, "day": day.isoformat(), "seconds": rec.get("duration") and round(float(rec["duration"]) / 1000),
                                "pages": rec.get("pages") if isinstance(rec.get("pages"), int) else len(rec.get("pageViews") or []),
                                "device": rec.get("device")})
                    if len(out) >= want:
                        return out
        return out

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        for rec in self.fetch_records(since.date(), until.date()):
            s = self.recording_to_session(rec)
            if s:
                yield s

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
            utm={k: rec.get(v) or variables_of(rec).get(k) for k, v in {"utm_source": "utmSource", "utm_medium": "utmMedium",
                                        "utm_campaign": "utmCampaign"}.items() if rec.get(v) or variables_of(rec).get(k)},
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


_ID = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", re.I)


def _list(data: Any, *keys: str) -> list:
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for k in keys:
            if isinstance(data.get(k), list):
                return data[k]
    return []
