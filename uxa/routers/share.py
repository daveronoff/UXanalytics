"""Tokenized public share links for single-page briefs: the persona brief and the journey brief
(one persona's or group's journey, stage by stage, with a micro persona on top)."""
from __future__ import annotations

import os
import secrets
import threading
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, Body, Depends, Header, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse

from .. import sites as site_reg

KV_KEY = "persona_share_links"
WEB = Path(__file__).resolve().parent.parent / "web"
_LOCK = threading.RLock()


def _parse_iso_date(val: Optional[str]) -> Optional[date]:
    if not val:
        return None
    try:
        return date.fromisoformat(str(val))
    except ValueError as e:
        raise HTTPException(400, f"Invalid date {val!r}: expected YYYY-MM-DD.") from e


def _expired(entry: dict[str, Any], now: datetime) -> bool:
    """A link with an `expires_at` stops working at the end of that day (UTC)."""
    exp = entry.get("expires_at")
    if not exp:
        return False
    try:
        return now.date() > date.fromisoformat(str(exp)[:10])
    except ValueError:
        return False


def _default_expiry_days() -> Optional[int]:
    """Optional workspace default (UXA_SHARE_DEFAULT_EXPIRY_DAYS); unset or 0 keeps links open-ended."""
    try:
        n = int(os.environ.get("UXA_SHARE_DEFAULT_EXPIRY_DAYS", "0"))
    except ValueError:
        return None
    return n if 0 < n <= 3650 else None


def _top_touchpoints(persona: dict[str, Any]) -> list[dict[str, Any]]:
    """Curate a concise, manager-friendly strip of channels, primary device, and buying role."""
    who = persona.get("who") or {}
    pills: list[dict[str, Any]] = []

    channels = (who.get("channel") or {}).get("values") or []
    for ch in channels:
        lbl = ch.get("label") or ""
        share = ch.get("share")
        if not lbl or lbl.lower().startswith("other"):
            continue
        if share is not None and share < 0.05 and len(pills) >= 1:
            continue
        pills.append({"kind": "channel", "label": lbl, "share": share})
        if len(pills) >= 2:
            break

    devices = (who.get("device") or {}).get("values") or []
    for dev in devices:
        lbl = dev.get("label") or ""
        if not lbl or lbl.lower().startswith("other"):
            continue
        pills.append({"kind": "device", "label": lbl, "share": dev.get("share")})
        break

    buying = (who.get("buying_role") or {}).get("values") or []
    for br in buying:
        lbl = br.get("label") or ""
        if not lbl or lbl.lower() in ("unknown", "other / suppressed") or lbl.lower().startswith("other"):
            continue
        pills.append({"kind": "buying_role", "label": f"Buying role: {lbl}", "share": None})
        break

    return pills


