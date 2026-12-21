"""Claude API key routes (admins only). The key goes in, never out: answers show the last 4 characters."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from ..ai_key import AIKeys, KeyFormatError, check_format


class AIKeyBody(BaseModel):
    key: str


def _who(request: Request) -> str:
    u = getattr(request.state, "user", None)
    return (u or {}).get("email") or "local admin"


def build_ai_router(keys: AIKeys, need) -> APIRouter:
    router = APIRouter(dependencies=[Depends(need("admin"))])

    @router.get("/api/admin/ai-key")
    def ai_key_status() -> dict:
        return keys.status()

    @router.put("/api/admin/ai-key")
    def ai_key_save(body: AIKeyBody, request: Request) -> dict:
        """Check the key with Anthropic first; a key Anthropic turns down is not saved. If Anthropic
        can't be reached, the key is saved anyway and the answer says so."""
        try:
            key = check_format(body.key)
        except KeyFormatError as e:
            raise HTTPException(400, str(e))
        test = keys.test(key)
        if not test.get("ok") and not test.get("unreachable"):
            raise HTTPException(400, f"Not saved. {test.get('error')}")
        status = keys.save(key, _who(request))
        return {**status, "test": test}

    @router.post("/api/admin/ai-key/test")
    def ai_key_test() -> dict:
        out = keys.test()
        if not out.get("ok"):
            raise HTTPException(400, out.get("error") or "The test failed.")
        return {**out, "source": keys.status()["source"]}

    @router.delete("/api/admin/ai-key")
    def ai_key_remove(request: Request) -> dict:
        return keys.remove(_who(request))

    return router
