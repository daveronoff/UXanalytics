"""Low-level privacy primitives: pseudonymisation, PII scrubbing, IP truncation."""
from __future__ import annotations

import hashlib
import hmac
import ipaddress
import re
from datetime import datetime
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

# --------------------------------------------------------------------------- pseudonymisation


class Pseudonymizer:
    """Keyed HMAC-SHA256 pseudonyms (GDPR Art. 4(5), Art. 32).

    * The key is a secret held outside the analytics store, so stored ids cannot be
      reversed or re-linked to vendor ids without it.
    * `rotation` limits linkability over time: with "monthly", the same visitor gets a
      new pseudonym every month, which caps how long a behavioural profile can grow.
      Use "none" only if your DPIA justifies long-term journeys.
    """

    def __init__(self, secret: str, rotation: str = "quarterly"):
        if not secret or len(secret) < 16:
            raise ValueError("UXA_PSEUDONYM_SECRET must be set (>= 16 chars)")
        self._key = secret.encode()
        self.rotation = rotation

    def _period(self, ts: datetime) -> str:
        if self.rotation == "none":
            return "-"
        if self.rotation == "monthly":
            return f"{ts.year}-{ts.month:02d}"
        if self.rotation == "quarterly":
            return f"{ts.year}-Q{(ts.month - 1) // 3 + 1}"
        if self.rotation == "yearly":
            return str(ts.year)
        raise ValueError(f"unknown rotation {self.rotation!r}")

    def __call__(self, kind: str, raw_id: str, ts: datetime) -> str:
        msg = f"{kind}|{self._period(ts)}|{raw_id}".encode()
        return hmac.new(self._key, msg, hashlib.sha256).hexdigest()[:20]


# --------------------------------------------------------------------------- IP handling


def truncate_ip(ip: str | None) -> str | None:
    """IPv4 -> /24, IPv6 -> /48. Used only transiently (geo/org lookup), never stored."""
    if not ip:
        return None
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return None
    prefix = 24 if addr.version == 4 else 48
    return str(ipaddress.ip_network(f"{ip}/{prefix}", strict=False).network_address)


# --------------------------------------------------------------------------- PII scrubbing

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?<!\w)\+?\d[\d \-/()]{7,}\d(?!\w)")
IBAN_RE = re.compile(r"\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}\b")
CARD_RE = re.compile(r"\b(?:\d[ -]?){13,19}\b")
UUIDISH_RE = re.compile(r"\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b", re.I)
LONG_ID_RE = re.compile(r"(?<=/)\d{5,}(?=/|$)")
# Product catalog (order) numbers such as 130-123-154: three groups of three digits joined by
# dashes. They look like a phone number to PHONE_RE but name a product, not a person, so they
# are kept. Phone numbers are not written in this exact 3-3-3 shape.
CATALOG_NO_RE = re.compile(r"\d{3}-\d{3}-\d{3}")

# Query parameters that commonly carry personal data or secrets.
PII_PARAMS = {
    "email", "e-mail", "mail", "name", "firstname", "lastname", "fname", "lname", "phone", "tel",
    "mobile", "address", "street", "zip", "postcode", "token", "auth", "session", "sid", "password",
    "pwd", "key", "apikey", "api_key", "access_token", "code", "state", "user", "userid", "user_id",
    "uid", "customer", "customerid", "account", "iban", "dob", "birthday", "ssn", "gclid", "fbclid",
    "msclkid", "_ga", "_gl", "mc_eid",
}
KEEP_PARAMS = {"utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "q", "query",
               "s", "search", "page", "plan", "tab", "lang"}


def scrub_text(text: str) -> str:
    text = EMAIL_RE.sub("[email]", text)
    text = IBAN_RE.sub("[iban]", text)
    text = CARD_RE.sub("[number]", text)
    text = PHONE_RE.sub(lambda m: m.group(0) if CATALOG_NO_RE.fullmatch(m.group(0)) else "[phone]", text)
    return text


def scrub_url(url: str) -> str:
    """Remove PII-bearing query params and identifiers from paths. Keeps an allow-list only."""
    if not url:
        return url
    parts = urlsplit(url)
    kept = []
    for k, v in parse_qsl(parts.query, keep_blank_values=True):
        kl = k.lower()
        if kl in PII_PARAMS:
            continue
        if kl in KEEP_PARAMS:
            kept.append((k, scrub_text(v)))
        # unknown params are dropped (data minimisation by default)
    path = UUIDISH_RE.sub(":id", parts.path)
    path = LONG_ID_RE.sub(":id", path)
    path = scrub_text(path)
    return urlunsplit(("", "", path or "/", urlencode(kept), ""))


def scrub_search_query(q: str) -> str | None:
    """Search terms are valuable (needs!) but people paste emails/order numbers into them."""
    q = scrub_text(q.strip().lower())
    if not q or len(q) > 120:
        return None
    return q
