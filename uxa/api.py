from __future__ import annotations

import json
import logging
import os
import secrets
from datetime import date, timezone
from pathlib import Path
from typing import Optional
from urllib.parse import quote, urlsplit

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse, Response

from . import ai_key, ai_service, auth
from . import sites as site_reg
from .connectors.demo import DEFAULT_SOURCES, DemoConnector, demo_resolver
from .engine import Engine, Settings, start_daily_sync
from .model import Consent, Event, RawSession
from .routers.ai import build_ai_router
from .routers.briefing import build_briefing_router
from .routers.stories import build_stories_router
from .routers.connectors import build_connectors_router
from .routers.settings import build_settings_router
from .routers.share import build_share_router
from .routers.sites import build_sites_router
from .schemas import (
    CollectRequest,
    DEMO_VERSION,
    DSARRequest,
    LoginRequest,
    NewUser,
    PasswordChange,
    SyncRequest,
    UI_SECTIONS,
    ADMIN_PATHS,
    LEGACY_ADMIN,
    BUNDLES,
    LEGACY_BUNDLE,
    UserChange,
    _CachedStaticFiles,
    _CurrentEngine,
    _safe_next,
)
from .sites import Sites, current_site

log = logging.getLogger("uxa")
WEB = Path(__file__).parent / "web"



