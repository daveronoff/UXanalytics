"""Claude API key in Connectors: admins only, encrypted at rest, never sent back, env var as fallback."""
from __future__ import annotations

import json
import sys
import types

import pytest
from fastapi.testclient import TestClient

from uxa import ai_key
from uxa.store import Store
from tests.test_admin_routing_rbac import _app

KEY = "sk-ant-api03-" + "A1b2C3d4E5f6G7h8I9j0" * 4 + "-WXYZ"


class _Err(Exception):
    def __init__(self, *a, status_code=500, **kw):
        super().__init__(*a)
        self.status_code = status_code


def _fake_anthropic(monkeypatch, accept=KEY, unreachable=False):
    """An anthropic package that accepts one key, without network calls."""
    seen = []
    mod = types.SimpleNamespace(AuthenticationError=type("AuthenticationError", (_Err,), {}),
                                PermissionDeniedError=type("PermissionDeniedError", (_Err,), {}),
                                NotFoundError=type("NotFoundError", (_Err,), {}),
                                RateLimitError=type("RateLimitError", (_Err,), {}),
                                APIStatusError=_Err, APIConnectionError=type("APIConnectionError", (Exception,), {}))

    def client(api_key=None, **kw):
        seen.append(api_key)

        def retrieve(model):
            if unreachable:
                raise mod.APIConnectionError("down")
            if api_key != accept:
                raise mod.AuthenticationError("bad", status_code=401)
            return types.SimpleNamespace(id=model, display_name="Claude Opus 5.5")
        return types.SimpleNamespace(models=types.SimpleNamespace(retrieve=retrieve))
    mod.Anthropic = client
    monkeypatch.setitem(sys.modules, "anthropic", mod)
    return seen


@pytest.fixture(autouse=True)
def _clean_env(monkeypatch):
    for k in ("ANTHROPIC_API_KEY", "UXA_AI_DRAFTS", "UXA_ENCRYPTION_KEY"):
        monkeypatch.delenv(k, raising=False)
    yield
    ai_key.use(None)


def test_stored_encrypted_and_never_in_plain_text(tmp_path):
    db = tmp_path / "k.sqlite"
    keys = ai_key.AIKeys(Store(db), "secret-one-0123456789")
    st = keys.save(KEY, "admin@example.com")
    assert st["source"] == "admin" and st["last4"] == "WXYZ" and KEY not in json.dumps(st)
    assert KEY.encode() not in db.read_bytes()                          # encrypted at rest
    assert KEY not in json.dumps(keys.store.audit_entries(10))           # the audit log has only the last 4
    assert keys.key() == KEY and ai_key.drafting_on(keys)
    # another secret can't read it: the status says so and drafting stays off
    other = ai_key.AIKeys(keys.store, "secret-two-0123456789")
    assert other.key() is None and other.status()["unreadable"] and not ai_key.drafting_on(other)


def test_env_variable_is_the_fallback(tmp_path, monkeypatch):
    keys = ai_key.AIKeys(Store(tmp_path / "k.sqlite"), "s" * 20)
    monkeypatch.setenv("ANTHROPIC_API_KEY", "sk-ant-from-env-" + "x" * 20)
    assert keys.status()["source"] == "env" and keys.key().startswith("sk-ant-from-env")
    keys.save(KEY, "a")
    assert keys.key() == KEY                                             # the admin's key wins
    keys.remove("a")
    assert keys.status()["source"] == "env" and not keys.status()["saved"]


def test_rejects_what_is_not_a_key(tmp_path):
    keys = ai_key.AIKeys(Store(tmp_path / "k.sqlite"), "s" * 20)
    for bad in ("", "hello", "sk-openai-123", "sk-ant-short"):
        with pytest.raises(ai_key.KeyFormatError):
            keys.save(bad, "a")


def test_admin_routes(monkeypatch, tmp_path):
    seen = _fake_anthropic(monkeypatch)
    app = _app(monkeypatch, tmp_path, accounts=True)

    def login(email, pw):
        c = TestClient(app)
        assert c.post("/api/auth/login", json={"email": email, "password": pw}).status_code == 200
        return c
    admin = login("admin@example.com", "admin-password-1")
    assert admin.post("/api/users", json={"email": "ed@example.com", "name": "Ed", "role": "editor",
                                          "password": "editor-pass-1234"}).status_code == 200
    editor = login("ed@example.com", "editor-pass-1234")

    assert admin.get("/api/admin/ai-key").json()["source"] is None
    assert admin.post("/api/admin/ai-key/test").status_code == 400      # nothing to test yet
    # editors can't see or change it
    assert editor.get("/api/admin/ai-key").status_code == 403
    assert editor.put("/api/admin/ai-key", json={"key": KEY}).status_code == 403
    assert editor.delete("/api/admin/ai-key").status_code == 403
    # a key Anthropic turns down is not saved
    wrong = KEY[:-4] + "0000"
    r = admin.put("/api/admin/ai-key", json={"key": wrong})
    assert r.status_code == 400 and "Not saved" in r.json()["detail"] and wrong not in r.text
    assert admin.get("/api/admin/ai-key").json()["saved"] is False
    # the right key: checked, saved, only the last 4 come back
    r = admin.put("/api/admin/ai-key", json={"key": f"  {KEY}\n"})
    assert r.status_code == 200 and KEY not in r.text and r.json()["last4"] == "WXYZ" and r.json()["test"]["ok"]
    assert KEY not in admin.get("/api/admin/ai-key").text and KEY not in admin.get("/api/connectors").text
    assert next(c for c in admin.get("/api/connectors").json() if c["id"] == "ai_drafts")["status"] == "connected"
    assert admin.post("/api/admin/ai-key/test").json()["ok"] and seen[-1] == KEY
    assert ai_key.api_key() == KEY                                       # what drafting uses
    # remove: drafting off again
    assert admin.delete("/api/admin/ai-key").json()["source"] is None
    assert next(c for c in admin.get("/api/connectors").json() if c["id"] == "ai_drafts")["status"] == "available"


def test_saved_when_anthropic_is_unreachable(monkeypatch, tmp_path):
    _fake_anthropic(monkeypatch, unreachable=True)
    client = TestClient(_app(monkeypatch, tmp_path, accounts=False))
    r = client.put("/api/admin/ai-key", json={"key": KEY})
    assert r.status_code == 200 and r.json()["source"] == "admin" and r.json()["test"]["ok"] is False
