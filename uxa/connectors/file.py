"""Generic event-level import (JSONL or CSV) for any other tool: Matomo, Piwik PRO,
Hotjar exports, server logs, Amplitude/Mixpanel exports, your own data warehouse.

One row per event:

    session_id, visitor_id, ts (ISO 8601), type, url,
    [props (JSON)], [referrer], [utm_source], [utm_medium], [utm_campaign],
    [device], [country], [language], [ip],
    [consent_analytics], [consent_enrichment], [consent_research],
    [declared_* columns, e.g. declared_role, declared_gender]
"""
from __future__ import annotations

import csv
import json
import re
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable

from ..model import EVENT_TYPES, Consent, Event, RawSession
from .base import device_from

TRUE = {"1", "true", "yes", "granted", "y"}


class FileConnector:
    def __init__(self, path: str | Path, name: str = "file"):
        self.path = Path(path)
        self.name = name
        self.raw_events: dict[str, int] = {}

    def _rows(self) -> Iterable[dict]:
        if self.path.suffix in {".jsonl", ".ndjson"}:
            with open(self.path) as f:
                for line in f:
                    if line.strip():
                        yield json.loads(line)
        else:
            with open(self.path, newline="") as f:
                yield from csv.DictReader(f)

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        groups: dict[str, list[dict]] = defaultdict(list)
        for r in self._rows():
            groups[str(r["session_id"])].append(r)
        for sid, rows in groups.items():
            evs = []
            for r in rows:
                rt = r.get("type")
                if rt not in EVENT_TYPES:
                    if rt and re.fullmatch(r"[\w.\-:]{1,80}", str(rt)) and (rt in self.raw_events or len(self.raw_events) < 500):
                        self.raw_events[rt] = self.raw_events.get(rt, 0) + 1
                    continue
                ts = datetime.fromisoformat(str(r["ts"]).replace("Z", "+00:00"))
                ts = ts if ts.tzinfo else ts.replace(tzinfo=timezone.utc)
                props = r.get("props") or {}
                if isinstance(props, str):
                    props = json.loads(props) if props.strip() else {}
                evs.append(Event(ts=ts, type=r["type"], url=r.get("url") or "", props=props))
            if not evs:
                continue
            evs.sort(key=lambda e: e.ts)
            if not (since <= evs[0].ts < until):
                continue
            f = rows[0]
            flag = lambda k: str(f.get(k, "")).lower() in TRUE  # noqa: E731
            yield RawSession(
                source=self.name, raw_session_id=sid, raw_visitor_id=str(f.get("visitor_id") or sid),
                started_at=evs[0].ts, events=evs,
                consent=Consent(analytics=flag("consent_analytics"), enrichment=flag("consent_enrichment"),
                                research=flag("consent_research")),
                ip=f.get("ip") or None, referrer=f.get("referrer") or "",
                utm={k: f[k] for k in ("utm_source", "utm_medium", "utm_campaign") if f.get(k)},
                device=device_from(f.get("device")), country=f.get("country") or None,
                language=f.get("language") or None,
                declared={k.removeprefix("declared_"): v for k, v in f.items()
                          if k.startswith("declared_") and v not in (None, "")})
