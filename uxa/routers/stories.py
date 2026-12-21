"""User story drafts for backlog pains: everyone reads, editors and admins draft."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from .. import ai_service
from ..analysis import stories


class StoryBody(BaseModel):
    pain_id: str


def build_stories_router(eng, need, period) -> APIRouter:
    router = APIRouter()

    @router.get("/api/backlog/stories")
    def list_stories() -> dict:
        return {"ai_on": ai_service.current().on(), "model_name": ai_service.MODEL_NAMES[stories.MODEL],
                "stories": stories.all_stories(eng.store)}

    @router.post("/api/backlog/stories", dependencies=[Depends(need("editor"))])
    def draft_story(body: StoryBody, p: dict = Depends(period)) -> dict:
        try:
            return stories.generate(eng, eng.analyze(**p), body.pain_id)
        except KeyError:
            raise HTTPException(404, {"message": "This pain isn't in the chosen period any more. Reload the page.", "reason": "unknown_pain"})
        except ai_service.AIUnavailable as e:
            raise HTTPException(400, {"message": e.message, "reason": e.reason})

    return router