def build_share_payload(report: dict[str, Any], persona: dict[str, Any]) -> dict[str, Any]:
    """Build the strictly k-anonymous, manager-level summary payload for one persona."""
    metrics = persona.get("metrics") or {}
    claims = (persona.get("claims") or {}).get("identity") or {}
    jmap = persona.get("journey_map") or {}
    needs = persona.get("needs") or {}
    jobs = persona.get("jobs") or []
    goals = persona.get("goals") or []
    pains = persona.get("pains") or []

    stages = []
    for st in jmap.get("stages") or []:
        reach = st.get("share") if st.get("share") is not None else st.get("reach")
        doing = [
            {"topic": d.get("topic") or "", "share": d.get("share")}
            for d in (st.get("doing") or [])[:3]
            if d.get("topic")
        ]
        nxt = st.get("next") or []
        pain = st.get("pain") or {}
        stages.append({
            "stage": st.get("stage") or "",
            "visitors": st.get("visitors"),
            "share": reach,
            "feeling": st.get("feeling") or "calm",
            "struggle_share": st.get("struggle_share"),
            "doing": doing,
            "pain": pain.get("statement") if isinstance(pain, dict) else None,
            "next": {"to": nxt[0].get("to"), "share": nxt[0].get("share")} if nxt and nxt[0].get("to") else None,
            "converted_later": st.get("converted_later"),
        })

    core_needs = [n for n in (needs.get("content_needs") or []) if n.get("core", True)][:5]
    if not core_needs:
        core_needs = (needs.get("content_needs") or [])[:5]

    gaps = [g.get("label") or g.get("query") for g in (needs.get("content_gaps") or []) if g.get("label") or g.get("query")][:3]

    return {
        "site": {
            "name": (report.get("site") or {}).get("name") or "UX Analytics",
        },
        "period": {
            "label": (report.get("period") or {}).get("label") or "",
            "from": (report.get("period") or {}).get("from") or "",
            "to": (report.get("period") or {}).get("to") or "",
        },
        "k_anonymity": report.get("k_anonymity", 5),
        "persona": {
            "id": persona.get("id"),
            "alias": persona.get("alias"),
            "title": persona.get("title"),
            "role": persona.get("role"),
            "icon": persona.get("icon") or "user",
            "group": persona.get("group") or {"id": "other", "label": "Visitors", "color": 0, "icon": "users"},
            "identity_source": persona.get("identity_source") or "hypothesis",
            "emerging": bool((persona.get("continuity") or {}).get("emerging")),
            "evidence": {
                "basis": claims.get("basis") or "assumption",
                "confidence": claims.get("confidence"),
            },
            "primary_jtbd": jobs[0] if jobs else None,
            "summary": persona.get("summary") or "",
            "kpis": {
                "visitors": persona.get("visitors"),
                "share": persona.get("share"),
                "conversion_rate": metrics.get("conversion_rate"),
                "task_success_rate": metrics.get("task_success_rate"),
                "friction_per_session": metrics.get("friction_per_session"),
                "avg_intent": metrics.get("avg_intent"),
                "change_30d": (persona.get("trend") or {}).get("change"),
            },
            "journey_stages": stages,
            "touchpoints": _top_touchpoints(persona),
            "tasks": [
                {
                    "label": g.get("task") or "",
                    "success_rate": g.get("success_rate"),
                    "visitors": g.get("visitors"),
                }
                for g in goals[:5]
                if g.get("task")
            ],
            "jobs": jobs[:5],
            "needs": [
                {"label": n.get("label") or "", "share": n.get("share")}
                for n in core_needs
                if n.get("label")
            ],
            "obstacles": [
                {
                    "statement": x.get("statement") or "",
                    "share": x.get("share"),
                    "signal": x.get("signal"),
                }
                for x in pains[:4]
                if x.get("statement")
            ],
            "search_gaps": gaps,
            "search_gaps_basis": needs.get("content_gaps_basis") or "derived",
        },
    }


def _micro_persona(persona: dict[str, Any]) -> dict[str, Any]:
    """The few lines that say who walks this journey: role, situation, what they want, top needs, where they come from."""
    jt = [j for j in (persona.get("jtbd") or []) if isinstance(j, dict)]
    main = next((j for j in jt if j.get("core")), jt[0] if jt else None)
    job = (main or {}).get("job") or {}
    needs = persona.get("needs") or {}
    core_needs = [n for n in (needs.get("content_needs") or []) if n.get("core", True)] or (needs.get("content_needs") or [])
    return {
        "situation": job.get("situation") or None,
        "motivation": job.get("motivation") or None,
        "outcome": job.get("outcome") or None,
        "main_task": (main or {}).get("label"),
        "needs": [n.get("label") for n in core_needs[:3] if n.get("label")],
        "quote": next(iter(persona.get("voice") or []), None),
    }


def build_journey_payload(report: dict[str, Any], persona: dict[str, Any]) -> dict[str, Any]:
    """The journey brief: the persona brief's fields plus every stage in detail, the common
    stage sequences and how long converting takes. Only k-anonymous cohort numbers."""
    base = build_share_payload(report, persona)
    jmap = persona.get("journey_map") or {}
    jr = persona.get("journey") or {}
    stages = []
    for st in jmap.get("stages") or []:
        pain = st.get("pain") if isinstance(st.get("pain"), dict) else None
        nxt = st.get("next") or []
        stages.append({
            "stage": st.get("stage") or "",
            "visitors": st.get("visitors"),
            "share": st.get("share"),
            "doing": [{"topic": d.get("topic"), "share": d.get("share")} for d in (st.get("doing") or [])[:3] if d.get("topic")],
            "feeling": st.get("feeling") or "neutral",
            "emotion": st.get("emotion"),
            "struggle_share": st.get("struggle_share"),
            "seconds_per_page": st.get("median_seconds_per_page"),
            "pain": {"statement": pain.get("statement"), "signal": pain.get("signal_label"), "visitors": pain.get("visitors")} if pain else None,
            "next": [{"to": n.get("to"), "share": n.get("share")} for n in nxt[:3] if n.get("to")],
            "left_share": next((n.get("share") for n in nxt if n.get("to") == "left the site"), None),
            "converted_later": st.get("converted_later"),
        })
    first_claim = next(((s.get("claims") or {}).get("feeling") for s in jmap.get("stages") or [] if (s.get("claims") or {}).get("feeling")), None) or {}
    hardest = sorted((s for s in stages if s["pain"]), key=lambda s: -(s["struggle_share"] or 0))[:3]
    base["kind"] = "journey"
    base["micro"] = _micro_persona(persona)
    base["journey"] = {
        "stages": stages,
        "top_paths": [{"path": p.get("path"), "share": p.get("share")} for p in (jr.get("top_paths") or [])[:5] if p.get("path")],
        "conversion_rate": jr.get("conversion_rate", (persona.get("metrics") or {}).get("conversion_rate")),
        "median_sessions": jr.get("median_sessions"),
        "median_sessions_to_convert": jr.get("median_sessions_to_convert"),
        "median_days_to_convert": jr.get("median_days_to_convert"),
        "struggle_baseline": jmap.get("struggle_baseline"),
        "feeling_basis": first_claim.get("basis") or "assumption",
        "feeling_why": first_claim.get("why"),
        "act_on": [{"stage": s["stage"], "statement": s["pain"]["statement"], "struggle_share": s["struggle_share"]} for s in hardest],
    }
    return base


