"""Several websites in one app, each with its own setup and its own data.

A site is a folder with a `taxonomy.yaml` (page topics, roles, tasks, goals) and optionally a
`personas.yaml` (persona hypotheses) and a `demo.yaml` (synthetic visitors). Sites come from two places:

  config/sites/<id>/       shipped with the app (Miltenyi Biotec); read-only
  <data dir>/sites/<id>/   added in the app; kept next to the databases, so on a host with a volume
                           they survive deploys

Every site has its own SQLite database (`uxa-<id>.sqlite` in the data dir) holding its visits, its
Setup changes (goals, page mapping, tasks, connectors) and its audit log. Accounts are shared by all
sites and stay in the first (default) site's database, where they have always been, so an existing
installation keeps its data and its accounts without any migration.

The site a request is about is chosen by the `X-UXA-Site` header, the `site` query parameter or the
`uxa_site` cookie the site switcher sets, in that order; without any of them it is the default site.
"""
from __future__ import annotations

import contextvars
import json
import os
import re
import threading
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable, Optional

import yaml

ROOT = Path(__file__).resolve().parent.parent
BUILTIN = ROOT / "config" / "sites"
COOKIE = "uxa_site"
HEADER = "x-uxa-site"
ID = re.compile(r"^[a-z0-9][a-z0-9-]{0,39}$")
META = "site.json"

# the site the current request is about
current_site: contextvars.ContextVar[Optional[str]] = contextvars.ContextVar("uxa_site", default=None)


class SiteError(ValueError):
    pass


def data_dir() -> Path:
    """Where the databases live: UXA_DATA_DIR, the Railway volume, the folder of UXA_DB, or ./data."""
    if os.environ.get("UXA_DATA_DIR"):
        return Path(os.environ["UXA_DATA_DIR"])
    if os.environ.get("RAILWAY_VOLUME_MOUNT_PATH"):
        return Path(os.environ["RAILWAY_VOLUME_MOUNT_PATH"])
    db = os.environ.get("UXA_DB")
    if db and db != ":memory:":
        return Path(db).parent
    return ROOT / "data"


def slug(text: str) -> str:
    """A site id from a name or domain: www.kids-books.example -> kids-books-example."""
    t = re.sub(r"^https?://", "", (text or "").strip().lower())
    t = re.sub(r"^www\.", "", t).split("/")[0]
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:40].strip("-")
    return t or "site"


@dataclass
class SiteInfo:
    id: str
    dir: Path
    builtin: bool
    name: str = ""
    domain: str = ""
    created: Optional[str] = None
    status: str = "active"        # "active", or "draft" while its setup file is not checked yet
    overridden: bool = False      # a shipped site whose setup was replaced in the app (kept in the data folder)

    @property
    def has_demo(self) -> bool:
        return (self.dir / "demo.yaml").exists()

    def public(self) -> dict:
        return {"id": self.id, "name": self.name or self.id, "domain": self.domain, "builtin": self.builtin,
                "status": self.status, "demo": self.has_demo, "created": self.created, "overridden": self.overridden}


def _read_info(d: Path, builtin: bool) -> Optional[SiteInfo]:
    if not ID.match(d.name):
        return None
    meta: dict = {}
    if (d / META).exists():
        try:
            meta = json.loads((d / META).read_text(encoding="utf-8")) or {}
        except ValueError:
            meta = {}
    if not (d / "taxonomy.yaml").exists() and meta.get("status") != "draft":
        return None
    name, domain = meta.get("name"), meta.get("domain")
    if (not name or not domain) and (d / "taxonomy.yaml").exists():
        try:
            site = (yaml.safe_load((d / "taxonomy.yaml").read_text(encoding="utf-8")) or {}).get("site") or {}
        except yaml.YAMLError:
            site = {}
        name = name or str(site.get("name") or "").replace(" (synthetic demo data)", "")
        domain = domain or str(site.get("domain") or "")
    return SiteInfo(id=d.name, dir=d, builtin=builtin, name=name or d.name, domain=domain or "",
                    created=meta.get("created"), status=meta.get("status", "active"))


