"""Connector, upload, link-import, sync, draft, and persona-card routes."""
from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Optional

import yaml
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import JSONResponse

from ..analysis.hypotheses import CARD_TEMPLATE, parse_cards
from ..schemas import CardsUpdate, CardsUpload, LinkImport, SourceToggle


def build_connectors_router(eng, need) -> APIRouter:
    router = APIRouter()

    # ------------------------------------------------------------------ connectors & persona cards

    @router.get("/api/connectors")
    def connectors() -> list[dict]:
        return eng.connectors()

    @router.post("/api/connectors/{source}/demo", dependencies=[Depends(need("admin"))])
    def toggle_demo_source(source: str, req: SourceToggle) -> dict:
        """Rebuild the demo data as if this source were (dis)connected."""
        try:
            stats = eng.set_source(source, req.enabled)
        except ValueError as e:
            raise HTTPException(400, str(e))
        return {"sources": sorted(eng.sources), "ingest": stats}

    max_upload = int(os.environ.get("UXA_MAX_UPLOAD_MB", "200")) * 1024 * 1024

    @router.post("/api/connectors/{connector_id}/upload", dependencies=[Depends(need("admin"))])
    async def upload_export(connector_id: str, request: Request, filename: str = "upload") -> dict:
        """Upload one export file (raw request body; the browser sends the file as is)."""
        import tempfile

        from fastapi.concurrency import run_in_threadpool

        from ..connectors.uploads import UploadError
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

    @router.post("/api/connectors/{connector_id}/import-link", status_code=202, dependencies=[Depends(need("admin"))])
    def import_link(connector_id: str, req: LinkImport) -> dict:
        """Start importing an export from a Google Drive share link (streamed, sampled on the fly).
        Poll GET /api/connectors/import-link/status until `running` is false."""
        from ..connectors.uploads import UploadError
        try:
            return eng.start_link_import(connector_id, req.url[:2000])
        except UploadError as e:
            raise HTTPException(400, str(e))

    @router.get("/api/connectors/import-link/status", dependencies=[Depends(need("admin"))])
    def import_link_status() -> dict:
        return eng.link_import_status()

    @router.post("/api/connectors/mouseflow/test", dependencies=[Depends(need("admin"))])
    def mouseflow_test() -> dict:
        """Check the Mouseflow credentials and website without pulling data."""
        out = eng.test_mouseflow()
        if not out.get("ok"):
            raise HTTPException(400, "\n\n".join(x for x in (out.get("error") or "Mouseflow test failed", out.get("detail")) if x))
        return out

    @router.post("/api/connectors/mouseflow/sync", status_code=202, dependencies=[Depends(need("admin"))])
    def mouseflow_sync() -> dict:
        """Start pulling the latest Mouseflow recordings in the background (the first run loads the
        backfill period). Poll GET /api/connectors/mouseflow/status until `running` is false."""
        return eng.start_mouseflow_pull("manual")

    @router.get("/api/connectors/mouseflow/status")
    def mouseflow_status() -> dict:
        return eng.mouseflow_status()

    @router.delete("/api/uploads", dependencies=[Depends(need("admin"))])
    def back_to_demo() -> dict:
        """Remove all uploaded data and go back to the demo data."""
        try:
            return {"ingest": eng.reset_to_demo()}
        except ValueError as e:
            raise HTTPException(400, str(e))

    # ------------------------------------------------------------------ sync, drafts, continuity

    @router.get("/api/sync")
    def sync_status() -> dict:
        return eng.sync_status()

    @router.post("/api/sync/run", dependencies=[Depends(need("admin"))])
    def sync_now(background: bool = False):
        if background:
            return JSONResponse(status_code=202, content=eng.start_sync("manual"))
        return eng.run_sync("manual")

    @router.post("/api/drafts/{key}/accept", dependencies=[Depends(need("editor"))])
    def accept_draft(key: str) -> dict:
        try:
            return eng.accept_draft(key)
        except KeyError:
            raise HTTPException(404, "No draft for this persona")

    @router.post("/api/drafts/{key}/redraft", dependencies=[Depends(need("editor"))])
    def redraft(key: str) -> dict:
        eng.redraft(key)
        return {"ok": True}

    @router.get("/api/hypotheses/accepted", dependencies=[Depends(need("editor"))])
    def accepted_hypotheses() -> dict:
        """The drafts a person accepted as hypotheses (the Persona Studio lists them, so each can be removed again)."""
        return {"hypotheses": eng.store.get_kv("accepted_hypotheses", []) or []}

    @router.delete("/api/hypotheses/{hypothesis_id}", dependencies=[Depends(need("editor"))])
    def remove_hypothesis(hypothesis_id: str) -> dict:
        eng.remove_accepted(hypothesis_id)
        return {"ok": True}

    @router.get("/api/persona-cards/template")
    def cards_template() -> dict:
        return CARD_TEMPLATE

    @router.get("/api/persona-cards")
    def get_cards() -> list[dict]:
        return eng.store.get_kv("persona_cards", []) or []

    @router.post("/api/persona-cards", dependencies=[Depends(need("editor"))])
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

    @router.put("/api/persona-cards", dependencies=[Depends(need("editor"))])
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

    @router.delete("/api/persona-cards", dependencies=[Depends(need("editor"))])
    def delete_cards() -> dict:
        eng.set_cards([])
        return {"cards": 0}


    return router