def group_as_persona(g: dict[str, Any]) -> dict[str, Any]:
    """A persona group in the shape of a persona, so the one-page brief can show it too (members are named in the summary)."""
    aliases = g.get("member_aliases") or []
    jt = g.get("jtbd")
    return {
        "id": f"group:{g['id']}", "alias": g.get("label") or g["id"], "title": "Persona group", "role": None,
        "icon": g.get("icon") or "users", "identity_source": "hypothesis",
        "group": {"id": g["id"], "label": g.get("label") or g["id"], "color": g.get("color", 0), "icon": g.get("icon") or "users"},
        "summary": (f"{len(g.get('personas') or [])} personas: {', '.join(aliases)}." if aliases else
                    f"{len(g.get('personas') or [])} personas that share a way of working."),
        "visitors": g.get("visitors"), "share": g.get("share"), "metrics": g.get("metrics") or {},
        "journey_map": g.get("journey_map") or {}, "needs": g.get("needs") or {}, "pains": g.get("pains") or [],
        "jobs": [x for x in jt if isinstance(x, str)] if isinstance(jt, list) else [],
        "goals": [{"task": t.get("label"), "success_rate": t.get("success_rate"), "visitors": t.get("visitors")}
                  for t in (g.get("tasks") or [])],
        "who": g.get("who") or {}, "claims": {}, "continuity": {},
        "journey": g.get("journey") or {}, "jtbd": jt if isinstance(jt, list) else [],
    }


def find_subject(report: dict[str, Any], pid: str) -> Optional[dict[str, Any]]:
    """The active persona, or the persona group ("group:<id>"), that a share link points at; None if it isn't there."""
    if pid.startswith("group:"):
        g = next((x for x in report.get("groups", []) if f"group:{x['id']}" == pid), None)
        if g is None:
            return None
        names = {p["id"]: p["alias"] for p in report.get("personas", [])}
        return group_as_persona({**g, "member_aliases": [names[i] for i in g.get("personas", []) if i in names]})
    return next((p for p in report.get("personas", []) if p["id"] == pid or p["alias"].lower() == pid.lower()), None)


KINDS = ("persona", "journey")


def _kind(entry: dict[str, Any]) -> str:
    return entry.get("kind") or "persona"   # links made before journey briefs existed are persona briefs