class Sites:
    """The sites this app knows, and one analysis engine per site (made when first needed)."""

    def __init__(self, default: Optional[str] = None, make_engine: Optional[Callable] = None,
                 builtin_dir: Path = BUILTIN, user_dir: Optional[Path] = None, user_sites: bool = True):
        """`user_dir`: where sites added in the app are kept (default: <data dir>/sites); `user_sites=False`
        turns adding sites off, e.g. for an in-memory test database."""
        self.builtin_dir = builtin_dir
        self.user_dir = (user_dir or data_dir() / "sites") if user_sites else None
        self.default = default or os.environ.get("UXA_SITE", "miltenyi")
        self._make = make_engine
        self._engines: dict[str, object] = {}
        self._lock = threading.RLock()
        self._cache: Optional[list[SiteInfo]] = None

    # ---------------------------------------------------------------- which sites exist
    def all(self) -> list[SiteInfo]:
        """Every site, the default first. Read once and kept until a site is added or changed here."""
        with self._lock:
            if self._cache is None:
                self._cache = self._scan()
            return list(self._cache)

    def invalidate(self) -> None:
        with self._lock:
            self._cache = None

    def _scan(self) -> list[SiteInfo]:
        found: dict[str, SiteInfo] = {}
        for root, builtin in ((self.builtin_dir, True), (self.user_dir, False)):
            if root and root.is_dir():
                for d in sorted(root.iterdir()):
                    if not d.is_dir():
                        continue
                    if d.name in found:          # a shipped site whose setup was changed in the app
                        info = _read_info(d, True)
                        if info and info.status == "active":
                            info.overridden = True
                            found[d.name] = info
                    else:
                        info = _read_info(d, builtin)
                        if info:
                            found[d.name] = info
        for sid in self._engines:                 # engines handed in directly (tests, single-site use)
            if sid not in found:
                eng = self._engines[sid]
                site = getattr(getattr(eng, "taxonomy", None), "site", {}) or {}
                found[sid] = SiteInfo(id=sid, dir=Path(getattr(eng.settings, "taxonomy_path", ".")).parent, builtin=True,
                                      name=str(site.get("name", sid)).replace(" (synthetic demo data)", ""),
                                      domain=str(site.get("domain", "")))
        default = [found.pop(self.default)] if self.default in found else []
        return default + sorted(found.values(), key=lambda s: s.name.lower())

    def info(self, sid: str) -> Optional[SiteInfo]:
        return next((s for s in self.all() if s.id == sid), None)

    def ids(self) -> list[str]:
        return [s.id for s in self.all()]

    def exists(self, sid: str) -> bool:
        return self.info(sid) is not None

    # ---------------------------------------------------------------- engines
    def add_engine(self, sid: str, engine) -> None:
        with self._lock:
            self._engines[sid] = engine
            self._cache = None

    def engine(self, sid: Optional[str] = None):
        sid = sid or self.default
        with self._lock:
            if sid not in self._engines:
                info = self.info(sid)
                if info is None or info.status != "active" or self._make is None:
                    raise SiteError(f"There is no site “{sid}”.")
                self._engines[sid] = self._make(info, sid == self.default)
            return self._engines[sid]

    def loaded(self) -> dict[str, object]:
        return dict(self._engines)

    def forget(self, sid: str) -> None:
        """Drop the engine, e.g. after its setup file changed, so the next request builds it again."""
        with self._lock:
            self._engines.pop(sid, None)

    # ---------------------------------------------------------------- sites added in the app
    def write_meta(self, sid: str, **changes) -> SiteInfo:
        info = self.info(sid)
        if info is None:
            raise SiteError(f"There is no site “{sid}”.")
        if info.builtin and not info.overridden:
            info = self.writable(sid)
        p = info.dir / META
        meta = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
        meta.update({k: v for k, v in changes.items() if v is not None})
        p.write_text(json.dumps(meta, indent=2), encoding="utf-8")
        self.invalidate()
        return self.info(sid)

    def writable(self, sid: str) -> SiteInfo:
        """The site's folder in the data folder. A shipped site gets a copy of its files there first, which
        from then on replaces the shipped ones (the shipped files stay as they are)."""
        info = self.info(sid)
        if info is None:
            raise SiteError(f"There is no site “{sid}”.")
        if not info.builtin or info.overridden:
            return info
        if self.user_dir is None:
            raise SiteError("This site's setup can't be changed here: this app has no folder for its data.")
        import shutil
        d = self.user_dir / sid
        d.mkdir(parents=True, exist_ok=True)
        for f in ("taxonomy.yaml", "personas.yaml", "demo.yaml"):
            if (info.dir / f).exists() and not (d / f).exists():
                shutil.copy2(info.dir / f, d / f)
        (d / META).write_text(json.dumps({"name": info.name, "domain": info.domain, "status": "active",
                                          "created": info.created}, indent=2), encoding="utf-8")
        self.invalidate()
        return self.info(sid)

    def create(self, name: str, domain: str, sid: Optional[str] = None) -> SiteInfo:
        """A new, empty site (status "draft") until its setup file is uploaded and checked."""
        name, domain = (name or "").strip()[:80], (domain or "").strip()[:200]
        if not name:
            raise SiteError("Give the site a name.")
        if self.user_dir is None:
            raise SiteError("Sites can't be added here: this app has no folder for its data.")
        sid = sid or slug(domain or name)
        if sid in ("live", "template", "new"):      # taken by the app's own addresses (/api/sites/live, /sites/new)
            sid += "-site"
        if not ID.match(sid):
            raise SiteError("Use lower-case letters, digits and hyphens for the site's short name.")
        base, n = sid, 2
        while self.exists(sid) or (self.user_dir / sid).exists():
            sid = f"{base[:36]}-{n}"
            n += 1
        d = self.user_dir / sid
        d.mkdir(parents=True, exist_ok=False)
        meta = {"name": name, "domain": domain, "status": "draft",
                "created": datetime.now(timezone.utc).isoformat(timespec="seconds")}
        (d / META).write_text(json.dumps(meta, indent=2), encoding="utf-8")
        self.invalidate()
        return self.info(sid)