def create_app(engine: Engine | None = None, sites: Sites | None = None) -> FastAPI:
    """`engine`: use this engine for its site (tests); `sites`: the sites to serve (default: every site
    in config/sites/ and in the data folder, each with its own engine, made when first needed)."""
    demo = os.environ.get("UXA_DEMO", "1") == "1"

    def prepare(e: Engine) -> Engine:
        """A site's engine, ready to serve: demo data built if it has some, daily sync started."""
        if (demo and e.settings.has_demo and e.data_mode == "demo"
                and (e.store.count() == 0 or e.store.get_kv("demo_version") != DEMO_VERSION)):
            e.load_demo(e.store.get_kv("sources") or DEFAULT_SOURCES)
            e.store.set_kv("demo_version", DEMO_VERSION)
        e.sync_thread = start_daily_sync(e)
        return e

    def make_engine(info: site_reg.SiteInfo, is_default: bool) -> Engine:
        if is_default:      # the first site keeps its database, its taxonomy and the server's connector variables
            settings = Settings(site=info.id, taxonomy_path=os.environ.get("UXA_TAXONOMY") or str(info.dir / "taxonomy.yaml"))
        else:
            settings = Settings(site=info.id, taxonomy_path=str(info.dir / "taxonomy.yaml"),
                                db_path=str(site_reg.data_dir() / f"uxa-{info.id}.sqlite"), env_connectors=False)
        return prepare(Engine(settings, resolver=demo_resolver(info.id) if demo and settings.has_demo else None))

    if sites is None:
        if engine is None:
            sites = Sites(make_engine=make_engine)
        else:
            db = engine.settings.db_path
            sites = Sites(default=engine.settings.site, make_engine=make_engine,
                          user_dir=Path(db).parent / "sites" if db != ":memory:" else None, user_sites=db != ":memory:")
    elif sites._make is None:
        sites._make = make_engine
    if engine is not None:
        sites.add_engine(engine.settings.site, prepare(engine))
    default_eng = sites.engine(sites.default)
    for sid in sites.ids():                 # every site's daily sync runs, whether or not someone opens it
        if sid != sites.default:
            try:
                sites.engine(sid)
            except Exception as e:          # one broken site must not keep the others from starting
                log.warning("Site %s could not start: %s", sid, e)
    eng = _CurrentEngine(sites)
    admin_token = os.environ.get("UXA_ADMIN_TOKEN")
    app = FastAPI(title="UX Analytics", version="0.1.0",
                  description="User-centred, GDPR-first analytics: personas, journeys, JTBD, pains.")
    app.add_middleware(GZipMiddleware, minimum_size=1000)
    app.state.engine = default_eng
    app.state.sites = sites

    # ------------------------------------------------------------------ accounts and sign-in
    # accounts are shared by all sites and live in the default site's database, where they always were
    accounts = auth.Accounts(default_eng.store, auth.session_secret(default_eng.settings.secret),
                             float(os.environ.get("UXA_SESSION_DAYS", "7")))
    if os.environ.get("UXA_USERS"):
        try:
            accounts.load_env(os.environ["UXA_USERS"])
        except auth.AuthError as e:
            log.warning("%s", e)
    boot_email, boot_pw = os.environ.get("UXA_ADMIN_EMAIL"), os.environ.get("UXA_ADMIN_PASSWORD")
    # accounts survive a deploy when the database is on a volume, or when they are kept in UXA_USERS
    persistent = bool(os.environ.get("UXA_DB") or os.environ.get("RAILWAY_VOLUME_MOUNT_PATH"))
    if boot_email and boot_pw:
        accounts.ensure_admin(boot_email, boot_pw)
    app.state.accounts = accounts
    # the Claude API key admins set in Connectors: one for all sites, next to the accounts, encrypted
    ai_keys = ai_key.AIKeys(default_eng.store, default_eng.settings.secret)
    ai_key.use(ai_keys)
    app.state.ai_keys = ai_keys
    # every Claude call goes through one service: usage log and monthly budget per site, in the default site's DB
    ai_svc = ai_service.AIService(default_eng.store)
    ai_service.use(ai_svc)
    app.state.ai_service = ai_svc
    throttle = auth.Throttle()

    def client_ip(request: Request) -> str:
        """The caller's address. Behind your own reverse proxy (UXA_TRUST_PROXY=1) that is the last entry of
        X-Forwarded-For, the one your proxy added; a spoofed first entry is ignored. Otherwise the socket's."""
        ip = request.client.host if request.client else ""
        if os.environ.get("UXA_TRUST_PROXY") == "1":
            hops = [h.strip() for h in request.headers.get("x-forwarded-for", "").split(",") if h.strip()]
            ip = hops[-1] if hops else ip
        return ip

    def need(role: str):
        """A route for this role and up (viewer < editor < admin). With accounts, the signed-in
        account's role decides; without accounts the app is open, unless UXA_ADMIN_TOKEN guards changes."""
        def dep(request: Request, authorization: Optional[str] = Header(default=None)) -> None:
            if accounts.enabled:
                u = getattr(request.state, "user", None)
                if u is None:
                    raise HTTPException(401, "Sign in first.")
                have = auth.site_role(u, current_site.get() or sites.default) or "viewer"
                if auth.RANK[have] < auth.RANK[role]:
                    raise HTTPException(403, f"Your role ({auth.ROLE_LABEL[have]}) can't do this. "
                                             f"It needs {auth.ROLE_LABEL[role].lower()} rights: ask an admin.")
                return
            if not admin_token or role == "viewer":
                return  # local/dev mode, or reading-level work (the token guards changes only)
            if not authorization or not secrets.compare_digest(authorization, f"Bearer {admin_token}"):
                raise HTTPException(401, "admin token required")
        return dep
    # reachable without signing in: the sign-in page and what it loads, the tracking beacon, health check
    open_exact = {"/healthz", "/api/collect", "/login", "/api/auth/login", "/api/auth/me", "/favicon.ico"}

    def _is_open(path: str) -> bool:
        return (
            path in open_exact
            or path.startswith("/static/")
            or path.startswith("/share/p/")
            or path.startswith("/api/public/share/")
        )

    @app.middleware("http")
    async def sign_in(request: Request, call_next):
        user = None
        if accounts.enabled:
            header = request.headers.get("authorization", "")
            if admin_token and secrets.compare_digest(header, f"Bearer {admin_token}"):
                user = {"id": "api-token", "email": "admin token", "name": "Admin token", "role": "admin"}
            else:
                user = accounts.from_token(request.cookies.get(auth.COOKIE))
            path = request.url.path
            if user is None and not _is_open(path):
                if path.startswith("/api/") or path in ("/docs", "/openapi.json", "/redoc"):
                    return JSONResponse({"detail": "Sign in first."}, status_code=401)
                nxt = path + (f"?{request.url.query}" if request.url.query else "")
                return RedirectResponse(f"/login?next={quote(nxt)}", status_code=303)
            # a change sent with the sign-in cookie must come from this app's own pages
            if (user and request.method not in ("GET", "HEAD", "OPTIONS") and user["id"] != "api-token"
                    and path != "/api/collect"):
                origin = request.headers.get("origin") or request.headers.get("referer") or ""
                host = request.headers.get("x-forwarded-host") or request.headers.get("host") or ""
                if origin and urlsplit(origin).netloc != host:
                    return JSONResponse({"detail": "This request came from another site."}, status_code=403)
        request.state.user = user
        # which site: header, then ?site=, then the switcher's cookie; only sites this account may open
        path = request.url.path
        asked = request.headers.get(site_reg.HEADER) or request.query_params.get("site")
        beacon = path == "/api/collect"   # a visitor's browser: no sign-in, no switcher cookie, only ?site= / the header
        wanted = asked if beacon else (asked or request.cookies.get(site_reg.COOKIE))
        active = [s.id for s in sites.all() if s.status == "active"]
        mine = active if beacon or not accounts.enabled or user is None else [s for s in active if auth.site_role(user, s)]
        if wanted in mine:
            sid = wanted
        elif asked and path.startswith("/api/") and (beacon or not _is_open(path)):
            return JSONResponse({"detail": f"There is no site “{asked[:40]}” you can open."}, status_code=404)
        elif sites.default in mine:
            sid = sites.default
        elif mine:
            sid = mine[0]
        elif path.startswith("/api/") and not _is_open(path) and path != "/api/auth/logout":
            return JSONResponse({"detail": "Your account has no site to open yet. Ask an admin to give you one."}, status_code=403)
        else:
            sid = sites.default
        request.state.site = sid
        token, site_token = auth.current_user.set(user), current_site.set(sid)
        try:
            response = await call_next(request)
        finally:
            auth.current_user.reset(token)
            current_site.reset(site_token)
        # a link with ?site= opens that site and keeps it chosen
        if request.method == "GET" and request.query_params.get("site") == sid and not path.startswith("/api/"):
            secure = request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"
            response.set_cookie(site_reg.COOKIE, sid, max_age=400 * 86400, samesite="lax", secure=secure, path="/")
        return response

    def my_sites(request: Request) -> list[dict]:
        """The sites this account can open, each with its role there."""
        u = getattr(request.state, "user", None)
        out = []
        for s in sites.all():
            role = (auth.site_role(u, s.id) if accounts.enabled and u else ("admin" if not admin_token else "viewer"))
            if s.status != "active" and role != "admin":
                continue
            if role:
                out.append({**s.public(), "role": role, "current": s.id == getattr(request.state, "site", None)})
        return out

    def _cookie(response: Response, request: Request, value: str, max_age: int) -> None:
        secure = request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"
        response.set_cookie(auth.COOKIE, value, max_age=max_age, httponly=True, samesite="lax", secure=secure, path="/")

    @app.get("/login", include_in_schema=False)
    def login_page(request: Request):
        if not accounts.enabled:
            return RedirectResponse("/", status_code=303)
        if getattr(request.state, "user", None):
            return RedirectResponse(_safe_next(request.query_params.get("next")), status_code=303)
        return FileResponse(WEB / "login.html", headers={"X-Robots-Tag": "noindex, nofollow"})

    @app.post("/api/auth/login")
    def login(request: Request, response: Response, body: LoginRequest) -> dict:
        if not accounts.enabled:
            raise HTTPException(400, "Sign-in is not set up: this app has no accounts.")
        client = client_ip(request) or "?"
        keys = (f"e:{body.email.strip().lower()}", f"c:{client}")
        if throttle.blocked(*keys):
            raise HTTPException(429, "Too many attempts. Wait 15 minutes, then try again.")
        try:
            u = accounts.login(body.email, body.password)
        except auth.AuthError as e:
            throttle.fail(*keys)
            raise HTTPException(401, str(e))
        throttle.clear(*keys)
        _cookie(response, request, accounts.token(u), int(accounts.session_days * 86400))
        token = auth.current_user.set(u)
        eng.store.audit("sign_in", {})
        auth.current_user.reset(token)
        return {"user": auth.public(u), "next": _safe_next(body.next)}

    @app.post("/api/auth/logout")
    def logout(request: Request, response: Response) -> dict:
        _cookie(response, request, "", 0)
        return {"ok": True}

    @app.get("/api/auth/me")
    def me(request: Request) -> dict:
        u = getattr(request.state, "user", None)
        site, mine = getattr(request.state, "site", sites.default), my_sites(request)
        if not accounts.enabled:
            return {"enabled": False, "user": {"name": "Local", "role": "admin" if not admin_token else "viewer"},
                    "roles": auth.ROLE_HINT, "site": site, "sites": mine}
        pub = auth.public(u) if u else None
        if pub:     # the role on the site being looked at (an account limited to sites may have less there)
            pub = {**pub, "account_role": pub["role"], "role": auth.site_role(u, site) or "viewer"}
        return {"enabled": True, "user": pub, "roles": auth.ROLE_HINT, "site": site, "sites": mine if u else [],
                "persistent": persistent, "bootstrap_admin": (boot_email or "").lower() or None}


    app.include_router(build_sites_router(eng, sites, default_eng, need, my_sites))


    @app.post("/api/auth/password")
    def change_password(request: Request, body: PasswordChange) -> dict:
        u = getattr(request.state, "user", None)
        if not accounts.enabled or not u or u["id"] == "api-token":
            raise HTTPException(400, "Sign in with an account first.")
        if not auth.check_password(body.current, u["pw"]):
            raise HTTPException(400, "The current password is not right.")
        try:
            accounts.update(u["id"], u["id"], password=body.new)
        except auth.AuthError as e:
            raise HTTPException(400, str(e))
        eng.store.audit("password_changed", {})
        return {"ok": True, "detail": "Password changed. Other browsers are signed out; sign in again here."}

    @app.get("/api/users", dependencies=[Depends(need("admin"))])
    def list_users() -> dict:
        return {"users": [auth.public(u) for u in accounts.all()], "roles": auth.ROLE_HINT,
                "sites": [{"id": s.id, "name": s.name} for s in sites.all() if s.status == "active"],
                "persistent": persistent, "env_up_to_date": persistent or _env_up_to_date(accounts.to_env()),
                "bootstrap_admin": (boot_email or "").lower() or None}

    def _env_up_to_date(value: str) -> bool:
        try:
            have = sorted(json.dumps(x, sort_keys=True) for x in json.loads(os.environ.get("UXA_USERS") or "[]"))
        except ValueError:
            return False
        return have == sorted(json.dumps(x, sort_keys=True) for x in json.loads(value))

    @app.get("/api/users/env", dependencies=[Depends(need("admin"))])
    def users_env() -> dict:
        """The accounts as the value of UXA_USERS, for hosts without permanent storage."""
        eng.store.audit("users_copied", {"count": len(accounts.all())})
        return {"name": "UXA_USERS", "value": accounts.to_env()}

    @app.post("/api/users", dependencies=[Depends(need("admin"))])
    def add_user(body: NewUser) -> dict:
        try:
            u = accounts.create(body.email, body.name, body.role, body.password, sites=body.sites)
        except auth.AuthError as e:
            raise HTTPException(400, str(e))
        eng.store.audit("user_added", {"account": u["email"], "role": u["role"]})
        return auth.public(u)

    @app.patch("/api/users/{uid}", dependencies=[Depends(need("admin"))])
    def change_user(uid: str, body: UserChange, request: Request) -> dict:
        actor = getattr(request.state, "user", None) or {}
        changes = body.model_dump(exclude_none=True)
        if changes.pop("all_sites", None):
            changes["sites"] = None
        if "sites" in changes and changes["sites"] is not None:
            unknown = set(changes["sites"]) - set(sites.ids())
            if unknown:
                raise HTTPException(400, f"There is no site “{sorted(unknown)[0]}”.")
        try:
            u = accounts.update(uid, actor.get("id"), **changes)
        except auth.AuthError as e:
            raise HTTPException(400, str(e))
        eng.store.audit("user_changed", {"account": u["email"], **{k: v for k, v in changes.items()
                                                                    if k != "password"},
                                         **({"password": "reset"} if body.password else {})})
        return auth.public(u)

    @app.delete("/api/users/{uid}", dependencies=[Depends(need("admin"))])
    def remove_user(uid: str, request: Request) -> dict:
        actor = getattr(request.state, "user", None) or {}
        u = accounts.by_id(uid)
        try:
            accounts.delete(uid, actor.get("id"))
        except auth.AuthError as e:
            raise HTTPException(400, str(e))
        eng.store.audit("user_removed", {"account": u["email"] if u else uid})
        return {"ok": True}

    # Optional password lock for the whole app (e.g. a shared test deployment). Not used once accounts exist.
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
            p = request.url.path
            if (
                p in open_paths
                or p.startswith("/share/p/")
                or p.startswith("/api/public/share/")
                or p.startswith("/static/")
                or accounts.enabled
            ):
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

    app.state.sync_thread = getattr(default_eng, "sync_thread", None)


    # ------------------------------------------------------------------ read (cohort-level only)

    # Every read takes an optional period: ?from=2026-11-01&to=2026-11-30 (default: the last 30 days).
    # All numbers in one response belong to that period; changes compare it with the period of the
    # same length right before it.
    def period(period: Optional[str] = Query(None, description="7d, 30d, 90d, month or month:YYYY-MM"),
               from_: Optional[date] = Query(None, alias="from"), to: Optional[date] = None) -> dict:
        try:
            start, end, name = eng.parse_period(period, from_, to)
        except ValueError as e:
            raise HTTPException(400, str(e))
        return {"start": start, "end": end, "name": name}

    @app.get("/api/analysis")
    def analysis(p: dict = Depends(period)) -> dict:
        return eng.analyze(**p)

    for key in ("personas", "groups", "dormant_personas", "tasks", "jobs", "pains", "needs", "journeys", "journey_map", "trends", "who",
                "organizations", "insights", "metrics", "privacy", "assumptions", "unsupported_hypotheses", "period", "marketing"):
        app.add_api_route(f"/api/{key}", (lambda p=Depends(period), k=key: eng.analyze(**p)[k]), methods=["GET"], name=key)

    @app.get("/api/jtbd")
    def jtbd(p: dict = Depends(period)) -> list[dict]:
        return [{"id": j["id"], "task": j["label"], **j["job"], "dimension": j["job_dimension"],
                 "importance": j["importance"], "satisfaction": j["satisfaction"], "opportunity": j["opportunity"],
                 "task_ids": j["task_ids"]}
                for j in eng.analyze(**p)["jobs"]]


    app.include_router(build_connectors_router(eng, need))
    app.include_router(build_ai_router(ai_keys, need, sites))
    app.include_router(build_briefing_router(eng, need))
    app.include_router(build_stories_router(eng, need, period))
    app.include_router(build_settings_router(eng, need, period))
    app.include_router(build_share_router(eng, sites, default_eng, need))

    # ------------------------------------------------------------------ admin

    @app.post("/api/sync", dependencies=[Depends(need("admin"))])
    def sync(req: SyncRequest) -> dict:
        o = req.options
        if req.source == "demo":
            from .connectors.demo import DemoConnector
            if not eng.settings.has_demo:
                raise HTTPException(400, "This site has no demo data.")
            try:
                visitors = None if o.get("visitors") in (None, "") else int(o["visitors"])
                seed = int(o.get("seed", 42))
            except (TypeError, ValueError):
                raise HTTPException(400, "The demo's visitors and seed must be whole numbers.")
            if visitors is not None and not 1 <= visitors <= 100000:
                raise HTTPException(400, "The demo's visitors must be between 1 and 100000.")
            conn = DemoConnector(eng.settings.site, visitors=visitors, seed=seed)
        elif req.source == "mouseflow":
            return eng.sync_mouseflow("api")
        elif req.source == "ga4":
            from .connectors.ga4 import GA4BigQueryConnector
            project, dataset = eng.ga4_dataset() or ("", "")
            if not (o.get("project") or project) or not (o.get("dataset") or dataset):
                raise HTTPException(400, "This site has no GA4 BigQuery dataset: set it in Setup › Connectors.")
            conn = GA4BigQueryConnector(o.get("project") or project, o.get("dataset") or dataset,
                                        key_events=eng.taxonomy.conversion_names)
        else:
            from .connectors.file import FileConnector
            raw = str(o.get("path") or "").strip()
            if not raw:
                raise HTTPException(400, "Give the path of the file to import.")
            roots = [site_reg.data_dir()] + ([Path(os.environ["UXA_IMPORT_DIR"])] if os.environ.get("UXA_IMPORT_DIR") else [])
            try:
                path = Path(raw).resolve()
                inside = any(path.is_relative_to(r.resolve()) for r in roots)
            except (OSError, ValueError):
                raise HTTPException(400, "That path can't be read.")
            if not inside:
                raise HTTPException(400, "Files can only be imported from the data folder (or UXA_IMPORT_DIR).")
            if not path.is_file():
                raise HTTPException(400, "There is no such file in the data folder.")
            conn = FileConnector(path, name=str(o.get("name") or "file")[:40])
        try:
            return eng.sync(conn, days=req.days)
        except (OSError, ValueError, KeyError) as e:
            raise HTTPException(400, f"The import failed: {str(e)[:200] or type(e).__name__}")

    @app.post("/api/dsar/export", dependencies=[Depends(need("admin"))])
    def dsar_export(req: DSARRequest) -> dict:
        return eng.dsar_export(req.source, req.visitor_id)

    @app.post("/api/dsar/erase", dependencies=[Depends(need("admin"))])
    def dsar_erase(req: DSARRequest) -> dict:
        return eng.dsar_erase(req.source, req.visitor_id)

    # ------------------------------------------------------------------ first-party collector

    @app.post("/api/collect", status_code=202)
    def collect(req: CollectRequest, request: Request) -> dict:
        """First-party beacon. The client IP is used for company lookup (if consented) and dropped."""
        if not req.consent.get("analytics"):
            return {"accepted": False, "reason": "no analytics consent"}
        ip = client_ip(request)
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

    app.mount("/static", _CachedStaticFiles(directory=WEB), name="static")

    @app.get("/favicon.ico", include_in_schema=False)
    def favicon() -> Response:
        return Response(status_code=204)

    @app.get("/", include_in_schema=False)
    def index() -> FileResponse:
        return FileResponse(WEB / "index.html")

    # The admin area (Studio & Admin): /admin and one URL per view. The pages themselves are the same app;
    # what a role may see and change is checked by the app and by every API route it calls.
    def _admin_page(request: Request) -> Response:
        # viewers have no admin area: they go back to the Overview instead of a page full of locked forms
        u = getattr(request.state, "user", None)
        if accounts.enabled and u is not None:
            have = auth.site_role(u, current_site.get() or sites.default) or "viewer"
            if auth.RANK[have] < auth.RANK["editor"]:
                return RedirectResponse("/", status_code=303)
        return FileResponse(WEB / "index.html")

    @app.get("/admin", include_in_schema=False)
    def admin_home(request: Request) -> Response:
        return _admin_page(request)

    @app.get("/admin/{section}", include_in_schema=False)
    def admin_section(section: str, request: Request) -> Response:
        if section == "tracker":       # left out of the admin area for now (decision 2026-12-17)
            return RedirectResponse("/admin", status_code=301)
        if section == "tasks":
            return RedirectResponse("/admin/jtbd", status_code=301)
        if section not in ADMIN_PATHS:
            raise HTTPException(status_code=404)
        return _admin_page(request)

    # one item inside an admin view: a job, a goal or a site
    @app.get("/admin/{section}/{item}", include_in_schema=False)
    def admin_item(section: str, item: str, request: Request) -> Response:
        if section == "tasks":         # a task's rules are part of its job: the page finds the job by the task's id
            return RedirectResponse(f"/admin/jtbd/{quote(item, safe=':')}", status_code=301)
        if section not in ("goals", "jtbd", "sites"):
            raise HTTPException(status_code=404)
        return _admin_page(request)

    def _legacy(section: str, item: str, request: Request) -> RedirectResponse:
        target = "/admin" + (f"/{LEGACY_ADMIN[section]}" if LEGACY_ADMIN[section] else "")
        if item:
            target += "/" + quote(item, safe=":")
        if request.url.query:
            target += "?" + request.url.query
        return RedirectResponse(target, status_code=301)

    # Every section has its own URL (/trends, /personas/charlie); the app shell routes them in the browser.
    @app.get("/{section}", include_in_schema=False)
    def section(section: str, request: Request) -> Response:
        if section in LEGACY_ADMIN:
            return _legacy(section, "", request)
        if section in LEGACY_BUNDLE:
            return RedirectResponse(LEGACY_BUNDLE[section] + (f"?{request.url.query}" if request.url.query else ""), status_code=301)
        if section not in UI_SECTIONS:
            raise HTTPException(status_code=404)
        return FileResponse(WEB / "index.html")

    @app.get("/personas/{persona_id}", include_in_schema=False)
    def persona_page(persona_id: str) -> FileResponse:
        return FileResponse(WEB / "index.html")

    # one item inside a section: a task on /jobs/<task id>; old setup URLs with an item redirect to /admin
    @app.get("/{section}/{item}", include_in_schema=False)
    def section_item(section: str, item: str, request: Request) -> Response:
        if section in ("tasks-setup", "sites", "jtbd-setup"):
            return _legacy(section, item, request)
        if section != "jobs" and item not in BUNDLES.get(section, ()):
            raise HTTPException(status_code=404)
        return FileResponse(WEB / "index.html")

    return app
