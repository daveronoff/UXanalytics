"""Company-level enrichment ("which organisations visit us?") from a *truncated* IP.

Only corporate networks resolve to an organisation. Residential ISPs, mobile carriers,
VPNs and hosting providers return None, which in practice means private individuals are
never attributed to an employer. The IP itself is discarded after lookup.
"""
from __future__ import annotations

import ipaddress
import os
from functools import lru_cache
from typing import Protocol

from ..model import Organization


class OrgResolver(Protocol):
    def resolve(self, truncated_ip: str) -> Organization | None: ...


class NullResolver:
    def resolve(self, truncated_ip: str) -> Organization | None:
        return None


class StaticResolver:
    """CIDR -> organisation table. Used by the demo and for known customer ranges."""

    def __init__(self, table: dict[str, Organization]):
        self._nets = [(ipaddress.ip_network(cidr), org) for cidr, org in table.items()]

    def resolve(self, truncated_ip: str) -> Organization | None:
        try:
            addr = ipaddress.ip_address(truncated_ip)
        except ValueError:
            return None
        for net, org in self._nets:
            if addr in net:
                return org
        return None


class IPinfoResolver:
    """ipinfo.io (needs a plan that includes the `company` / `asn.type` fields).

    Sign a DPA with the provider; send only the truncated network address.
    """

    NON_CORPORATE = {"isp", "hosting", "mobile", "education"}

    def __init__(self, token: str | None = None, timeout: float = 3.0):
        self.token = token or os.environ.get("IPINFO_TOKEN")
        self.timeout = timeout

    @lru_cache(maxsize=50_000)
    def resolve(self, truncated_ip: str) -> Organization | None:
        import httpx
        if not self.token:
            return None
        try:
            r = httpx.get(f"https://ipinfo.io/{truncated_ip}/json",
                          params={"token": self.token}, timeout=self.timeout)
            r.raise_for_status()
            data = r.json()
        except Exception:
            return None
        company = data.get("company") or {}
        if company.get("type") in self.NON_CORPORATE or not company.get("name"):
            return None
        return Organization(name=company["name"], domain=company.get("domain"),
                            country=data.get("country"))
