"""Claude API key routes (admins only). The key goes in, never out: answers show the last 4 characters."""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from .. import ai_service
from ..ai_key import AIKeys, KeyFormatError, check_format


class AIKeyBody(BaseModel):
    key: str


class AIBudgetBody(BaseModel):
    usd: float
    site: Optional[str] = None


def _who(request: Request) -> str:
    u = getattr(request.state, "user", None)
    return (u or {}).get("email") or "local admin"


def build_ai_router(keys: AIKeys, need, sites=None) -> APIRouter:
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

    def _sites() -> list[dict]:
        return [{"id": s.id, "name": s.name} for s in sites.all() if s.status == "active"] if sites else []

    @router.get("/api/admin/ai-usage")
    def ai_usage() -> dict:
        """This month's Claude spend per site and feature, the budgets, and the last calls."""
        return ai_service.current().usage(_sites())

    @router.put("/api/admin/ai-budget")
    def ai_budget(body: AIBudgetBody) -> dict:
        if body.usd < 0:
            raise HTTPException(400, "The budget can't be negative.")
        if body.site and sites and body.site not in sites.ids():
            raise HTTPException(400, "Unknown site.")
        ai_service.current().set_budget(body.usd, body.site)
        return ai_service.current().usage(_sites())

    return router
