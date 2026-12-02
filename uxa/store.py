from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .model import Session

SCHEMA = """
CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  visitor_id TEXT NOT NULL,
  source TEXT NOT NULL,
  started_at TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_sessions_visitor ON sessions(visitor_id);
CREATE INDEX IF NOT EXISTS ix_sessions_started ON sessions(started_at);
CREATE TABLE IF NOT EXISTS kv (
  key TEXT PRIMARY KEY, data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS annotations (
  source TEXT PRIMARY KEY, data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_log (
  ts TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL
);
"""


class Store:
    """Holds only sanitised, pseudonymous sessions."""

    def __init__(self, path: str | Path = ":memory:"):
        self.db = sqlite3.connect(str(path), check_same_thread=False)
        self.db.executescript(SCHEMA)

    def upsert(self, sessions: list[Session]) -> None:
        self.db.executemany(
            "INSERT OR REPLACE INTO sessions VALUES (?,?,?,?,?)",
            [(s.session_id, s.visitor_id, s.source, s.started_at.isoformat(), json.dumps(s.to_dict()))
             for s in sessions])
        self.db.commit()

    def all(self) -> list[Session]:
        return [Session.from_dict(json.loads(r[0])) for r in
                self.db.execute("SELECT data FROM sessions ORDER BY started_at")]

    def count(self) -> int:
        return self.db.execute("SELECT COUNT(*) FROM sessions").fetchone()[0]

    def by_visitor(self, visitor_ids: list[str]) -> list[Session]:
        q = ",".join("?" * len(visitor_ids))
        return [Session.from_dict(json.loads(r[0])) for r in
                self.db.execute(f"SELECT data FROM sessions WHERE visitor_id IN ({q})", visitor_ids)]

    def delete_visitors(self, visitor_ids: list[str]) -> int:
        q = ",".join("?" * len(visitor_ids))
        cur = self.db.execute(f"DELETE FROM sessions WHERE visitor_id IN ({q})", visitor_ids)
        self.db.commit()
        return cur.rowcount

    def purge_older_than(self, days: int, now: datetime | None = None) -> int:
        cutoff = ((now or datetime.now(timezone.utc)) - timedelta(days=days)).isoformat()
        cur = self.db.execute("DELETE FROM sessions WHERE started_at < ?", (cutoff,))
        self.db.commit()
        return cur.rowcount

    def clear(self) -> None:
        self.db.execute("DELETE FROM sessions")
        self.db.commit()

    def set_kv(self, key: str, value) -> None:
        self.db.execute("INSERT OR REPLACE INTO kv VALUES (?, ?)", (key, json.dumps(value)))
        self.db.commit()

    def get_kv(self, key: str, default=None):
        row = self.db.execute("SELECT data FROM kv WHERE key = ?", (key,)).fetchone()
        return json.loads(row[0]) if row else default

    def clear_annotations(self) -> None:
        """Remove the events a data source logged; the ones people logged in the app stay."""
        self.db.execute("DELETE FROM annotations WHERE source != 'app'")
        self.db.commit()

    def set_annotations(self, source: str, items: list[dict]) -> None:
        self.db.execute("INSERT OR REPLACE INTO annotations VALUES (?, ?)", (source, json.dumps(items)))
        self.db.commit()

    def annotations(self) -> list[dict]:
        out: list[dict] = []
        for (d,) in self.db.execute("SELECT data FROM annotations"):
            out.extend(json.loads(d))
        return sorted(out, key=lambda a: a["start"])

    def audit(self, action: str, detail: dict) -> None:
        from .auth import current_user   # who did it, when someone is signed in
        u = current_user.get()
        if u and "by" not in detail:
            detail = {**detail, "by": u.get("email")}
        self.db.execute("INSERT INTO audit_log VALUES (?,?,?)",
                        (datetime.now(timezone.utc).isoformat(), action, json.dumps(detail)))
        self.db.commit()

    def audit_entries(self, limit: int = 50) -> list[dict]:
        return [{"ts": ts, "action": a, "detail": json.loads(d)} for ts, a, d in
                self.db.execute("SELECT ts, action, detail FROM audit_log ORDER BY ts DESC LIMIT ?", (limit,))]
