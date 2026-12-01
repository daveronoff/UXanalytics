from __future__ import annotations

from datetime import datetime
from typing import Iterable, Protocol

from ..model import RawSession


class Connector(Protocol):
    name: str

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        """Yield sessions that *started* in [since, until)."""
        ...


def device_from(value: str | None) -> str:
    v = (value or "").lower()
    if v in {"mobile", "phone", "smartphone"}:
        return "mobile"
    if v == "tablet":
        return "tablet"
    return "desktop"
