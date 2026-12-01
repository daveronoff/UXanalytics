"""Wires connectors -> privacy pipeline -> store -> analysis."""
from __future__ import annotations

import os
import threading
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable

from .analysis import aggregate as agg
from .analysis.insights import headline_insights
from .analysis.organizations import org_stats
from .analysis.personas import build_personas
from .analysis.profiles import build_profiles
from .analysis.trends import trend_stats
from .connectors.base import Connector
from .enrichment.firmographics import IPinfoResolver, NullResolver, OrgResolver
from .model import RawSession
from .privacy.core import Pseudonymizer
from .privacy.pipeline import PrivacyPipeline
from .privacy.policy import SuppressionLog
from .privacy.ropa import record_of_processing
from .store import Store
from .taxonomy import Taxonomy

ROOT = Path(__file__).resolve().parent.parent
DEV_SECRET = "dev-only-secret-change-me-0000"


@dataclass
class Settings:
    secret: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_SECRET", DEV_SECRET))
    k_anon: int = field(default_factory=lambda: int(os.environ.get("UXA_K_ANON", "5")))
    retention_days: int = field(default_factory=lambda: int(os.environ.get("UXA_RETENTION_DAYS", "395")))
    rotation: str = field(default_factory=lambda: os.environ.get("UXA_PSEUDONYM_ROTATION", "quarterly"))
    site: str = field(default_factory=lambda: os.environ.get("UXA_SITE", "flowboard"))
    db_path: str = ""          # default: data/uxa-<site>.sqlite
    taxonomy_path: str = ""    # default: config/sites/<site>/taxonomy.yaml

    def __post_init__(self) -> None:
        self.db_path = self.db_path or os.environ.get("UXA_DB") or str(ROOT / "data" / f"uxa-{self.site}.sqlite")
        self.taxonomy_path = (self.taxonomy_path or os.environ.get("UXA_TAXONOMY")
                              or str(ROOT / "config" / "sites" / self.site / "taxonomy.yaml"))

    @property
    def using_dev_secret(self) -> bool:
        return self.secret == DEV_SECRET


class Engine:
    def __init__(self, settings: Settings | None = None, resolver: OrgResolver | None = None):
        self.settings = s = settings or Settings()
        if s.db_path != ":memory:":
            Path(s.db_path).parent.mkdir(parents=True, exist_ok=True)
        self.store = Store(s.db_path)
        self.taxonomy = Taxonomy.load(s.taxonomy_path)
        self.pseudo = Pseudonymizer(s.secret, s.rotation)
        if resolver is None:
            resolver = IPinfoResolver() if os.environ.get("IPINFO_TOKEN") else NullResolver()
        self.pipeline = PrivacyPipeline(self.pseudo, resolver, s.retention_days,
                                        own_domain=self.taxonomy.site.get("domain"))
        self._cache: dict[str, Any] | None = None
        self._lock = threading.Lock()

    # ------------------------------------------------------------------ ingest

    def ingest(self, raws: Iterable[RawSession]) -> dict:
        batch = []
        for raw in raws:
            s = self.pipeline.process(raw)
            if s:
                batch.append(s)
            if len(batch) >= 1000:
                self.store.upsert(batch)
                batch = []
        self.store.upsert(batch)
        purged = self.store.purge_older_than(self.settings.retention_days)
        self._cache = None
        stats = vars(self.pipeline.stats).copy()
        self.store.audit("ingest", {"stats": stats, "purged_retention": purged})
        return {**stats, "purged_retention": purged}

    def sync(self, connector: Connector, days: int = 90) -> dict:
        until = datetime.now(timezone.utc) + timedelta(days=1)
        since = until - timedelta(days=days + 1)
        if hasattr(connector, "annotations"):
            self.store.set_annotations(connector.name, connector.annotations())
        return self.ingest(connector.fetch(since, until))

    # ------------------------------------------------------------------ analysis

    def analyze(self) -> dict[str, Any]:
        with self._lock:
            if self._cache is not None:
                return self._cache
            k = self.settings.k_anon
            tax = self.taxonomy
            log = SuppressionLog()
            sessions = self.store.all()
            profiles = build_profiles(sessions, tax)
            plist = list(profiles.values())
            result: dict[str, Any] = {
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "site": tax.site,
                "k_anonymity": k,
                "metrics": agg.metric_stats(plist, k),
                "who": agg.who_stats(plist, tax, k, log),
                "tasks": agg.task_stats(plist, tax, k, log),
                "pains": agg.pain_stats(plist, tax, k, log),
                "needs": agg.need_stats(plist, k, log),
                "journeys": agg.journey_stats(plist, k, log),
                "journey_map": agg.journey_map(plist, tax, k, log),
                "personas": build_personas(profiles, tax, k, log),
                "organizations": org_stats(profiles, tax, k, log),
            }
            result["trends"] = trend_stats(profiles, tax, k, result["personas"], self.store.annotations())
            change = {r["id"]: r for r in result["trends"]["personas"]}
            for p in result["personas"]:
                p.pop("_members", None)                     # never expose membership
                p["trend"] = {"weekly": change[p["id"]]["weekly"], "change": change[p["id"]]["change"]}
            result["groups"] = _persona_groups(result["personas"])
            result["insights"] = headline_insights(result)
            result["privacy"] = {
                "k_anonymity": k,
                "cells_suppressed": log.cells_suppressed,
                "suppressed_by_dimension": dict(log.by_dimension),
                "pseudonym_rotation": self.settings.rotation,
                "retention_days": self.settings.retention_days,
                "using_dev_secret": self.settings.using_dev_secret,
                "ingest": vars(self.pipeline.stats),
                "declared_coverage": round(sum(1 for p in plist if p.declared) / len(plist), 3) if plist else 0,
            }
            self._cache = result
            return result

    # ------------------------------------------------------------------ data subject rights


    def _candidate_ids(self, source: str, raw_visitor_id: str) -> list[str]:
        """All pseudonyms a raw id may have had inside the retention window."""
        now = datetime.now(timezone.utc)
        ids, d = set(), 0
        while d <= self.settings.retention_days + 31:
            ids.add(self.pseudo("v", f"{source}:{raw_visitor_id}", now - timedelta(days=d)))
            d += 15
        return list(ids)

    def dsar_export(self, source: str, raw_visitor_id: str) -> dict:
        sessions = self.store.by_visitor(self._candidate_ids(source, raw_visitor_id))
        self.store.audit("dsar_export", {"source": source, "sessions": len(sessions)})
        return {"sessions": [s.to_dict() for s in sessions],
                "note": "Pseudonymous data held about this identifier. IP addresses and user agents are never stored."}

    def dsar_erase(self, source: str, raw_visitor_id: str) -> dict:
        n = self.store.delete_visitors(self._candidate_ids(source, raw_visitor_id))
        self._cache = None
        self.store.audit("dsar_erase", {"source": source, "sessions_deleted": n})
        return {"sessions_deleted": n}

    def ropa(self) -> dict:
        return record_of_processing(self.settings, self.taxonomy)


def _persona_groups(personas: list[dict]) -> list[dict]:
    groups: dict[str, dict] = {}
    for p in personas:
        g = groups.setdefault(p["group"]["id"], {**p["group"], "personas": [], "visitors": 0, "share": 0.0})
        g["personas"].append(p["id"])
        g["visitors"] += p["visitors"]
        g["share"] = round(g["share"] + p["share"], 3)
    return sorted(groups.values(), key=lambda g: g["color"])
