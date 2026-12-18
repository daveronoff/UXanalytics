"""Pydantic request models and shared FastAPI helpers for uxa.api."""
from __future__ import annotations

from datetime import datetime
from typing import Any, Literal, Optional

from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .sites import Sites, current_site


class LinkImport(BaseModel):
    url: str


class SyncRequest(BaseModel):
    source: Literal["demo", "mouseflow", "ga4", "file"]
    days: int = Field(90, ge=1, le=400)
    options: dict[str, Any] = {}


class SourceToggle(BaseModel):
    enabled: bool


class CardsUpload(BaseModel):
    content: str = Field(..., max_length=500_000, description="JSON or YAML text of the persona cards")


class CardsUpdate(BaseModel):
    personas: list[dict[str, Any]] = Field(..., max_length=30, description="Edited list of persona cards")


DEMO_VERSION = 5   # bump when the demo data format changes, so old databases are rebuilt


class LoginRequest(BaseModel):
    email: str = Field(..., max_length=254)
    password: str = Field(..., max_length=200)
    next: Optional[str] = Field(None, max_length=500)


class PasswordChange(BaseModel):
    current: str = Field(..., max_length=200)
    new: str = Field(..., max_length=200)


class NewUser(BaseModel):
    email: str = Field(..., max_length=254)
    name: str = Field("", max_length=80)
    role: Literal["viewer", "editor", "admin"] = "viewer"
    password: str = Field(..., max_length=200)
    sites: Optional[dict[str, Literal["viewer", "editor"]]] = None   # None: every site


class UserChange(BaseModel):
    name: Optional[str] = Field(None, max_length=80)
    role: Optional[Literal["viewer", "editor", "admin"]] = None
    sites: Optional[dict[str, Literal["viewer", "editor"]]] = None   # with all_sites=False: {site id: role}
    all_sites: Optional[bool] = None
    active: Optional[bool] = None
    password: Optional[str] = Field(None, max_length=200)


def _safe_next(nxt: Optional[str]) -> str:
    """Only a path inside this app: never another site after signing in."""
    if not nxt or not nxt.startswith("/") or nxt.startswith("//") or "\\" in nxt:
        return "/"
    return nxt


class DSARRequest(BaseModel):
    source: str
    visitor_id: str = Field(..., description="The raw id as known to the source (e.g. GA client id)")


class CollectEvent(BaseModel):
    ts: datetime
    type: str
    url: str = ""
    props: dict[str, Any] = {}


class CollectRequest(BaseModel):
    session_id: str = Field(..., max_length=64)
    visitor_id: str = Field(..., max_length=64)
    consent: dict[str, bool]
    events: list[CollectEvent] = Field(..., max_length=500)
    referrer: str = ""
    utm: dict[str, str] = {}
    device: str = "desktop"
    language: Optional[str] = None
    declared: dict[str, Any] = {}



# Insights sections, each at its own URL (/trends, /personas/charlie); the app shell routes them in the browser.
UI_SECTIONS = {"overview", "personas", "journeys", "jobs", "pains", "trends", "traffic", "trust", "conversions"}
# Bundled destinations and the sub-paths of their tabs (/traffic/channels, /pains/needs); keep in step with
# BUNDLE_PATH in frontend/src/router.ts.
BUNDLES = {"traffic": {"channels", "organisations"}, "trends": {"impact"}, "trust": {"privacy"}, "pains": {"signals", "needs"}}
# Old URLs of views that now are a tab of a bundled destination (permanent redirect).
LEGACY_BUNDLE = {"pages": "/traffic", "marketing": "/traffic/channels", "orgs": "/traffic/organisations",
                 "releases": "/trends/impact", "assumptions": "/trust", "privacy": "/trust/privacy", "backlog": "/pains"}
# The admin area: /admin, and /admin/<path> for each of its views (keep in step with frontend/src/router.ts).
ADMIN_PATHS = {"page-mapping", "goals", "jtbd", "tasks", "personas", "releases", "connectors", "alerts", "sites", "users", "privacy"}
# Old setup URLs and where they live now. Bookmarks and links keep working through a permanent redirect.
LEGACY_ADMIN = {"connectors": "connectors", "goals": "goals", "page-mapping": "page-mapping", "jtbd-setup": "jtbd",
                "tasks-setup": "tasks", "sites": "sites", "users": "users", "alerts": "alerts", "tracker": ""}


class _CurrentEngine:
    """Stands in for the engine of the site the current request is about (see uxa/sites.py), so every
    route below works on that site's data and setup without naming it."""

    def __init__(self, sites: Sites):
        self._sites = sites

    def __getattr__(self, name: str):
        return getattr(self._sites.engine(current_site.get()), name)



class _CachedStaticFiles(StaticFiles):
    async def get_response(self, path: str, scope) -> Response:
        response = await super().get_response(path, scope)
        if response.status_code == 200 and "cache-control" not in response.headers:
            if path.startswith(("fonts/", "app/chunks/")):
                response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            else:
                response.headers["Cache-Control"] = "public, no-cache"
        return response
