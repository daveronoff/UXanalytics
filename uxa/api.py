from __future__ import annotations

import os
import secrets
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal, Optional

from fastapi import Body, Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import json

import yaml

from .analysis.hypotheses import CARD_TEMPLATE, parse_cards
from .connectors.demo import DEFAULT_SOURCES, DemoConnector, demo_resolver
from .engine import Engine, Settings, start_daily_sync
from . import site_settings
from .model import Consent, Event, RawSession

WEB = Path(__file__).parent / "web"


class SyncRequest(BaseModel):
    source: Literal["demo", "mouseflow", "ga4", "file"]
    days: int = Field(90, ge=1, le=400)
    options: dict[str, Any] = {}


class SourceToggle(BaseModel):
    enabled: bool


class CardsUpload(BaseModel):
    content: str = Field(..., max_length=500_000, description="JSON or YAML text of the persona cards")


DEMO_VERSION = 4   # bump when the demo data format changes, so old databases are rebuilt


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



UI_SECTIONS = {"overview", "personas", "journeys", "jobs", "pains", "trends", "assumptions", "orgs", "connectors", "privacy",
               "goals", "page-mapping", "tasks-setup", "conversions"}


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

    # Optional password lock for the whole app (e.g. a shared test deployment).
    # Set UXA_SITE_PASSWORD; the browser then asks for a password (any username).
    # The tracking beacon (/api/collect) and /healthz stay open: website visitors can't log in.
    site_password = os.environ.get("UXA_SITE_PASSWORD")
    if site_password:
        import base64
        import hashlib

        from fastapi.responses import PlainTextResponse

        expected = hashlib.sha256(site_password.encode()).digest()
        open_paths = {"/api/collect", "/healthz"}

        @app.middleware("http")
        async def password_lock(request: Request, call_next):
            if request.url.path in open_paths:
                return await call_next(request)
            header = request.headers.get("authorization", "")
            if header.startswith("Basic "):
                try:
                    decoded = base64.b64decode(header[6:]).decode("utf-8")
                except Exception:
                    decoded = ""
                given = decoded.split(":", 1)[1] if ":" in decoded else ""
                if secrets.compare_digest(hashlib.sha256(given.encode()).digest(), expected):
                    return await call_next(request)
            return PlainTextResponse("Password required.", status_code=401,
                                     headers={"WWW-Authenticate": 'Basic realm="UX Analytics", charset="UTF-8"',
                                              "X-Robots-Tag": "noindex, nofollow"})

    @app.get("/healthz", include_in_schema=False)
    def healthz() -> dict:
        return {"ok": True}

    if demo and eng.data_mode == "demo" and (eng.store.count() == 0 or eng.store.get_kv("demo_version") != DEMO_VERSION):
        eng.load_demo(eng.store.get_kv("sources") or DEFAULT_SOURCES)
        eng.store.set_kv("demo_version", DEMO_VERSION)
    app.state.sync_thread = start_daily_sync(eng)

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
                "organizations", "insights", "metrics", "privacy", "assumptions", "unsupported_hypotheses"):
        app.add_api_route(f"/api/{key}", (lambda k=key: eng.analyze()[k]), methods=["GET"], name=key)

    @app.get("/api/jtbd")
    def jtbd() -> list[dict]:
        return [{"task": t["label"], **t["job"], "dimension": t["job_dimension"], "importance": t["importance"],
                 "satisfaction": t["satisfaction"], "opportunity": t["opportunity"]} for t in eng.analyze()["tasks"]]

    # ------------------------------------------------------------------ connectors & persona cards

    @app.get("/api/connectors")
    def connectors() -> list[dict]:
        return eng.connectors()

    @app.post("/api/connectors/{source}/demo", dependencies=[Depends(require_admin)])
    def toggle_demo_source(source: str, req: SourceToggle) -> dict:
        """Rebuild the demo data as if this source were (dis)connected."""
        try:
            stats = eng.set_source(source, req.enabled)
        except ValueError as e:
            raise HTTPException(400, str(e))
        return {"sources": sorted(eng.sources), "ingest": stats}

    max_upload = int(os.environ.get("UXA_MAX_UPLOAD_MB", "200")) * 1024 * 1024

    @app.post("/api/connectors/{connector_id}/upload", dependencies=[Depends(require_admin)])
    async def upload_export(connector_id: str, request: Request, filename: str = "upload") -> dict:
        """Upload one export file (raw request body; the browser sends the file as is)."""
        import tempfile

        from fastapi.concurrency import run_in_threadpool

        from .connectors.uploads import UploadError
        suffix = Path(filename).suffix.lower()[:10] or ".csv"
        size = 0
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            try:
                async for chunk in request.stream():
                    size += len(chunk)
                    if size > max_upload:
                        raise HTTPException(413, f"The file is larger than {max_upload // (1024 * 1024)} MB. "
                                                 "Split the export, or raise UXA_MAX_UPLOAD_MB.")
                    tmp.write(chunk)
            except HTTPException:
                os.unlink(tmp.name)
                raise
        try:
            if not size:
                raise UploadError("The file is empty.")
            return await run_in_threadpool(eng.upload, connector_id, Path(tmp.name), Path(filename).name)
        except UploadError as e:
            raise HTTPException(400, str(e))
        finally:
            os.unlink(tmp.name)

    @app.post("/api/connectors/mouseflow/test", dependencies=[Depends(require_admin)])
    def mouseflow_test() -> dict:
        """Check the Mouseflow credentials and website without pulling data."""
        out = eng.test_mouseflow()
        if not out.get("ok"):
            raise HTTPException(400, "\n\n".join(x for x in (out.get("error") or "Mouseflow test failed", out.get("detail")) if x))
        return out

    @app.post("/api/connectors/mouseflow/sync", status_code=202, dependencies=[Depends(require_admin)])
    def mouseflow_sync() -> dict:
        """Start pulling the latest Mouseflow recordings in the background (the first run loads the
        backfill period). Poll GET /api/connectors/mouseflow/status until `running` is false."""
        return eng.start_mouseflow_pull("manual")

    @app.get("/api/connectors/mouseflow/status")
    def mouseflow_status() -> dict:
        return eng.mouseflow_status()

    @app.delete("/api/uploads", dependencies=[Depends(require_admin)])
    def back_to_demo() -> dict:
        """Remove all uploaded data and go back to the demo data."""
        return {"ingest": eng.reset_to_demo()}

    # ------------------------------------------------------------------ sync, drafts, continuity

    @app.get("/api/sync")
    def sync_status() -> dict:
        return eng.sync_status()

    @app.post("/api/sync/run", dependencies=[Depends(require_admin)])
    def sync_now() -> dict:
        return eng.run_sync("manual")

    @app.post("/api/drafts/{key}/accept", dependencies=[Depends(require_admin)])
    def accept_draft(key: str) -> dict:
        try:
            return eng.accept_draft(key)
        except KeyError:
            raise HTTPException(404, "No draft for this persona")

    @app.post("/api/drafts/{key}/redraft", dependencies=[Depends(require_admin)])
    def redraft(key: str) -> dict:
        eng.redraft(key)
        return {"ok": True}

    @app.delete("/api/hypotheses/{hypothesis_id}", dependencies=[Depends(require_admin)])
    def remove_hypothesis(hypothesis_id: str) -> dict:
        eng.remove_accepted(hypothesis_id)
        return {"ok": True}

    @app.get("/api/persona-cards/template")
    def cards_template() -> dict:
        return CARD_TEMPLATE

    @app.get("/api/persona-cards")
    def get_cards() -> list[dict]:
        return eng.store.get_kv("persona_cards", []) or []

    @app.post("/api/persona-cards", dependencies=[Depends(require_admin)])
    def upload_cards(req: CardsUpload) -> dict:
        try:
            try:
                data = json.loads(req.content)
            except json.JSONDecodeError:
                data = yaml.safe_load(req.content)
            cards = parse_cards(data)
        except (ValueError, yaml.YAMLError) as e:
            raise HTTPException(400, f"Could not read the persona cards: {e}")
        eng.set_cards(cards)
        return {"cards": len(cards), "report": eng.analyze()["cards"]}

    @app.delete("/api/persona-cards", dependencies=[Depends(require_admin)])
    def delete_cards() -> dict:
        eng.set_cards([])
        return {"cards": 0}

    # ------------------------------------------------------------------ site settings (Goals, Page mapping)

    def _apply(changes: dict) -> None:
        try:
            eng.update_site_settings(changes)
        except site_settings.SettingsError as e:
            raise HTTPException(400, str(e))

    @app.get("/api/settings/goals")
    def get_goals() -> dict:
        return eng.goals_settings()

    @app.put("/api/settings/goals", dependencies=[Depends(require_admin)])
    def put_goals(body: dict = Body(...)) -> dict:
        """{key_conversions: [...], goal_pages: [{pattern, label}]}; a key set to null resets it to taxonomy.yaml."""
        _apply({k: body[k] for k in ("key_conversions", "goal_pages") if k in body})
        return eng.goals_settings()

    @app.get("/api/settings/pages")
    def get_pages() -> dict:
        return eng.pages_settings()

    @app.put("/api/settings/pages", dependencies=[Depends(require_admin)])
    def put_pages(body: dict = Body(...)) -> dict:
        """{custom_pages: [{pattern, topic, stage}], feeling: {...}}; null resets a key to taxonomy.yaml."""
        _apply({k: body[k] for k in ("custom_pages", "feeling") if k in body})
        return eng.pages_settings()

    @app.get("/api/settings/tasks")
    def get_tasks() -> dict:
        return eng.tasks_settings()

    @app.put("/api/settings/tasks", dependencies=[Depends(require_admin)])
    def put_tasks(body: dict = Body(...)) -> dict:
        """{tasks: [{id, label, start, success_goals, success_events, success_pages, steps}]}; null resets to taxonomy.yaml."""
        _apply({k: body[k] for k in ("tasks",) if k in body})
        return eng.tasks_settings()

    @app.get("/api/tasks/{task_id}")
    def task(task_id: str, persona: Optional[str] = None) -> dict:
        d = eng.task_detail(task_id, persona)
        if d is None:
            raise HTTPException(404, "No such task or persona.")
        return d

    @app.get("/api/settings/pages/test")
    def test_page(url: str) -> dict:
        return site_settings.test_url(eng.taxonomy, url[:2000])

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
            return eng.sync_mouseflow("api")
        elif req.source == "ga4":
            from .connectors.ga4 import GA4BigQueryConnector
            conn = GA4BigQueryConnector(o.get("project") or os.environ["GA4_BQ_PROJECT"],
                                        o.get("dataset") or os.environ["GA4_BQ_DATASET"],
                                        key_events=eng.taxonomy.key_conversions or ())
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

    # Every section has its own URL (/trends, /personas/charlie); the app shell routes them in the browser.
    @app.get("/{section}", include_in_schema=False)
    def section(section: str) -> FileResponse:
        if section not in UI_SECTIONS:
            raise HTTPException(status_code=404)
        return FileResponse(WEB / "index.html")

    @app.get("/personas/{persona_id}", include_in_schema=False)
    def persona_page(persona_id: str) -> FileResponse:
        return FileResponse(WEB / "index.html")

    # one item inside a section: a task on /jobs/<task id>, or that task in Setup › Tasks
    @app.get("/{section}/{item}", include_in_schema=False)
    def section_item(section: str, item: str) -> FileResponse:
        if section not in ("jobs", "tasks-setup"):
            raise HTTPException(status_code=404)
        return FileResponse(WEB / "index.html")

    return app
