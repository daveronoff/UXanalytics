"""The Claude (Anthropic) API key that admins set in Studio & Admin › Connectors.

One key for the whole app (all sites), kept in the default site's database next to the accounts.

* Encrypted at rest (Fernet, AES-128-CBC + HMAC). The encryption key comes from UXA_ENCRYPTION_KEY,
  or is derived from the pseudonym secret (never the same key). If that secret changes, the stored
  key can't be read any more and the admin is asked to save it again.
* Never sent back to the browser: the status shows only the last 4 characters.
* Never logged, never written to the audit log (only that a key was set or removed, and by whom).
* The server variable ANTHROPIC_API_KEY stays as fallback when no key is saved here.

Saving a key here also switches on AI drafting (as UXA_AI_DRAFTS=1 does); removing it switches it off
again unless the server variable is set.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import logging
import os
import re
from datetime import datetime, timezone
from typing import Optional

log = logging.getLogger(__name__)

KV = "anthropic_api_key"
TEST_MODEL = "claude-opus-5-5"
_KEY_RE = re.compile(r"^sk-ant-[A-Za-z0-9_\-]{20,300}$")


class KeyFormatError(ValueError):
    """A key that can't be saved (wrong format)."""


def _fernet(secret: str):
    from cryptography.fernet import Fernet
    own = os.environ.get("UXA_ENCRYPTION_KEY")
    raw = hashlib.sha256(own.encode()).digest() if own else hmac.new(secret.encode(), b"uxa-ai-key", hashlib.sha256).digest()
    return Fernet(base64.urlsafe_b64encode(raw))


def check_format(key: str) -> str:
    """The key without surrounding spaces, or KeyFormatError."""
    key = (key or "").strip()
    if not _KEY_RE.match(key):
        raise KeyFormatError("This doesn't look like a Claude API key. It starts with “sk-ant-”; copy it again from the Claude Console.")
    return key


def mask(key: str) -> str:
    return f"…{key[-4:]}" if key else ""


class AIKeys:
    def __init__(self, store, secret: str):
        self.store, self.secret = store, secret

    # ------------------------------------------------------------------ stored key
    def _row(self) -> Optional[dict]:
        row = self.store.get_kv(KV)
        return row if isinstance(row, dict) and row.get("token") else None

    def stored(self) -> Optional[str]:
        """The key saved by an admin, decrypted, or None (none saved, or it can't be read)."""
        row = self._row()
        if not row:
            return None
        from cryptography.fernet import InvalidToken
        try:
            return _fernet(self.secret).decrypt(row["token"].encode()).decode()
        except (InvalidToken, ValueError):
            log.warning("The saved Claude API key can't be decrypted (the secret changed?). Save it again in Connectors.")
            return None

    def save(self, key: str, by: str) -> dict:
        key = check_format(key)
        token = _fernet(self.secret).encrypt(key.encode()).decode()
        self.store.set_kv(KV, {"token": token, "last4": key[-4:], "by": by,
                               "at": datetime.now(timezone.utc).isoformat(timespec="seconds")})
        self.store.audit("ai_key_set", {"by": by, "key": mask(key)})
        return self.status()

    def remove(self, by: str) -> dict:
        if self._row():
            self.store.set_kv(KV, {})
            self.store.audit("ai_key_removed", {"by": by})
        return self.status()

    # ------------------------------------------------------------------ what the app uses
    def key(self) -> Optional[str]:
        """The key AI features use: the one saved here, else ANTHROPIC_API_KEY, else None (the SDK
        then looks for an `ant auth login` profile)."""
        return self.stored() or os.environ.get("ANTHROPIC_API_KEY") or None

    def status(self) -> dict:
        row = self._row()
        readable = bool(row) and self.stored() is not None
        env = bool(os.environ.get("ANTHROPIC_API_KEY"))
        source = "admin" if readable else "env" if env else None
        return {
            "source": source,
            "saved": bool(row),
            "unreadable": bool(row) and not readable,
            "last4": row.get("last4") if row else None,
            "set_by": row.get("by") if row else None,
            "set_at": row.get("at") if row else None,
            "env_fallback": env,
            "own_encryption_key": bool(os.environ.get("UXA_ENCRYPTION_KEY")),
            "drafting": drafting_on(self),
        }

    def test(self, key: Optional[str] = None) -> dict:
        """Check a key with one free call (look up the model; no tokens are used)."""
        key = key or self.key()
        if not key:
            return {"ok": False, "error": "No Claude API key is saved, and the server has no ANTHROPIC_API_KEY."}
        try:
            import anthropic
        except ImportError:
            return {"ok": False, "error": "The server is missing the anthropic package (pip install anthropic)."}
        try:
            m = anthropic.Anthropic(api_key=key, timeout=15.0, max_retries=1).models.retrieve(TEST_MODEL)
        except anthropic.AuthenticationError:
            return {"ok": False, "error": "Anthropic doesn't accept this key. It may be wrong, revoked or from another organization."}
        except anthropic.PermissionDeniedError:
            return {"ok": False, "error": f"The key works, but it may not use {TEST_MODEL}. Check its workspace in the Claude Console."}
        except anthropic.NotFoundError:
            return {"ok": False, "error": f"The key works, but {TEST_MODEL} isn't available to it."}
        except anthropic.RateLimitError:
            return {"ok": True, "model": TEST_MODEL, "note": "The key works, but it is rate limited right now."}
        except anthropic.APIStatusError as e:
            return {"ok": False, "error": f"Anthropic answered with HTTP {e.status_code}. Try again later."}
        except anthropic.APIConnectionError:
            return {"ok": False, "error": "The server could not reach the Anthropic API.", "unreachable": True}
        return {"ok": True, "model": getattr(m, "id", TEST_MODEL), "name": getattr(m, "display_name", None)}


# the app's one instance, set when the app starts (create_app); AI features read the key from it
_current: Optional[AIKeys] = None


def use(keys: Optional[AIKeys]) -> None:
    global _current
    _current = keys


def current() -> Optional[AIKeys]:
    return _current


def api_key() -> Optional[str]:
    return _current.key() if _current else os.environ.get("ANTHROPIC_API_KEY") or None


def drafting_on(keys: Optional[AIKeys] = None) -> bool:
    """AI drafting runs when UXA_AI_DRAFTS=1, or when an admin saved a readable key."""
    keys = keys if keys is not None else _current
    return os.environ.get("UXA_AI_DRAFTS") == "1" or bool(keys and keys.stored())
