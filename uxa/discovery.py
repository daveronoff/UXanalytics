"""Incremental, privacy-safe auto-discovery catalog of observed pages and events."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Iterable

from .site_setup_sitemap import load_paths
from .taxonomy import STAGES

KEY = "discovery_catalog"
VALID_EVENT = re.compile(r"[\w.\-:]{1,80}")
MAX_PAGES = 2000
MAX_EVENTS = 500
MAX_RAW_EVENTS = 500
MAX_V_PREFIXES = 500
CANONICAL_INTERACTIONS = (
    "download", "copy:sku", "copy:product_identifier", "product_finder:match",
    "filter", "teaser_cta", "form_submit", "search", "video_play",
)
_INTERACTION_TYPES = frozenset(("download", "filter", "teaser_cta", "form_submit", "search", "video_play"))


def _empty_catalog() -> dict:
    return {"v": 1, "pages": {}, "events": {}, "raw_events": {}}


def _event_specs(e) -> list[tuple[str, str]]:
    et = e.type
    if et == "conversion":
        return [(f"conversion:{e.props.get('goal') or 'conversion'}", "goal")]
    if et in ("copy", "product_finder") and e.props.get("kind"):
        return [(f"{et}:{e.props['kind']}", "interaction")]
    if et in _INTERACTION_TYPES:
        return [(et, "interaction")]
    return []


def _prune_dict(d: dict[str, dict], limit: int) -> dict[str, dict]:
    if len(d) <= limit:
        return d
    top = sorted(d.items(), key=lambda kv: (len(kv[1].get("v") or ()), kv[1].get("hits", 0)), reverse=True)[:limit]
    return dict(top)


def index_sessions(store, tax, sessions: Iterable) -> None:
    """Incrementally index sanitized pageviews, titles, and interaction/conversion events."""
    cat = store.get_kv(KEY) or _empty_catalog()
    pages: dict[str, dict] = cat.setdefault("pages", {})
    events: dict[str, dict] = cat.setdefault("events", {})
    page_vis = {p: set(r.get("v") or ()) for p, r in pages.items()}
    ev_vis = {ev: set(r.get("v") or ()) for ev, r in events.items()}
    changed = False

    for s in sessions:
        changed = True
        vkey = s.visitor_id[:12]
        day = s.started_at.date().isoformat()
        for e in s.events:
            if e.type == "pageview" and e.url:
                path = tax.normalize(e.url)
                rec = pages.setdefault(path, {"hits": 0, "last_seen": day, "v": [], "titles": {}})
                rec["hits"] += 1
                if day > rec["last_seen"]:
                    rec["last_seen"] = day
                vis = page_vis.setdefault(path, set())
                if len(vis) < MAX_V_PREFIXES:
                    vis.add(vkey)
                if title := str((e.props or {}).get("title") or "").strip()[:120]:
                    titles = rec.setdefault("titles", {})
                    titles[title] = titles.get(title, 0) + 1
            else:
                for spec, kind in _event_specs(e):
                    rec = events.setdefault(spec, {"hits": 0, "last_seen": day, "kind": kind, "v": []})
                    rec["hits"] += 1
                    if day > rec["last_seen"]:
                        rec["last_seen"] = day
                    vis = ev_vis.setdefault(spec, set())
                    if len(vis) < MAX_V_PREFIXES:
                        vis.add(vkey)

    if not changed:
        return
    for path, rec in pages.items():
        rec["v"] = sorted(page_vis.get(path, ()))[:MAX_V_PREFIXES]
        if len(rec.get("titles") or {}) > 3:
            rec["titles"] = dict(sorted(rec["titles"].items(), key=lambda kv: -kv[1])[:3])
    for spec, rec in events.items():
        rec["v"] = sorted(ev_vis.get(spec, ()))[:MAX_V_PREFIXES]
    cat["pages"] = _prune_dict(pages, MAX_PAGES)
    cat["events"] = _prune_dict(events, MAX_EVENTS)
    store.set_kv(KEY, cat)


def record_raw_events(store, counts: dict[str, int], source: str = "ga4", day: str | None = None) -> None:
    """Persist aggregate counts of unmapped connector event names (never visitor IDs)."""
    if not counts:
        return
    cat = store.get_kv(KEY) or _empty_catalog()
    raw = cat.setdefault("raw_events", {})
    changed = False
    for name, cnt in counts.items():
        if not VALID_EVENT.fullmatch(str(name or "")) or int(cnt or 0) <= 0:
            continue
        rec = raw.setdefault(name, {"hits": 0, "source": source, "last_seen": day or ""})
        rec["hits"] += int(cnt)
        rec["source"] = source
        if day and day > rec.get("last_seen", ""):
            rec["last_seen"] = day
        changed = True
    if not changed:
        return
    if len(raw) > MAX_RAW_EVENTS:
        cat["raw_events"] = dict(sorted(raw.items(), key=lambda kv: -kv[1].get("hits", 0))[:MAX_RAW_EVENTS])
    store.set_kv(KEY, cat)


def ensure_catalog(store, tax) -> dict:
    """Return the discovery catalog, lazily backfilling once from SQLite if missing."""
    cat = store.get_kv(KEY)
    if cat is not None:
        return cat
    if store.count() > 0:
        batch = []
        for s in store.iter_for_analysis(drop_event_types=frozenset(("scroll", "engagement")), strip_pageview_title=False):
            batch.append(s)
            if len(batch) >= 500:
                index_sessions(store, tax, batch)
                batch = []
        if batch:
            index_sessions(store, tax, batch)
        return store.get_kv(KEY) or _empty_catalog()
    return _empty_catalog()


def catalog_view(store, tax, site_dir: Path, k: int) -> dict:
    """Return k-anonymous page, event, topic, goal, and stage suggestions for Settings inputs."""
    cat = ensure_catalog(store, tax)
    sitemap_set = {tax.normalize(p) for p in load_paths(site_dir).get("paths") or () if p}
    pages_idx = cat.get("pages") or {}
    pages = []
    for path in sitemap_set | set(pages_idx):
        rec = pages_idx.get(path)
        vc = len(rec.get("v") or ()) if rec else 0
        if path not in sitemap_set and vc < k:
            continue
        titles = (rec or {}).get("titles") or {}
        title = max(titles.items(), key=lambda kv: kv[1])[0] if titles else tax.page_name(path)
        rule = tax.page(path)
        pages.append({
            "path": path, "title": title, "name": tax.page_name(path),
            "topic": rule.topic if rule else None, "stage": rule.stage if rule else None,
            "mapped": rule is not None, "source": "visited" if vc >= k else "sitemap",
            "visitors": vc if vc >= k else None,
        })
    pages.sort(key=lambda p: (-(p["visitors"] or 0), p["path"]))

    kc_set = set(tax.conversion_names)
    task_ev_set = {sp for t in tax.tasks for sp in t.success_events} | {sp for g in tax.goals for sp in g.events}
    ev_map: dict[str, dict] = {}
    for spec, rec in (cat.get("events") or {}).items():
        bare = spec.split(":", 1)[1] if spec.startswith("conversion:") else spec
        vc, hits = len(rec.get("v") or ()), int(rec.get("hits") or 0)
        kind = rec.get("kind") or ("goal" if spec.startswith("conversion:") else "interaction")
        ev_map[spec] = {
            "name": spec, "event_name": bare, "kind": kind, "source": "observed",
            "configured": spec in task_ev_set or (spec.startswith("conversion:") and bare in kc_set),
            "visitors": vc if vc >= k else None, "hits": hits if hits >= k else None,
        }
    for spec in CANONICAL_INTERACTIONS:
        ev_map.setdefault(spec, {"name": spec, "event_name": spec, "kind": "interaction", "source": "schema",
                                 "configured": spec in task_ev_set, "visitors": None, "hits": None})
    for kc in sorted(kc_set):
        ev_map.setdefault(f"conversion:{kc}", {"name": f"conversion:{kc}", "event_name": kc, "kind": "goal",
                                               "source": "taxonomy", "configured": True, "visitors": None, "hits": None})
    for spec in sorted(task_ev_set):
        bare = spec.split(":", 1)[1] if ":" in spec else spec
        ev_map.setdefault(spec, {"name": spec, "event_name": bare,
                                 "kind": "goal" if spec.startswith("conversion:") else "interaction",
                                 "source": "taxonomy", "configured": True, "visitors": None, "hits": None})
    for name, rec in (cat.get("raw_events") or {}).items():
        if name in ev_map or f"conversion:{name}" in ev_map:
            continue
        hits = int(rec.get("hits") or 0)
        ev_map[name] = {
            "name": name, "event_name": name, "kind": "raw", "source": rec.get("source") or "ga4",
            "configured": name in kc_set, "visitors": None, "hits": hits if hits >= k else None,
        }
    order = {"goal": 0, "interaction": 1, "raw": 2}
    events = sorted(ev_map.values(), key=lambda e: (order.get(e["kind"], 9), -(e["visitors"] or 0), -(e["hits"] or 0), e["name"]))
    return {
        "events": events, "pages": pages, "topics": sorted({r.topic for r in tax.pages}),
        "goals": [g.label for g in tax.goals], "stages": list(STAGES), "k": k,
    }
