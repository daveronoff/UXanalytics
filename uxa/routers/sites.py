"""Site management and setup-wizard routes."""
from __future__ import annotations

import os
import re
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Body, Depends, HTTPException, Request
from fastapi.responses import Response

from .. import auth
from .. import sites as site_reg


def build_sites_router(eng, sites: site_reg.Sites, default_eng, need, my_sites) -> APIRouter:
    router = APIRouter()

    # ------------------------------------------------------------------ sites
    @router.get("/api/sites")
    def list_sites(request: Request) -> dict:
        """The sites this account can open; the one this request is about has current=true."""
        return {"sites": my_sites(request), "default": sites.default}

    @router.get("/api/sites/live", dependencies=[Depends(need("admin"))])
    def get_live_ids() -> dict:
        """Which Mouseflow website and GA4 BigQuery dataset belong to the current site."""
        return eng.live_connections()

    @router.put("/api/sites/live", dependencies=[Depends(need("admin"))])
    def put_live_ids(body: dict = Body(...)) -> dict:
        """{mouseflow_website?, ga4_project?, ga4_dataset?}; an empty value goes back to the server variables."""
        try:
            return eng.set_live_ids({k: body[k] for k in body})
        except ValueError as e:
            raise HTTPException(400, str(e))

    # ------------------------------------------------------------------ adding a site, its setup file (uxa/site_setup.py)
    from fastapi.concurrency import run_in_threadpool
    from .. import site_setup as setup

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

    @router.get("/api/sites/template", dependencies=[Depends(need("admin"))])
    def site_template() -> Response:
        """The empty, commented setup file (with an invented example) that an AI assistant fills in."""
        return Response(setup.TEMPLATE, media_type="application/x-yaml; charset=utf-8",
                        headers={"Content-Disposition": 'attachment; filename="site-setup-template.yaml"'})

    @router.post("/api/sites", dependencies=[Depends(need("admin"))])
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

    @router.get("/api/sites/{sid}", dependencies=[Depends(need("admin"))])
    def site_detail(sid: str) -> dict:
        return _detail(_site(sid))

    @router.post("/api/sites/{sid}/pages", dependencies=[Depends(need("admin"))])
    async def site_pages(sid: str, body: dict = Body(...)) -> dict:
        """{sitemap: URL} or {pages: sitemap XML or one address per line}."""
        _site(sid)
        try:
            info = sites.writable(sid)
        except site_reg.SiteError as e:
            raise HTTPException(400, str(e))
        await _read_pages(info, str(body.get("sitemap") or ""), str(body.get("pages") or ""))
        return _detail(sites.info(sid))

    @router.get("/api/sites/{sid}/prompt", dependencies=[Depends(need("admin"))])
    def site_prompt(sid: str) -> dict:
        """The prompt to paste into any AI assistant: the template plus this site's page list."""
        info = _site(sid)
        paths = setup.load_paths(info.dir)["paths"]
        return {"prompt": setup.build_prompt(info.name, info.domain, paths), "pages": len(paths)}

    @router.post("/api/sites/{sid}/check", dependencies=[Depends(need("admin"))])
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

    @router.post("/api/sites/{sid}/setup", dependencies=[Depends(need("admin"))])
    async def site_setup_upload(sid: str, body: dict = Body(...)) -> dict:
        """{content, note?}: check the setup file and, if it passes, use it (a new version)."""
        return await run_in_threadpool(_activate, sid, str(body.get("content") or "")[:2_000_000],
                                       str(body.get("note") or "Uploaded"))

    @router.get("/api/sites/{sid}/setup.yaml", dependencies=[Depends(need("admin"))])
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

    @router.post("/api/sites/{sid}/versions/{n}/restore", dependencies=[Depends(need("admin"))])
    async def site_restore(sid: str, n: int) -> dict:
        try:
            text = setup.read_version(_site(sid).dir, n)
        except setup.SetupError as e:
            raise HTTPException(404, str(e))
        return await run_in_threadpool(_activate, sid, text, f"Restored version {n}")

    @router.get("/api/sites/{sid}/followup", dependencies=[Depends(need("admin"))])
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

    @router.delete("/api/sites/{sid}", dependencies=[Depends(need("admin"))])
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
        links = default_eng.store.get_kv("persona_share_links")     # public persona links of this site stop working
        if isinstance(links, dict) and any(v.get("site_id") == sid for v in links.values()):
            default_eng.store.set_kv("persona_share_links", {t: v for t, v in links.items() if v.get("site_id") != sid})
        shutil.move(str(info.dir), str(aside))
        for f in site_reg.data_dir().glob(f"uxa-{sid}.sqlite*"):
            shutil.move(str(f), str(aside / f.name))
        sites.invalidate()
        default_eng.store.audit("site_removed", {"site": sid, "kept_in": str(aside)})
        return {"ok": True}

    return router
