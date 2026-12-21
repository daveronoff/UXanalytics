from __future__ import annotations

import json
import sqlite3
import threading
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
CREATE TABLE IF NOT EXISTS ai_usage (
  ts TEXT NOT NULL, site TEXT NOT NULL, feature TEXT NOT NULL, model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL, output_tokens INTEGER NOT NULL,
  cache_read_tokens INTEGER NOT NULL, cache_write_tokens INTEGER NOT NULL,
  cost_usd REAL NOT NULL, ok INTEGER NOT NULL, note TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_ai_usage_ts ON ai_usage(ts);
"""


class _LockedConnection:
    """One SQLite connection shared by all request threads, used by one thread at a time.

    FastAPI runs sync endpoints in a thread pool, so several requests reach the store at once. A bare
    shared connection then mixes up cursors (rows come back as None, or from another query), which showed
    as random HTTP 500s. Every statement runs, and its rows are read in full, while holding the lock."""

    def __init__(self, conn: sqlite3.Connection):
        self._conn, self.lock = conn, threading.RLock()

    def execute(self, sql: str, params=()) -> "_Result":
        with self.lock:
            cur = self._conn.execute(sql, params)
            return _Result(cur.fetchall(), cur.rowcount)

    def executemany(self, sql: str, rows) -> None:
        with self.lock:
            self._conn.executemany(sql, rows)

    def executescript(self, sql: str) -> None:
        with self.lock:
            self._conn.executescript(sql)

    def commit(self) -> None:
        with self.lock:
            self._conn.commit()


class _Result:
    def __init__(self, rows: list, rowcount: int):
        self.rows, self.rowcount = rows, rowcount

    def fetchone(self):
        return self.rows[0] if self.rows else None

    def fetchall(self) -> list:
        return self.rows

    def __iter__(self):
        return iter(self.rows)


class Store:
    """Holds only sanitised, pseudonymous sessions. Safe to use from several threads."""

    def __init__(self, path: str | Path = ":memory:"):
        conn = sqlite3.connect(str(path), check_same_thread=False, timeout=30)
        if str(path) != ":memory:":
            conn.execute("PRAGMA journal_mode=WAL")
            conn.execute("PRAGMA auto_vacuum=INCREMENTAL")
        self.db = _LockedConnection(conn)
        self.db.executescript(SCHEMA)

    def upsert(self, sessions: list[Session]) -> None:
        self.db.executemany(
            "INSERT OR REPLACE INTO sessions VALUES (?,?,?,?,?)",
            [(s.session_id, s.visitor_id, s.source, s.started_at.isoformat(),
              json.dumps(s.to_dict(), separators=(",", ":")))
             for s in sessions])
        self.db.commit()

    def all(self) -> list[Session]:
        with self.db.lock:
            cur = self.db._conn.execute("SELECT data FROM sessions ORDER BY started_at")
            return [Session.from_dict(json.loads(r[0])) for r in cur]

    def all_for_analysis(self, *, drop_event_types: frozenset[str] = frozenset(("scroll", "engagement")),
                         strip_pageview_title: bool = True) -> list[Session]:
        """Load sessions stripped of analysis-unused events/props to keep memory bounded."""
        with self.db.lock:
            cur = self.db._conn.execute("SELECT data FROM sessions ORDER BY started_at")
            return [Session.from_dict(json.loads(r[0]), drop_event_types=drop_event_types,
                                      strip_pageview_title=strip_pageview_title) for r in cur]

    def iter_for_analysis(self, *, since: datetime | None = None,
                          drop_event_types: frozenset[str] = frozenset(("scroll", "engagement")),
                          strip_pageview_title: bool = True, batch_size: int = 500):
        """Stream sessions in batches without holding the entire database in memory."""
        last_rowid = 0
        since_iso = since.isoformat() if since is not None else None
        while True:
            if since_iso is not None:
                rows = self.db.execute(
                    "SELECT rowid, data FROM sessions WHERE rowid > ? AND started_at >= ? ORDER BY rowid LIMIT ?",
                    (last_rowid, since_iso, batch_size)).fetchall()
            else:
                rows = self.db.execute(
                    "SELECT rowid, data FROM sessions WHERE rowid > ? ORDER BY rowid LIMIT ?",
                    (last_rowid, batch_size)).fetchall()
            if not rows:
                break
            last_rowid = rows[-1][0]
            for _, raw in rows:
                yield Session.from_dict(json.loads(raw), drop_event_types=drop_event_types,
                                        strip_pageview_title=strip_pageview_title)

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
        if cur.rowcount:
            self._reclaim()
        return cur.rowcount

    def clear(self) -> None:
        self.db.execute("DELETE FROM sessions")
        self.db.execute("DELETE FROM kv WHERE key = 'discovery_catalog'")
        self.db.commit()
        self._reclaim()

    def _reclaim(self) -> None:
        with self.db.lock:
            self.db._conn.execute("PRAGMA incremental_vacuum")
            self.db._conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")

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

    # ------------------------------------------------------------------ Claude API usage (uxa/ai_service.py)
    def add_ai_usage(self, row: dict) -> None:
        self.db.execute("INSERT INTO ai_usage VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                        (row["ts"], row["site"], row["feature"], row["model"], row["input_tokens"], row["output_tokens"],
                         row["cache_read_tokens"], row["cache_write_tokens"], row["cost_usd"], int(row["ok"]), row.get("note", "")))
        self.db.commit()

    def ai_usage(self, since: str = "", limit: int = 10000) -> list[dict]:
        """Usage rows from `since` (ISO time) on, newest first."""
        cols = ("ts", "site", "feature", "model", "input_tokens", "output_tokens", "cache_read_tokens",
                "cache_write_tokens", "cost_usd", "ok", "note")
        rows = self.db.execute(f"SELECT {', '.join(cols)} FROM ai_usage WHERE ts >= ? ORDER BY ts DESC LIMIT ?", (since, limit))
        return [{**dict(zip(cols, r)), "ok": bool(r[9])} for r in rows]

    def audit_entries(self, limit: int = 50, action: str | None = None) -> list[dict]:
        sql, args = "SELECT ts, action, detail FROM audit_log", []
        if action:
            sql += " WHERE action = ?"
            args.append(action)
        rows = self.db.execute(sql + " ORDER BY ts DESC LIMIT ?", (*args, limit))
        return [{"ts": ts, "action": a, "detail": json.loads(d)} for ts, a, d in rows]