def build_share_router(eng, sites: site_reg.Sites, default_eng, need) -> APIRouter:
    router = APIRouter()

    def _load() -> dict[str, dict[str, Any]]:
        data = default_eng.store.get_kv(KV_KEY)
        return dict(data) if isinstance(data, dict) else {}

    def _save(links: dict[str, dict[str, Any]]) -> None:
        default_eng.store.set_kv(KV_KEY, links)

    def _current_site_id(request: Request) -> str:
        return getattr(request.state, "site", None) or sites.default

    def _canonical(persona_id: str) -> str:
        """The persona's id, also when the caller used its alias (the stored links carry the id)."""
        if persona_id.startswith("group:"):
            return persona_id
        # Links store the id, so a known id needs no analysis. Analysing here would also evict the
        # page's own period from the one-period cache (PERIOD_CACHE) and make the next screen slow.
        with _LOCK:
            if any(v.get("persona_id") == persona_id for v in _load().values()):
                return persona_id
        try:
            for p in eng.analyze().get("personas", []):
                if p["id"] == persona_id or p["alias"].lower() == persona_id.lower():
                    return p["id"]
        except Exception:   # a dormant or removed persona: fall back to what was asked for
            pass
        return persona_id

    def _public_entry(entry: dict[str, Any]) -> dict[str, Any]:
        return {
            "token": entry["token"],
            "url": f"/share/{'j' if _kind(entry) == 'journey' else 'p'}/{entry['token']}",
            "kind": _kind(entry),
            "persona_id": entry["persona_id"],
            "period": entry.get("period"),
            "from": entry.get("from"),
            "to": entry.get("to"),
            "created_at": entry.get("created_at"),
            "created_by": entry.get("created_by"),
            "expires_at": entry.get("expires_at"),
        }

    # ------------------------------------------------------------------ authenticated management

    @router.get("/api/personas/{persona_id}/share-links", dependencies=[Depends(need("viewer"))])
    def list_share_links(persona_id: str, request: Request, kind: str = "persona") -> dict[str, Any]:
        sid = _current_site_id(request)
        persona_id = _canonical(persona_id)
        with _LOCK:
            links = _load()
        items = [
            _public_entry(v)
            for v in links.values()
            if v.get("site_id") == sid and v.get("persona_id") == persona_id and _kind(v) == kind
        ]
        items.sort(key=lambda x: x.get("created_at") or "", reverse=True)
        return {"links": items}

    @router.get("/api/share-links", dependencies=[Depends(need("editor"))])
    def all_share_links(request: Request) -> dict[str, Any]:
        """Every public link of this site, whoever made it (the Persona Studio's overview; editors and admins)."""
        sid = _current_site_id(request)
        with _LOCK:
            links = _load()
        try:
            rep = eng.analyze()
            alias = {p["id"]: p["alias"] for p in rep.get("personas", [])}
            alias.update({f"group:{g['id']}": f"{g['label']} (group)" for g in rep.get("groups", [])})
        except Exception:   # the analysis may not be ready; the ids still identify the links
            alias = {}
        items = [{**_public_entry(v), "persona_alias": alias.get(v["persona_id"])}
                 for v in links.values() if v.get("site_id") == sid]
        items.sort(key=lambda x: x.get("created_at") or "", reverse=True)
        return {"links": items}

    @router.post("/api/personas/{persona_id}/share-links", dependencies=[Depends(need("viewer"))])
    def create_share_link(persona_id: str, request: Request, body: Optional[dict[str, Any]] = Body(default=None)) -> dict[str, Any]:
        body = body or {}
        sid = _current_site_id(request)
        period_val = (body.get("period") or "").strip() or None
        from_str = (body.get("from") or "").strip() or None
        to_str = (body.get("to") or "").strip() or None
        fresh = bool(body.get("fresh", False))
        kind = body.get("kind") or "persona"
        if kind not in KINDS:
            raise HTTPException(400, "kind must be 'persona' or 'journey'.")
        now = eng.clock()
        if "expires_in_days" in body:
            raw_days = body.get("expires_in_days")
            if raw_days in (None, "", 0, "0"):
                days = None   # explicitly open-ended
            else:
                try:
                    days = int(raw_days)
                except (TypeError, ValueError):
                    raise HTTPException(400, "expires_in_days must be a whole number of days.") from None
                if not 1 <= days <= 3650:
                    raise HTTPException(400, "expires_in_days must be between 1 and 3650.")
        else:
            days = _default_expiry_days()
        expires_at = (now.date() + timedelta(days=days)).isoformat() if days else None

        # Validate period and verify the persona exists on this site
        from_d = _parse_iso_date(from_str)
        to_d = _parse_iso_date(to_str)
        try:
            start, end, name = eng.parse_period(period_val, from_d, to_d)
        except ValueError as e:
            raise HTTPException(400, str(e)) from e

        report = eng.analyze(start=start, end=end, name=name)
        match = find_subject(report, persona_id)
        if match is None:
            dormant = next((d for d in report.get("dormant_personas", [])
                            if d["id"] == persona_id or str(d.get("alias", "")).lower() == persona_id.lower()), None)
            if dormant is not None:
                raise HTTPException(400, f"{dormant['alias']} has too few visitors in this period for a brief. "
                                         "Choose a longer period (for example 90 days) or share the persona group instead.")
            raise HTTPException(404, f"Persona “{persona_id}” was not found in this period.")
        canonical_id = match["id"]

        user = getattr(request.state, "user", None)
        actor = (user.get("email") or user.get("name")) if isinstance(user, dict) else "local"
        actor_id = user.get("id") if isinstance(user, dict) else None

        with _LOCK:
            links = _load()
            if not fresh:
                for existing in links.values():
                    if (
                        existing.get("site_id") == sid
                        and existing.get("persona_id") == canonical_id
                        and existing.get("period") == period_val
                        and existing.get("from") == from_str
                        and existing.get("to") == to_str
                        and existing.get("expires_at") == expires_at
                        and _kind(existing) == kind
                        and not _expired(existing, now)
                    ):
                        return _public_entry(existing)

            token = secrets.token_urlsafe(18)
            entry = {
                "token": token,
                "site_id": sid,
                "persona_id": canonical_id,
                "kind": kind,
                "period": period_val,
                "from": from_str,
                "to": to_str,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "expires_at": expires_at,
                "created_by": actor,
                "created_by_id": actor_id,
            }
            links[token] = entry
            _save(links)

        eng.store.audit("share_link_created", {"persona_id": canonical_id, "kind": kind, "period": period_val or f"{from_str or ''}:{to_str or ''}"})
        return _public_entry(entry)

    @router.delete("/api/personas/{persona_id}/share-links/{token}", dependencies=[Depends(need("viewer"))])
    def revoke_share_link(persona_id: str, token: str, request: Request,
                          authorization: Optional[str] = Header(default=None)) -> dict[str, Any]:
        """Editors and admins revoke any link; a viewer only the ones they made themselves."""
        sid = _current_site_id(request)
        persona_id = _canonical(persona_id)
        user = getattr(request.state, "user", None)
        try:
            need("editor")(request, authorization)
            may_revoke_all = True
        except HTTPException as e:
            if not isinstance(user, dict):
                raise            # no account to compare with (admin-token mode): changes need the token
            may_revoke_all = False
        with _LOCK:
            links = _load()
            entry = links.get(token)
            if not entry or entry.get("site_id") != sid or entry.get("persona_id") != persona_id:
                raise HTTPException(404, "Share link not found.")
            if not may_revoke_all:
                mine = (entry.get("created_by_id") == user.get("id") if entry.get("created_by_id")
                        else bool(entry.get("created_by")) and entry.get("created_by") == (user.get("email") or user.get("name")))
                if not mine:
                    raise HTTPException(403, "You can only revoke share links you made yourself. "
                                             "An editor or admin can revoke the others.")
            del links[token]
            _save(links)
        eng.store.audit("share_link_revoked", {"persona_id": persona_id})
        return {"ok": True}

    # ------------------------------------------------------------------ public read-only endpoints

    @router.get("/share/p/{token}", include_in_schema=False)
    def public_share_page(token: str):
        return FileResponse(
            WEB / "persona-share.html",
            headers={"X-Robots-Tag": "noindex, nofollow"},
        )

    @router.get("/share/j/{token}", include_in_schema=False)
    def public_journey_page(token: str):
        return FileResponse(
            WEB / "journey-share.html",
            headers={"X-Robots-Tag": "noindex, nofollow"},
        )

    @router.get("/api/public/share/{token}")
    def public_share_data(token: str):
        with _LOCK:
            entry = _load().get(token)
        if not entry:
            raise HTTPException(404, "This share link is invalid or has been revoked.")
        if _expired(entry, default_eng.clock()):
            raise HTTPException(410, "This share link has expired. Ask the person who sent it for a new one.")

        site_id = entry.get("site_id") or sites.default
        info = sites.info(site_id)
        if info is None or getattr(info, "status", "active") != "active":
            raise HTTPException(404, "The site for this share link is no longer available.")

        try:
            target_eng = sites.engine(site_id)
        except Exception:
            raise HTTPException(404, "The site for this share link is no longer available.")
        from_d = _parse_iso_date(entry.get("from"))
        to_d = _parse_iso_date(entry.get("to"))
        try:
            start, end, name = target_eng.parse_period(entry.get("period"), from_d, to_d)
        except ValueError:
            start, end, name = target_eng.parse_period(None, None, None)

        report = target_eng.analyze(start=start, end=end, name=name)
        pid = entry["persona_id"]
        persona = find_subject(report, pid)
        if persona is None:
            raise HTTPException(404, "This persona is not active in the linked period.")

        payload = build_journey_payload(report, persona) if _kind(entry) == "journey" else build_share_payload(report, persona)
        return JSONResponse(
            payload,
            headers={
                "X-Robots-Tag": "noindex, nofollow",
                "Cache-Control": "private, no-cache",
            },
        )

    return router
