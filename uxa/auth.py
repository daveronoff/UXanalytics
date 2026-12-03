"""Accounts, roles and sign-in.

Three roles, each including the one before:
  viewer   reads every insight (overview, personas, journeys, jobs, pains, trends, marketing)
  editor   also changes how things are measured (goals, page mapping, tasks), logs campaigns and
           releases, accepts drafted personas and uploads persona sedcards
  admin    also manages data sources (connectors, uploads, syncs), privacy requests and the users

Sign-in is on when there is at least one account, or when UXA_ADMIN_EMAIL and UXA_ADMIN_PASSWORD
are set: that account is created (or its password reset) as an admin at every start, so an admin can
always get in, also on a fresh database. Without accounts the app stays open as before (local use).

Several sites: an account sees every site with its role, unless it is limited to some sites
(`sites`: {site id: role}). There it has the role given per site, never more than its own role; other
sites stay hidden. Admins always have every site, since they manage the sites and the accounts.

Passwords are stored as scrypt hashes. A signed-in browser holds an HttpOnly, SameSite=Lax cookie
signed with HMAC-SHA256; changing a password or deactivating an account signs out its browsers.
"""
from __future__ import annotations

import base64
import contextvars
import hashlib
import hmac
import json
import os
import re
import secrets
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Optional

ROLES = ("viewer", "editor", "admin")
RANK = {r: i for i, r in enumerate(ROLES)}
ROLE_LABEL = {"viewer": "Viewer", "editor": "Editor", "admin": "Admin"}
ROLE_HINT = {
    "viewer": "Reads all insights.",
    "editor": "Reads all insights, changes goals, page mapping and tasks, and logs campaigns and releases.",
    "admin": "Everything, including connectors, uploads, privacy requests and the users.",
}
COOKIE = "uxa_session"
MIN_PASSWORD = 10
KV = "users"
EMAIL = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,24}$")

# who is acting in the current request, for the audit log
current_user: contextvars.ContextVar[Optional[dict]] = contextvars.ContextVar("uxa_user", default=None)


class AuthError(ValueError):
    pass


def hash_password(pw: str, salt: Optional[bytes] = None) -> str:
    salt = salt or secrets.token_bytes(16)
    h = hashlib.scrypt(pw.encode(), salt=salt, n=2 ** 14, r=8, p=1, dklen=32)
    return "scrypt$" + base64.b64encode(salt).decode() + "$" + base64.b64encode(h).decode()


def check_password(pw: str, stored: str) -> bool:
    try:
        _, salt, h = stored.split("$")
        got = hashlib.scrypt(pw.encode(), salt=base64.b64decode(salt), n=2 ** 14, r=8, p=1, dklen=32)
        return hmac.compare_digest(got, base64.b64decode(h))
    except (ValueError, TypeError):
        return False


def public(u: dict) -> dict:
    """An account as the app may show it: never the password hash."""
    return {k: u.get(k) for k in ("id", "email", "name", "role", "active", "created", "last_login", "sites")}


def site_role(u: Optional[dict], site: str) -> Optional[str]:
    """The role this account has on one site, or None when the site is hidden from it."""
    if not u:
        return None
    if u["role"] == "admin" or not u.get("sites"):
        return u["role"]
    r = u["sites"].get(site)
    if r not in ROLES:
        return None
    return r if RANK[r] <= RANK[u["role"]] else u["role"]


def clean_sites(sites, role: str) -> Optional[dict]:
    """{site id: role} as stored: None means every site (and always for admins)."""
    if role == "admin" or sites is None:
        return None
    if not isinstance(sites, dict) or not sites:
        raise AuthError("Choose at least one site, or give the account every site.")
    out = {}
    for sid, r in sites.items():
        if r not in ROLES or r == "admin":
            raise AuthError("A role per site is viewer or editor.")
        out[str(sid)[:40]] = r
    return out


