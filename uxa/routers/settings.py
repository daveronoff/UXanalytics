"""Site settings, goals, page mapping, tasks, alerts, releases, pains, exports, and privacy routes."""
from __future__ import annotations

from typing import Literal, Optional

from fastapi import APIRouter, Body, Depends, HTTPException, Query, Request
from fastapi.responses import Response

from .. import export, site_settings


def build_settings_router(eng, need, period) -> APIRouter:
    router = APIRouter()

    # ------------------------------------------------------------------ site settings (Goals, Page mapping)

    def _apply(changes: dict) -> None:
        try:
            eng.update_site_settings(changes)
        except site_settings.SettingsError as e:
            raise HTTPException(400, str(e))

    @router.get("/api/settings/goals", dependencies=[Depends(need("editor"))])
    def get_goals() -> dict:
        return eng.goals_settings()

    @router.put("/api/settings/goals", dependencies=[Depends(need("editor"))])
    def put_goals(body: dict = Body(...)) -> dict:
        """{goals: [{id?, label, key, pages: [pattern], events: ["conversion:purchase", "download"]}]}; null resets to
        taxonomy.yaml. The older {key_conversions, goal_pages} still works."""
        _apply({k: body[k] for k in ("goals", "key_conversions", "goal_pages") if k in body})
        return eng.goals_settings()

    @router.get("/api/settings/pages", dependencies=[Depends(need("editor"))])
    def get_pages() -> dict:
        return eng.pages_settings()

    @router.put("/api/settings/pages", dependencies=[Depends(need("editor"))])
    def put_pages(body: dict = Body(...)) -> dict:
        """{custom_pages: [{pattern, topic, stage}], feeling: {...}}; null resets a key to taxonomy.yaml."""
        _apply({k: body[k] for k in ("custom_pages", "feeling") if k in body})
        return eng.pages_settings()

    @router.get("/api/export/{section}.csv")
    def export_csv(section: str, request: Request, p: dict = Depends(period), persona: Optional[str] = None,
                   sep: Literal[",", ";"] = ",", device: Optional[str] = None, country: Optional[str] = None,
                   region: Optional[str] = None, channel: Optional[str] = None,
                   visitor: Optional[Literal["new", "returning", "all"]] = None):
        """The tables behind a section as CSV, for the period and persona chosen in the app."""
        if section not in export.SECTIONS:
            raise HTTPException(404, "No such section.")
        r = eng.analyze(**p)
        extra: dict = {}
        try:
            if section == "pages":     # the same segment filters as the page explorer
                extra["_pages"] = eng.pages(p["start"], p["end"], persona, {"device": device, "country": country,
                                            "region": region, "channel": channel, "visitor": visitor})
            elif section == "releases":
                extra["_releases"] = eng.release_impacts()
            text = export.to_csv(r, section, persona, sep, extra)
        except KeyError:
            raise HTTPException(404, "No such persona in this period.")
        eng.store.audit("export", {"section": section, "period": r["period"]["label"], "persona": persona or "all"})
        return Response(text, media_type="text/csv; charset=utf-8",
                        headers={"Content-Disposition": f'attachment; filename="{export.filename(r, section, persona)}"'})

    # ------------------------------------------------------------------ pains: status and "why"
    @router.put("/api/pains/{pain_id}/status", dependencies=[Depends(need("editor"))])
    def put_pain_status(pain_id: str, body: dict = Body(...)) -> dict:
        """{status?: open|in_progress|fixed|verified, note?, owner?, effort?: S|M|L, ticket?: https://…}"""
        try:
            patch = {f: body[f] for f in ("status", "note", "owner", "effort", "ticket") if f in body}
            return {"pain_status": eng.update_pain(pain_id, patch)}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @router.get("/api/settings/tracker", dependencies=[Depends(need("admin"))])
    def get_tracker() -> dict:
        return eng.tracker()

    @router.put("/api/settings/tracker", dependencies=[Depends(need("admin"))])
    def put_tracker(body: dict = Body(...)) -> dict:
        try:
            return eng.set_tracker(body)
        except ValueError as e:
            raise HTTPException(400, str(e))

    @router.get("/api/pains/{pain_id}/recordings")
    def pain_recordings(pain_id: str, p: dict = Depends(period)) -> dict:
        """Mouseflow recordings that show this pain, looked up live (nothing is stored)."""
        try:
            return eng.pain_recordings(pain_id, p["start"], p["end"])
        except KeyError:
            raise HTTPException(404, "This pain isn't in the chosen period.")

    # ------------------------------------------------------------------ page explorer
    @router.get("/api/pages")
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
    @router.get("/api/alerts", dependencies=[Depends(need("admin"))])
    def get_alerts() -> dict:
        return eng.alerts_view()

    @router.put("/api/alerts", dependencies=[Depends(need("admin"))])
    def put_alerts(body: dict = Body(...)) -> dict:
        from .. import alerts as al
        try:
            eng.save_alert_settings(body)
        except al.AlertError as e:
            raise HTTPException(400, str(e))
        return eng.alerts_view()

    @router.post("/api/alerts/check", dependencies=[Depends(need("admin"))])
    def check_alerts() -> dict:
        """Run the alert rules now (they also run after every daily sync)."""
        return {**eng.check_alerts("manual"), **eng.alerts_view()}

    @router.post("/api/alerts/test", dependencies=[Depends(need("admin"))])
    def test_alert() -> dict:
        try:
            return {"delivery": eng.test_alert()}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @router.get("/api/events")
    def get_events() -> dict:
        """Campaigns, releases and other events marked on the charts; the ones logged in the app are editable."""
        return {"events": eng.logged_events(), "kinds": list(eng.EVENT_KINDS)}

    @router.put("/api/events", dependencies=[Depends(need("editor"))])
    def put_events(body: dict = Body(...)) -> dict:
        """{events: [{id?, label, kind: campaign|release|other, start: YYYY-MM-DD, end?}]}: replaces the events logged in the app."""
        try:
            return {"events": eng.save_events(body.get("events") or []), "kinds": list(eng.EVENT_KINDS)}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @router.put("/api/events/{event_id}/targets", dependencies=[Depends(need("editor"))])
    def put_event_targets(event_id: str, body: dict = Body(...)) -> dict:
        """{tasks: [task id], pages: ["/path"]}: what a release or campaign is meant to change."""
        try:
            return {"targets": eng.set_event_targets(event_id, list(body.get("tasks") or []), list(body.get("pages") or []))}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @router.get("/api/releases")
    def releases() -> dict:
        """Before/after numbers for every logged release and campaign."""
        return {"releases": eng.release_impacts(), "k_anonymity": eng.settings.k_anon,
                "tasks": [{"id": t.id, "label": t.label} for t in eng.taxonomy.tasks]}

    @router.get("/api/settings/tasks", dependencies=[Depends(need("editor"))])
    def get_tasks() -> dict:
        return eng.tasks_settings()

    @router.put("/api/settings/tasks", dependencies=[Depends(need("editor"))])
    def put_tasks(body: dict = Body(...)) -> dict:
        """{tasks: [{id, label, start, success_goals, success_events, success_pages, steps}]}; null resets to taxonomy.yaml."""
        _apply({k: body[k] for k in ("tasks",) if k in body})
        return eng.tasks_settings()

    @router.get("/api/settings/jobs", dependencies=[Depends(need("editor"))])
    def get_jobs() -> dict:
        return eng.jobs_settings()

    @router.put("/api/settings/jobs", dependencies=[Depends(need("editor"))])
    def put_jobs(body: dict = Body(...)) -> dict:
        """{jobs: [{id?, label, situation, motivation, outcome, dimension, importance, roles, ways: [{id?, label, start,
        success_goals, success_events, success_pages, steps}]}], situations?, new_goals?}: every job of the page,
        saved in one go. A job added in the app that is left out is deleted; jobs: null resets to the site file."""
        try:
            eng.save_jobs(body)
        except site_settings.SettingsError as e:
            raise HTTPException(400, str(e))
        return eng.jobs_settings()

    @router.get("/api/settings/jtbd", dependencies=[Depends(need("editor"))])
    def get_jtbd() -> dict:
        return eng.jtbd_settings()

    @router.get("/api/settings/catalog", dependencies=[Depends(need("editor"))])
    def get_catalog() -> dict:
        return eng.catalog_settings()

    @router.put("/api/settings/jtbd", dependencies=[Depends(need("editor"))])
    def put_jtbd(body: dict = Body(...)) -> dict:
        """{jobs: [...], situations: {...}}; null resets a key to taxonomy.yaml."""
        _apply({k: body[k] for k in ("jobs", "situations") if k in body})
        return eng.jtbd_settings()

    @router.get("/api/tasks/{task_id}")
    def task(task_id: str, persona: Optional[str] = None, p: dict = Depends(period)) -> dict:
        d = eng.task_detail(task_id, persona, p["start"], p["end"])
        if d is None:
            raise HTTPException(404, "No such task or persona.")
        return d

    @router.get("/api/settings/pages/test", dependencies=[Depends(need("editor"))])
    def test_page(url: str) -> dict:
        return site_settings.test_url(eng.taxonomy, url[:2000])

    @router.post("/api/settings/pages/test", dependencies=[Depends(need("editor"))])
    def test_page_draft(body: dict = Body(...)) -> dict:
        """{url, custom_pages?}: test an address against unsaved rules (Python regex semantics), saving nothing."""
        ov = dict(eng.site_overrides())
        try:
            if body.get("custom_pages") is not None:
                ov["custom_pages"] = site_settings.clean({"custom_pages": body["custom_pages"]})["custom_pages"]
            tax = site_settings.build(eng.base_taxonomy, ov)
        except site_settings.SettingsError as e:
            raise HTTPException(400, str(e))
        return site_settings.test_url(tax, str(body.get("url") or "")[:2000])

    @router.get("/api/privacy/ropa")
    def ropa() -> dict:
        return eng.ropa()

    @router.get("/api/privacy/audit", dependencies=[Depends(need("admin"))])
    def audit(limit: int = 50, action: Optional[str] = None) -> list[dict]:
        """The newest entries first; `limit` up to 1000, `action` keeps one kind of entry."""
        return eng.store.audit_entries(max(1, min(limit, 1000)), action or None)


    return router
