from __future__ import annotations

import logging
import os
import secrets
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any, Literal, Optional

from fastapi import Body, Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse, Response
from urllib.parse import quote, urlsplit
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import json
import re

import yaml

from .analysis.hypotheses import CARD_TEMPLATE, parse_cards
from .connectors.demo import DEFAULT_SOURCES, DemoConnector, demo_resolver
from .engine import Engine, Settings, start_daily_sync
from . import auth, export, site_settings
from . import sites as site_reg
from .sites import Sites, current_site
from .model import Consent, Event, RawSession

log = logging.getLogger("uxa")
WEB = Path(__file__).parent / "web"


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



UI_SECTIONS = {"overview", "personas", "journeys", "jobs", "pains", "trends", "marketing", "pages", "releases", "backlog", "tracker", "alerts", "assumptions", "orgs", "connectors",
               "privacy", "goals", "page-mapping", "tasks-setup", "conversions", "users", "sites"}


class _CurrentEngine:
    """Stands in for the engine of the site the current request is about (see uxa/sites.py), so every
    route below works on that site's data and setup without naming it."""

    def __init__(self, sites: Sites):
        self._sites = sites

    def __getattr__(self, name: str):
        return getattr(self._sites.engine(current_site.get()), name)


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
    throttle = auth.Throttle()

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
            if not admin_token:
                return  # local/dev mode
            if not authorization or not secrets.compare_digest(authorization, f"Bearer {admin_token}"):
                raise HTTPException(401, "admin token required")
        return dep
    # reachable without signing in: the sign-in page and what it loads, the tracking beacon, health check
    open_exact = {"/healthz", "/api/collect", "/login", "/api/auth/login", "/api/auth/me", "/favicon.ico"}

    def _is_open(path: str) -> bool:
        return path in open_exact or path.startswith("/static/")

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
            if user and request.method not in ("GET", "HEAD", "OPTIONS") and user["id"] != "api-token":
                origin = request.headers.get("origin") or request.headers.get("referer") or ""
                host = request.headers.get("x-forwarded-host") or request.headers.get("host") or ""
                if origin and urlsplit(origin).netloc != host:
                    return JSONResponse({"detail": "This request came from another site."}, status_code=403)
        request.state.user = user
        # which site: header, then ?site=, then the switcher's cookie; only sites this account may open
        path = request.url.path
        asked = request.headers.get(site_reg.HEADER) or request.query_params.get("site")
        wanted = asked or request.cookies.get(site_reg.COOKIE)
        active = [s.id for s in sites.all() if s.status == "active"]
        mine = active if not accounts.enabled or user is None else [s for s in active if auth.site_role(user, s)]
        if wanted in mine:
            sid = wanted
        elif asked and path.startswith("/api/") and not _is_open(path):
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
        client = request.client.host if request.client else "?"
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

    # ------------------------------------------------------------------ sites
    @app.get("/api/sites")
    def list_sites(request: Request) -> dict:
        """The sites this account can open; the one this request is about has current=true."""
        return {"sites": my_sites(request), "default": sites.default}

    @app.get("/api/sites/live", dependencies=[Depends(need("admin"))])
    def get_live_ids() -> dict:
        """Which Mouseflow website and GA4 BigQuery dataset belong to the current site."""
        return eng.live_connections()

    @app.put("/api/sites/live", dependencies=[Depends(need("admin"))])
    def put_live_ids(body: dict = Body(...)) -> dict:
        """{mouseflow_website?, ga4_project?, ga4_dataset?}; an empty value goes back to the server variables."""
        try:
            return eng.set_live_ids({k: body[k] for k in body})
        except ValueError as e:
            raise HTTPException(400, str(e))

    # ------------------------------------------------------------------ adding a site, its setup file (uxa/site_setup.py)
    from fastapi.concurrency import run_in_threadpool
    from . import site_setup as setup

    def _site(sid: str) -> site_reg.SiteInfo:
        info = sites.info(sid)
        if info is None:
            raise HTTPException(404, f"There is no site “{sid[:40]}”.")
        return info

    def _who() -> str:
        u = auth.current_user.get() or {}
        return u.get("email") or "local"

    def _detail(info: site_reg.SiteInfo) -> dict:
        pages = setup.load_paths(info.dir)
        out = {**info.public(), "pages": {"source": pages["source"], "at": pages["at"], "count": len(pages["paths"]),
                                         "sections": setup.section_summary(pages["paths"], depth=1, top=12)},
               "versions": setup.versions(info.dir), "has_setup": (info.dir / "taxonomy.yaml").exists(),
               "editable": not info.builtin or info.overridden or sites.user_dir is not None,
               "persistent": bool(os.environ.get("RAILWAY_VOLUME_MOUNT_PATH") or os.environ.get("UXA_DATA_DIR") or os.environ.get("UXA_DB"))}
        if info.status == "active" and info.id in sites.loaded():
            out["unmatched_visited"] = len(setup.unmatched_from_visits(sites.engine(info.id)))
        return out

    async def _read_pages(info: site_reg.SiteInfo, sitemap: str = "", text: str = "") -> dict:
        """Read the site's page list from its sitemap (fetched by this server, no AI involved) or a pasted list."""
        try:
            if text.strip():
                urls, source = setup.parse_page_list(text), "pasted list"
            else:
                got = await run_in_threadpool(setup.fetch_sitemap, sitemap)
                urls, source = got["urls"], sitemap
        except setup.SetupError as e:
            raise HTTPException(400, str(e))
        paths = setup.to_paths(urls, info.domain)
        if not paths:
            raise HTTPException(400, f"The list has no pages on {info.domain or 'this site'}. Check the address or the domain.")
        setup.save_paths(info.dir, paths, source)
        return {"count": len(paths)}

    @app.get("/api/sites/template", dependencies=[Depends(need("admin"))])
    def site_template() -> Response:
        """The empty, commented setup file (with an invented example) that an AI assistant fills in."""
        return Response(setup.TEMPLATE, media_type="application/x-yaml; charset=utf-8",
                        headers={"Content-Disposition": 'attachment; filename="site-setup-template.yaml"'})

    @app.post("/api/sites", dependencies=[Depends(need("admin"))])
    async def add_site(body: dict = Body(...)) -> dict:
        """{name, domain, sitemap?, pages?}: a new site in draft until its setup file passes the check."""
        name, domain = str(body.get("name") or "").strip(), str(body.get("domain") or "").strip()
        domain = re.sub(r"^https?://", "", domain).split("/")[0].lower()
        if domain and not re.fullmatch(r"[a-z0-9.-]+\.[a-z]{2,}", domain):
            raise HTTPException(400, "Enter the domain like shop.example.com, without https:// or a path.")
        try:
            info = sites.create(name, domain)
        except site_reg.SiteError as e:
            raise HTTPException(400, str(e))
        sitemap_error = None
        if body.get("sitemap") or body.get("pages"):
            try:
                await _read_pages(info, str(body.get("sitemap") or ""), str(body.get("pages") or ""))
            except HTTPException as e:
                sitemap_error = e.detail          # the site exists; the page list can be given again
        default_eng.store.audit("site_added", {"site": info.id, "name": info.name})
        return {**_detail(sites.info(info.id)), "sitemap_error": sitemap_error}

    @app.get("/api/sites/{sid}", dependencies=[Depends(need("admin"))])
    def site_detail(sid: str) -> dict:
        return _detail(_site(sid))

    @app.post("/api/sites/{sid}/pages", dependencies=[Depends(need("admin"))])
    async def site_pages(sid: str, body: dict = Body(...)) -> dict:
        """{sitemap: URL} or {pages: sitemap XML or one address per line}."""
        _site(sid)
        try:
            info = sites.writable(sid)
        except site_reg.SiteError as e:
            raise HTTPException(400, str(e))
        await _read_pages(info, str(body.get("sitemap") or ""), str(body.get("pages") or ""))
        return _detail(sites.info(sid))

    @app.get("/api/sites/{sid}/prompt", dependencies=[Depends(need("admin"))])
    def site_prompt(sid: str) -> dict:
        """The prompt to paste into any AI assistant: the template plus this site's page list."""
        info = _site(sid)
        paths = setup.load_paths(info.dir)["paths"]
        return {"prompt": setup.build_prompt(info.name, info.domain, paths), "pages": len(paths)}

    @app.post("/api/sites/{sid}/check", dependencies=[Depends(need("admin"))])
    def site_check(sid: str, body: dict = Body(...)) -> dict:
        """{content}: check a filled-in setup file without using it."""
        info = _site(sid)
        r = setup.check(str(body.get("content") or "")[:2_000_000], setup.load_paths(info.dir)["paths"])
        r.pop("data", None)
        return r

    def _activate(sid: str, content: str, note: str) -> dict:
        info = _site(sid)
        r = setup.check(content, setup.load_paths(info.dir)["paths"])
        if not r["ok"]:
            r.pop("data", None)
            raise HTTPException(400, {"message": "The file has mistakes, so the site was not changed.", "check": r})
        try:
            info = sites.writable(sid)
        except site_reg.SiteError as e:
            raise HTTPException(400, str(e))
        data = r.pop("data")
        if info.name:          # the name the site was given in the app is the one shown everywhere
            data["site"] = {**(data.get("site") or {}), "name": info.name}
        r["data_site"] = data.get("site") if isinstance(data.get("site"), dict) else {}
        setup.write(info.dir, data)
        version = setup.save_version(info.dir, content, _who(), note, r["stats"])
        if info.status != "active":
            info = sites.write_meta(sid, status="active", domain=info.domain or str((r["data_site"] or {}).get("domain") or "") or None)
        sites.invalidate()
        if sid in sites.loaded():
            sites.engine(sid).reload_site(str(info.dir / "taxonomy.yaml"))
        else:
            sites.engine(sid)
        r.pop("data_site", None)
        default_eng.store.audit("site_setup", {"site": sid, "version": version["n"], "note": note})
        return {"check": r, "version": version, "site": _detail(sites.info(sid))}

    @app.post("/api/sites/{sid}/setup", dependencies=[Depends(need("admin"))])
    async def site_setup_upload(sid: str, body: dict = Body(...)) -> dict:
        """{content, note?}: check the setup file and, if it passes, use it (a new version)."""
        return await run_in_threadpool(_activate, sid, str(body.get("content") or "")[:2_000_000],
                                       str(body.get("note") or "Uploaded"))

    @app.get("/api/sites/{sid}/setup.yaml", dependencies=[Depends(need("admin"))])
    def site_setup_download(sid: str, v: Optional[int] = None) -> Response:
        """The site's setup file as it is now (or version v), to edit and upload again."""
        info = _site(sid)
        try:
            text = setup.read_version(info.dir, v) if v else setup.combine(info.dir)
        except (setup.SetupError, FileNotFoundError):
            raise HTTPException(404, "This site has no setup file yet.")
        name = f"{sid}-setup{f'-v{v}' if v else ''}.yaml"
        return Response(text, media_type="application/x-yaml; charset=utf-8",
                        headers={"Content-Disposition": f'attachment; filename="{name}"'})

    @app.post("/api/sites/{sid}/versions/{n}/restore", dependencies=[Depends(need("admin"))])
    async def site_restore(sid: str, n: int) -> dict:
        try:
            text = setup.read_version(_site(sid).dir, n)
        except setup.SetupError as e:
            raise HTTPException(404, str(e))
        return await run_in_threadpool(_activate, sid, text, f"Restored version {n}")

    @app.get("/api/sites/{sid}/followup", dependencies=[Depends(need("admin"))])
    def site_followup(sid: str) -> dict:
        """A prompt that asks the AI to cover pages no rule matches: visited ones and ones in the sitemap."""
        info = _site(sid)
        if info.status != "active":
            raise HTTPException(400, "Finish the site's setup first.")
        e = sites.engine(sid)
        visited = setup.unmatched_from_visits(e)
        paths = setup.load_paths(info.dir)["paths"]
        missing = [p for p in paths if e.taxonomy.page(p) is None]
        return {"visited": [{"path": p, "visits": n} for p, n in visited[:100]], "visited_count": len(visited),
                "sitemap_unmatched": missing[:100], "sitemap_count": len(missing), "sitemap_pages": len(paths),
                "prompt": setup.followup_prompt(info.name, info.domain, setup.combine(info.dir), visited, missing)
                          if visited or missing else None}

    @app.delete("/api/sites/{sid}", dependencies=[Depends(need("admin"))])
    def remove_site(sid: str) -> dict:
        """Remove a site added in the app. Its folder and database are moved aside (data/sites/.removed), not deleted."""
        info = _site(sid)
        if info.builtin or sid == sites.default:
            raise HTTPException(400, "This site ships with the app and can't be removed.")
        import shutil
        stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
        aside = sites.user_dir / ".removed" / f"{sid}-{stamp}"
        aside.parent.mkdir(parents=True, exist_ok=True)
        sites.forget(sid)
        shutil.move(str(info.dir), str(aside))
        for f in site_reg.data_dir().glob(f"uxa-{sid}.sqlite*"):
            shutil.move(str(f), str(aside / f.name))
        sites.invalidate()
        default_eng.store.audit("site_removed", {"site": sid, "kept_in": str(aside)})
        return {"ok": True}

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
            if request.url.path in open_paths or accounts.enabled:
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

    for key in ("personas", "groups", "tasks", "pains", "needs", "journeys", "journey_map", "trends", "who",
                "organizations", "insights", "metrics", "privacy", "assumptions", "unsupported_hypotheses", "period", "marketing"):
        app.add_api_route(f"/api/{key}", (lambda p=Depends(period), k=key: eng.analyze(**p)[k]), methods=["GET"], name=key)

    @app.get("/api/jtbd")
    def jtbd(p: dict = Depends(period)) -> list[dict]:
        return [{"task": t["label"], **t["job"], "dimension": t["job_dimension"], "importance": t["importance"],
                 "satisfaction": t["satisfaction"], "opportunity": t["opportunity"]} for t in eng.analyze(**p)["tasks"]]

    # ------------------------------------------------------------------ connectors & persona cards

    @app.get("/api/connectors")
    def connectors() -> list[dict]:
        return eng.connectors()

    @app.post("/api/connectors/{source}/demo", dependencies=[Depends(need("admin"))])
    def toggle_demo_source(source: str, req: SourceToggle) -> dict:
        """Rebuild the demo data as if this source were (dis)connected."""
        try:
            stats = eng.set_source(source, req.enabled)
        except ValueError as e:
            raise HTTPException(400, str(e))
        return {"sources": sorted(eng.sources), "ingest": stats}

    max_upload = int(os.environ.get("UXA_MAX_UPLOAD_MB", "200")) * 1024 * 1024

    @app.post("/api/connectors/{connector_id}/upload", dependencies=[Depends(need("admin"))])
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

    @app.post("/api/connectors/{connector_id}/import-link", status_code=202, dependencies=[Depends(need("admin"))])
    def import_link(connector_id: str, req: LinkImport) -> dict:
        """Start importing an export from a Google Drive share link (streamed, sampled on the fly).
        Poll GET /api/connectors/import-link/status until `running` is false."""
        from .connectors.uploads import UploadError
        try:
            return eng.start_link_import(connector_id, req.url[:2000])
        except UploadError as e:
            raise HTTPException(400, str(e))

    @app.get("/api/connectors/import-link/status", dependencies=[Depends(need("admin"))])
    def import_link_status() -> dict:
        return eng.link_import_status()

    @app.post("/api/connectors/mouseflow/test", dependencies=[Depends(need("admin"))])
    def mouseflow_test() -> dict:
        """Check the Mouseflow credentials and website without pulling data."""
        out = eng.test_mouseflow()
        if not out.get("ok"):
            raise HTTPException(400, "\n\n".join(x for x in (out.get("error") or "Mouseflow test failed", out.get("detail")) if x))
        return out

    @app.post("/api/connectors/mouseflow/sync", status_code=202, dependencies=[Depends(need("admin"))])
    def mouseflow_sync() -> dict:
        """Start pulling the latest Mouseflow recordings in the background (the first run loads the
        backfill period). Poll GET /api/connectors/mouseflow/status until `running` is false."""
        return eng.start_mouseflow_pull("manual")

    @app.get("/api/connectors/mouseflow/status")
    def mouseflow_status() -> dict:
        return eng.mouseflow_status()

    @app.delete("/api/uploads", dependencies=[Depends(need("admin"))])
    def back_to_demo() -> dict:
        """Remove all uploaded data and go back to the demo data."""
        try:
            return {"ingest": eng.reset_to_demo()}
        except ValueError as e:
            raise HTTPException(400, str(e))

    # ------------------------------------------------------------------ sync, drafts, continuity

    @app.get("/api/sync")
    def sync_status() -> dict:
        return eng.sync_status()

    @app.post("/api/sync/run", dependencies=[Depends(need("admin"))])
    def sync_now(background: bool = False):
        if background:
            return JSONResponse(status_code=202, content=eng.start_sync("manual"))
        return eng.run_sync("manual")

    @app.post("/api/drafts/{key}/accept", dependencies=[Depends(need("editor"))])
    def accept_draft(key: str) -> dict:
        try:
            return eng.accept_draft(key)
        except KeyError:
            raise HTTPException(404, "No draft for this persona")

    @app.post("/api/drafts/{key}/redraft", dependencies=[Depends(need("editor"))])
    def redraft(key: str) -> dict:
        eng.redraft(key)
        return {"ok": True}

    @app.delete("/api/hypotheses/{hypothesis_id}", dependencies=[Depends(need("editor"))])
    def remove_hypothesis(hypothesis_id: str) -> dict:
        eng.remove_accepted(hypothesis_id)
        return {"ok": True}

    @app.get("/api/persona-cards/template")
    def cards_template() -> dict:
        return CARD_TEMPLATE

    @app.get("/api/persona-cards")
    def get_cards() -> list[dict]:
        return eng.store.get_kv("persona_cards", []) or []

    @app.post("/api/persona-cards", dependencies=[Depends(need("editor"))])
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

    @app.put("/api/persona-cards", dependencies=[Depends(need("editor"))])
    def update_cards(req: CardsUpdate) -> dict:
        if not req.personas:
            eng.set_cards([])
            return {"cards": 0, "personas": [], "report": eng.analyze()["cards"]}
        for i, c in enumerate(req.personas, 1):
            if not (str(c.get("name") or "").strip() or str(c.get("title") or "").strip()):
                raise HTTPException(400, f"Persona card #{i} needs a name or a title.")
        try:
            cards = parse_cards(req.personas)
        except ValueError as e:
            raise HTTPException(400, f"Could not save the persona cards: {e}")
        eng.set_cards(cards)
        return {"cards": len(cards), "personas": cards, "report": eng.analyze()["cards"]}

    @app.delete("/api/persona-cards", dependencies=[Depends(need("editor"))])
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

    @app.put("/api/settings/goals", dependencies=[Depends(need("editor"))])
    def put_goals(body: dict = Body(...)) -> dict:
        """{key_conversions: [...], goal_pages: [{pattern, label}]}; a key set to null resets it to taxonomy.yaml."""
        _apply({k: body[k] for k in ("key_conversions", "goal_pages") if k in body})
        return eng.goals_settings()

    @app.get("/api/settings/pages")
    def get_pages() -> dict:
        return eng.pages_settings()

    @app.put("/api/settings/pages", dependencies=[Depends(need("editor"))])
    def put_pages(body: dict = Body(...)) -> dict:
        """{custom_pages: [{pattern, topic, stage}], feeling: {...}}; null resets a key to taxonomy.yaml."""
        _apply({k: body[k] for k in ("custom_pages", "feeling") if k in body})
        return eng.pages_settings()

    @app.get("/api/export/{section}.csv")
    def export_csv(section: str, request: Request, p: dict = Depends(period), persona: Optional[str] = None,
                   sep: Literal[",", ";"] = ","):
        """The tables behind a section as CSV, for the period and persona chosen in the app."""
        if section not in export.SECTIONS:
            raise HTTPException(404, "No such section.")
        r = eng.analyze(**p)
        try:
            text = export.to_csv(r, section, persona, sep)
        except KeyError:
            raise HTTPException(404, "No such persona in this period.")
        eng.store.audit("export", {"section": section, "period": r["period"]["label"], "persona": persona or "all"})
        return Response(text, media_type="text/csv; charset=utf-8",
                        headers={"Content-Disposition": f'attachment; filename="{export.filename(r, section, persona)}"'})

    # ------------------------------------------------------------------ pains: status and "why"
    @app.put("/api/pains/{pain_id}/status", dependencies=[Depends(need("editor"))])
    def put_pain_status(pain_id: str, body: dict = Body(...)) -> dict:
        """{status?: open|in_progress|fixed|verified, note?, owner?, effort?: S|M|L, ticket?: https://…}"""
        try:
            patch = {f: body[f] for f in ("status", "note", "owner", "effort", "ticket") if f in body}
            return {"pain_status": eng.update_pain(pain_id, patch)}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @app.get("/api/settings/tracker")
    def get_tracker() -> dict:
        return eng.tracker()

    @app.put("/api/settings/tracker", dependencies=[Depends(need("admin"))])
    def put_tracker(body: dict = Body(...)) -> dict:
        try:
            return eng.set_tracker(body)
        except ValueError as e:
            raise HTTPException(400, str(e))

    @app.get("/api/pains/{pain_id}/recordings")
    def pain_recordings(pain_id: str, p: dict = Depends(period)) -> dict:
        """Mouseflow recordings that show this pain, looked up live (nothing is stored)."""
        try:
            return eng.pain_recordings(pain_id, p["start"], p["end"])
        except KeyError:
            raise HTTPException(404, "This pain isn't in the chosen period.")

    # ------------------------------------------------------------------ page explorer
    @app.get("/api/pages")
    def pages(p: dict = Depends(period), persona: Optional[str] = None, device: Optional[str] = None,
              country: Optional[str] = None, region: Optional[str] = None, channel: Optional[str] = None,
              visitor: Optional[Literal["new", "returning", "all"]] = None) -> dict:
        """Every page with visitors, entries, exit rate, time on page, struggle and conversion, for a segment."""
        try:
            return eng.pages(p["start"], p["end"], persona,
                             {"device": device, "country": country, "region": region, "channel": channel,
                              "visitor": visitor})
        except KeyError:
            raise HTTPException(404, "No such persona in this period.")

    # ------------------------------------------------------------------ alerts
    @app.get("/api/alerts", dependencies=[Depends(need("admin"))])
    def get_alerts() -> dict:
        return eng.alerts_view()

    @app.put("/api/alerts", dependencies=[Depends(need("admin"))])
    def put_alerts(body: dict = Body(...)) -> dict:
        from . import alerts as al
        try:
            eng.save_alert_settings(body)
        except al.AlertError as e:
            raise HTTPException(400, str(e))
        return eng.alerts_view()

    @app.post("/api/alerts/check", dependencies=[Depends(need("admin"))])
    def check_alerts() -> dict:
        """Run the alert rules now (they also run after every daily sync)."""
        return {**eng.check_alerts("manual"), **eng.alerts_view()}

    @app.post("/api/alerts/test", dependencies=[Depends(need("admin"))])
    def test_alert() -> dict:
        try:
            return {"delivery": eng.test_alert()}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @app.get("/api/events")
    def get_events() -> dict:
        """Campaigns, releases and other events marked on the charts; the ones logged in the app are editable."""
        return {"events": eng.logged_events(), "kinds": list(eng.EVENT_KINDS)}

    @app.put("/api/events", dependencies=[Depends(need("editor"))])
    def put_events(body: dict = Body(...)) -> dict:
        """{events: [{id?, label, kind: campaign|release|other, start: YYYY-MM-DD, end?}]}: replaces the events logged in the app."""
        try:
            return {"events": eng.save_events(body.get("events") or []), "kinds": list(eng.EVENT_KINDS)}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @app.put("/api/events/{event_id}/targets", dependencies=[Depends(need("editor"))])
    def put_event_targets(event_id: str, body: dict = Body(...)) -> dict:
        """{tasks: [task id], pages: ["/path"]}: what a release or campaign is meant to change."""
        try:
            return {"targets": eng.set_event_targets(event_id, list(body.get("tasks") or []), list(body.get("pages") or []))}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @app.get("/api/releases")
    def releases() -> dict:
        """Before/after numbers for every logged release and campaign."""
        return {"releases": eng.release_impacts(), "k_anonymity": eng.settings.k_anon,
                "tasks": [{"id": t.id, "label": t.label} for t in eng.taxonomy.tasks]}

    @app.get("/api/settings/tasks")
    def get_tasks() -> dict:
        return eng.tasks_settings()

    @app.put("/api/settings/tasks", dependencies=[Depends(need("editor"))])
    def put_tasks(body: dict = Body(...)) -> dict:
        """{tasks: [{id, label, start, success_goals, success_events, success_pages, steps}]}; null resets to taxonomy.yaml."""
        _apply({k: body[k] for k in ("tasks",) if k in body})
        return eng.tasks_settings()

    @app.get("/api/tasks/{task_id}")
    def task(task_id: str, persona: Optional[str] = None, p: dict = Depends(period)) -> dict:
        d = eng.task_detail(task_id, persona, p["start"], p["end"])
        if d is None:
            raise HTTPException(404, "No such task or persona.")
        return d

    @app.get("/api/settings/pages/test")
    def test_page(url: str) -> dict:
        return site_settings.test_url(eng.taxonomy, url[:2000])

    @app.get("/api/privacy/ropa")
    def ropa() -> dict:
        return eng.ropa()

    @app.get("/api/privacy/audit", dependencies=[Depends(need("admin"))])
    def audit() -> list[dict]:
        return eng.store.audit_entries()

    # ------------------------------------------------------------------ admin

    @app.post("/api/sync", dependencies=[Depends(need("admin"))])
    def sync(req: SyncRequest) -> dict:
        o = req.options
        if req.source == "demo":
            from .connectors.demo import DemoConnector
            if not eng.settings.has_demo:
                raise HTTPException(400, "This site has no demo data.")
            conn = DemoConnector(eng.settings.site, visitors=o.get("visitors"), seed=int(o.get("seed", 42)))
        elif req.source == "mouseflow":
            return eng.sync_mouseflow("api")
        elif req.source == "ga4":
            from .connectors.ga4 import GA4BigQueryConnector
            project, dataset = eng.ga4_dataset() or ("", "")
            if not (o.get("project") or project) or not (o.get("dataset") or dataset):
                raise HTTPException(400, "This site has no GA4 BigQuery dataset: set it in Setup › Connectors.")
            conn = GA4BigQueryConnector(o.get("project") or project, o.get("dataset") or dataset,
                                        key_events=eng.taxonomy.key_conversions or ())
        else:
            from .connectors.file import FileConnector
            conn = FileConnector(o["path"], name=o.get("name", "file"))
        return eng.sync(conn, days=req.days)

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

    class _CachedStaticFiles(StaticFiles):
        async def get_response(self, path: str, scope) -> Response:
            response = await super().get_response(path, scope)
            if response.status_code == 200 and "cache-control" not in response.headers:
                if path.startswith(("fonts/", "app/chunks/")):
                    response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
                else:
                    response.headers["Cache-Control"] = "public, no-cache"
            return response

    app.mount("/static", _CachedStaticFiles(directory=WEB), name="static")

    @app.get("/favicon.ico", include_in_schema=False)
    def favicon() -> Response:
        return Response(status_code=204)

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
        if section not in ("jobs", "tasks-setup", "sites"):
            raise HTTPException(status_code=404)
        return FileResponse(WEB / "index.html")

    return app
