"""Weekly briefing routes: everyone reads, editors and admins write a new one."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from .. import ai_service
from ..analysis import briefing


def build_briefing_router(eng, need) -> APIRouter:
    router = APIRouter()

    @router.get("/api/briefing")
    def get_briefing() -> dict:
        h = briefing.history(eng.store)
        svc = ai_service.current()
        site = eng.settings.site
        return {"ai_on": svc.on(), "latest": h[0] if h else None,
                "weeks": [{"week": b.get("week"), "generated_at": b.get("generated_at")} for b in h],
                "budget_left_usd": round(max(0.0, svc.budget(site) - svc.spent(site)), 2) if svc.store else None,
                "model_name": ai_service.MODEL_NAMES[briefing.MODEL]}

    @router.get("/api/briefing/{week}")
    def get_week(week: str) -> dict:
        b = next((b for b in briefing.history(eng.store) if b.get("week") == week), None)
        if not b:
            raise HTTPException(404, "No briefing for this week.")
        return b

    @router.post("/api/briefing", dependencies=[Depends(need("editor"))])
    def write_briefing() -> dict:
        try:
            return briefing.generate(eng, "manual")
        except ai_service.AIUnavailable as e:
            raise HTTPException(400, {"message": e.message, "reason": e.reason})

    return router
