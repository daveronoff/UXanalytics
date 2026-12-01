from __future__ import annotations

import os
import secrets
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .connectors.demo import DemoConnector, demo_resolver
from .engine import Engine, Settings
from .model import Consent, Event, RawSession

WEB = Path(__file__).parent / "web"


class SyncRequest(BaseModel):
    source: Literal["demo", "mouseflow", "ga4", "file"]
    days: int = Field(90, ge=1, le=400)
    options: dict[str, Any] = {}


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



def create_app(engine: Engine | None = None) -> FastAPI:
    demo = os.environ.get("UXA_DEMO", "1") == "1"
    if engine is None:
        settings = Settings()
        engine = Engine(settings, resolver=demo_resolver(settings.site) if demo else None)
    eng = engine
    admin_token = os.environ.get("UXA_ADMIN_TOKEN")
    app = FastAPI(title="UX Analytics", version="0.1.0",
                  description="User-centred, GDPR-first analytics: personas, journeys, JTBD, pains.")
    app.state.engine = eng

    if demo and eng.store.count() == 0:
        eng.sync(DemoConnector(eng.settings.site))

    def require_admin(authorization: Optional[str] = Header(default=None)) -> None:
        if not admin_token:
            return  # local/dev mode
        if not authorization or not secrets.compare_digest(authorization, f"Bearer {admin_token}"):
            raise HTTPException(401, "admin token required")

    # ------------------------------------------------------------------ read (cohort-level only)

    @app.get("/api/analysis")
    def analysis() -> dict:
        return eng.analyze()

    for key in ("personas", "groups", "tasks", "pains", "needs", "journeys", "journey_map", "trends", "who",
                "organizations", "insights", "metrics", "privacy"):
        app.add_api_route(f"/api/{key}", (lambda k=key: eng.analyze()[k]), methods=["GET"], name=key)

    @app.get("/api/jtbd")
    def jtbd() -> list[dict]:
        return [{"task": t["label"], **t["job"], "dimension": t["job_dimension"], "importance": t["importance"],
                 "satisfaction": t["satisfaction"], "opportunity": t["opportunity"]} for t in eng.analyze()["tasks"]]

    @app.get("/api/privacy/ropa")
    def ropa() -> dict:
        return eng.ropa()

    @app.get("/api/privacy/audit", dependencies=[Depends(require_admin)])
    def audit() -> list[dict]:
        return eng.store.audit_entries()

    # ------------------------------------------------------------------ admin

    @app.post("/api/sync", dependencies=[Depends(require_admin)])
    def sync(req: SyncRequest) -> dict:
        o = req.options
        if req.source == "demo":
            from .connectors.demo import DemoConnector
            conn = DemoConnector(eng.settings.site, visitors=o.get("visitors"), seed=int(o.get("seed", 42)))
        elif req.source == "mouseflow":
            from .connectors.mouseflow import MouseflowConnector
            conn = MouseflowConnector(os.environ["MOUSEFLOW_EMAIL"], os.environ["MOUSEFLOW_API_KEY"],
                                      o.get("website_id") or os.environ["MOUSEFLOW_WEBSITE_ID"],
                                      region=o.get("region", os.environ.get("MOUSEFLOW_REGION", "eu")))
        elif req.source == "ga4":
            from .connectors.ga4 import GA4BigQueryConnector
            conn = GA4BigQueryConnector(o.get("project") or os.environ["GA4_BQ_PROJECT"],
                                        o.get("dataset") or os.environ["GA4_BQ_DATASET"])
        else:
            from .connectors.file import FileConnector
            conn = FileConnector(o["path"], name=o.get("name", "file"))
        return eng.sync(conn, days=req.days)

    @app.post("/api/dsar/export", dependencies=[Depends(require_admin)])
    def dsar_export(req: DSARRequest) -> dict:
        return eng.dsar_export(req.source, req.visitor_id)

    @app.post("/api/dsar/erase", dependencies=[Depends(require_admin)])
    def dsar_erase(req: DSARRequest) -> dict:
        return eng.dsar_erase(req.source, req.visitor_id)

    # ------------------------------------------------------------------ first-party collector

    @app.post("/api/collect", status_code=202)
    def collect(req: CollectRequest, request: Request) -> dict:
        """First-party beacon. The client IP is used for company lookup (if consented) and dropped."""
        if not req.consent.get("analytics"):
            return {"accepted": False, "reason": "no analytics consent"}
        ip = request.client.host if request.client else ""
        if os.environ.get("UXA_TRUST_PROXY") == "1":   # only behind your own reverse proxy
            ip = request.headers.get("x-forwarded-for", ip).split(",")[0].strip()
        evs = [Event(ts=e.ts if e.ts.tzinfo else e.ts.replace(tzinfo=timezone.utc), type=e.type, url=e.url,
                     props=e.props) for e in req.events]
        if not evs:
            return {"accepted": False, "reason": "no events"}
        raw = RawSession(source="collector", raw_session_id=req.session_id, raw_visitor_id=req.visitor_id,
                         started_at=min(e.ts for e in evs), events=evs,
                         consent=Consent(**{k: bool(req.consent.get(k)) for k in ("analytics", "enrichment", "research")}),
                         ip=ip or None, referrer=req.referrer, utm=req.utm, device=req.device,
                         language=req.language, declared=req.declared)
        eng.ingest([raw])
        return {"accepted": True}

    # ------------------------------------------------------------------ UI

    app.mount("/static", StaticFiles(directory=WEB), name="static")

    @app.get("/", include_in_schema=False)
    def index() -> FileResponse:
        return FileResponse(WEB / "index.html")

    return app