@dataclass
class Accounts:
    """Accounts live in the app's data store (kv "users"), next to the analysis settings."""
    store: object
    secret: bytes
    session_days: float = 7.0

    # ---------------------------------------------------------------- storage
    def all(self) -> list[dict]:
        return list(self.store.get_kv(KV, []) or [])

    def _save(self, users: list[dict]) -> None:
        self.store.set_kv(KV, users)

    @property
    def enabled(self) -> bool:
        return bool(self.all())

    def by_id(self, uid: str) -> Optional[dict]:
        return next((u for u in self.all() if u["id"] == uid), None)

    def by_email(self, email: str) -> Optional[dict]:
        e = (email or "").strip().lower()
        return next((u for u in self.all() if u["email"] == e), None)

    # ---------------------------------------------------------------- changes
    @staticmethod
    def _check_password(pw: str) -> None:
        if len(pw or "") < MIN_PASSWORD:
            raise AuthError(f"Use at least {MIN_PASSWORD} characters for the password.")

    def create(self, email: str, name: str, role: str, password: str, sites: Optional[dict] = None) -> dict:
        email = (email or "").strip().lower()
        if not EMAIL.match(email):
            raise AuthError("Enter a valid e-mail address.")
        if role not in ROLES:
            raise AuthError("Choose a role: viewer, editor or admin.")
        if self.by_email(email):
            raise AuthError("An account with this e-mail address exists already.")
        self._check_password(password)
        u = {"id": secrets.token_hex(8), "email": email, "name": (name or "").strip()[:80] or email.split("@")[0],
             "role": role, "sites": clean_sites(sites, role), "active": True, "pw": hash_password(password), "pv": 1,
             "created": datetime.now(timezone.utc).isoformat(timespec="seconds"), "last_login": None}
        self._save(self.all() + [u])
        return u

    def update(self, uid: str, actor_id: Optional[str] = None, **changes) -> dict:
        users = self.all()
        u = next((x for x in users if x["id"] == uid), None)
        if u is None:
            raise AuthError("No such account.")
        if "role" in changes and changes["role"] not in ROLES:
            raise AuthError("Choose a role: viewer, editor or admin.")
        new = {**u}
        if changes.get("name") is not None:
            new["name"] = str(changes["name"]).strip()[:80] or u["name"]
        if changes.get("role") is not None:
            new["role"] = changes["role"]
        if "sites" in changes or new["role"] == "admin":
            new["sites"] = clean_sites(changes.get("sites", new.get("sites")), new["role"])
        if changes.get("active") is not None:
            new["active"] = bool(changes["active"])
            if not new["active"]:
                new["pv"] = u.get("pv", 1) + 1          # signs the account out everywhere
        if changes.get("password"):
            self._check_password(changes["password"])
            new["pw"], new["pv"] = hash_password(changes["password"]), u.get("pv", 1) + 1
        if uid == actor_id and (new["role"] != "admin" or not new["active"]) and u["role"] == "admin":
            raise AuthError("You can't take admin rights away from your own account. Ask another admin.")
        rest = [x for x in users if x["id"] != uid] + [new]
        if not any(x["role"] == "admin" and x["active"] for x in rest):
            raise AuthError("At least one active admin has to remain.")
        self._save([new if x["id"] == uid else x for x in users])
        return new

    def delete(self, uid: str, actor_id: Optional[str] = None) -> None:
        users = self.all()
        if uid == actor_id:
            raise AuthError("You can't delete your own account.")
        rest = [x for x in users if x["id"] != uid]
        if len(rest) == len(users):
            raise AuthError("No such account.")
        if not any(x["role"] == "admin" and x["active"] for x in rest):
            raise AuthError("At least one active admin has to remain.")
        self._save(rest)

    def ensure_admin(self, email: str, password: str) -> dict:
        """The account from UXA_ADMIN_EMAIL / UXA_ADMIN_PASSWORD: created if missing, otherwise made an
        active admin again with that password, so it always works as a way in."""
        u = self.by_email(email)
        if u is None:
            return self.create(email, "Admin", "admin", password)
        if u["role"] == "admin" and u["active"] and check_password(password, u["pw"]):
            return u
        users = self.all()
        for x in users:
            if x["id"] == u["id"]:
                x.update(role="admin", active=True)
                if not check_password(password, x["pw"]):
                    x["pw"], x["pv"] = hash_password(password), x.get("pv", 1) + 1
        self._save(users)
        return self.by_id(u["id"])

    # ---------------------------------------------------------------- accounts kept in a variable
    ENV_FIELDS = ("id", "email", "name", "role", "sites", "active", "pw", "pv", "created")

    def to_env(self) -> str:
        """All accounts as one line of JSON for the UXA_USERS variable: a way to keep accounts on a
        host without permanent storage. Holds the scrypt hashes, never a password."""
        return json.dumps([{k: u.get(k) for k in self.ENV_FIELDS} for u in self.all()], separators=(",", ":"))

    def load_env(self, text: str) -> int:
        """Adds the accounts from UXA_USERS that the database doesn't have yet (matched by e-mail
        address). Accounts already stored are left as they are, so changes made in the app win."""
        try:
            items = json.loads(text)
            if not isinstance(items, list):
                raise ValueError
        except ValueError:
            raise AuthError("UXA_USERS is not valid: copy it again from Setup › Users.")
        users, added = self.all(), 0
        for x in items:
            email = str((x or {}).get("email") or "").strip().lower()
            if not EMAIL.match(email) or x.get("role") not in ROLES or not str(x.get("pw", "")).startswith("scrypt$"):
                continue
            if any(u["email"] == email for u in users):
                continue
            users.append({"id": str(x.get("id") or secrets.token_hex(8)), "email": email,
                          "name": str(x.get("name") or email.split("@")[0])[:80], "role": x["role"],
                          "sites": x.get("sites") if isinstance(x.get("sites"), dict) and x["role"] != "admin" else None,
                          "active": bool(x.get("active", True)), "pw": x["pw"], "pv": int(x.get("pv") or 1),
                          "created": x.get("created"), "last_login": None})
            added += 1
        if added:
            self._save(users)
        return added

    # ---------------------------------------------------------------- sign-in
    def login(self, email: str, password: str) -> dict:
        u = self.by_email(email)
        # same answer and similar work whether or not the account exists
        ok = check_password(password or "", u["pw"] if u else hash_password("x" * MIN_PASSWORD))
        if not u or not ok or not u.get("active"):
            raise AuthError("E-mail address or password is not right.")
        users = self.all()
        for x in users:
            if x["id"] == u["id"]:
                x["last_login"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
        self._save(users)
        return u

    def token(self, u: dict) -> str:
        body = base64.urlsafe_b64encode(json.dumps(
            {"u": u["id"], "v": u.get("pv", 1), "e": int(time.time() + self.session_days * 86400)}).encode()).decode()
        sig = hmac.new(self.secret, body.encode(), hashlib.sha256).hexdigest()
        return f"{body}.{sig}"

    def from_token(self, token: Optional[str]) -> Optional[dict]:
        if not token or "." not in token:
            return None
        body, sig = token.rsplit(".", 1)
        if not hmac.compare_digest(sig, hmac.new(self.secret, body.encode(), hashlib.sha256).hexdigest()):
            return None
        try:
            d = json.loads(base64.urlsafe_b64decode(body.encode()))
        except ValueError:
            return None
        if d.get("e", 0) < time.time():
            return None
        u = self.by_id(d.get("u", ""))
        if not u or not u.get("active") or u.get("pv", 1) != d.get("v"):
            return None
        return u


class Throttle:
    """Slows down password guessing: after 5 failed sign-ins for one e-mail address or one client
    within 15 minutes, further tries wait until the window has passed."""
    def __init__(self, limit: int = 5, window: float = 900):
        self.limit, self.window, self.fails = limit, window, {}

    def blocked(self, *keys: str) -> bool:
        now = time.time()
        return any(len([t for t in self.fails.get(k, []) if now - t < self.window]) >= self.limit for k in keys)

    def fail(self, *keys: str) -> None:
        now = time.time()
        for k in keys:
            self.fails[k] = [t for t in self.fails.get(k, []) if now - t < self.window] + [now]

    def clear(self, *keys: str) -> None:
        for k in keys:
            self.fails.pop(k, None)


def session_secret(pseudonym_secret: str) -> bytes:
    """UXA_SESSION_SECRET if set, else a key derived from the pseudonym secret (never the same key)."""
    s = os.environ.get("UXA_SESSION_SECRET")
    if s:
        return s.encode()
    return hmac.new(pseudonym_secret.encode(), b"uxa-session-cookie", hashlib.sha256).digest()
