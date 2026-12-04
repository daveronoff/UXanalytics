"""File uploads for connectors whose tool can export data.

Each parser reads an export file and returns what the engine needs:

| connector         | file                                                        | becomes                         |
|-------------------|-------------------------------------------------------------|---------------------------------|
| ga4               | BigQuery export (`events_*` rows as JSONL/JSON/CSV), raw or flattened by `QUERY` in ga4.py | visits      |
| ga4_demographics  | CSV downloaded from a GA4 report or exploration (Gender and/or Age, optional Page path, Active users) | aggregates |
| mouseflow         | Recordings as JSON (API response) or CSV, one row per page view | friction on the matching GA4 visit, otherwise own visits |
| survey            | Survey answers as CSV/JSON with the GA client id            | self-declared answers on the matching GA4 visit |
| file_import       | Event-level CSV/JSONL as described in file.py               | visits                          |

Company lookup has no upload: it needs the IP address at the moment of the visit, which no
export contains.

Mouseflow and survey rows are joined to GA4 visits through the GA client id (`ga_client_id`,
the `_ga` cookie value, equal to GA4's `user_pseudo_id`). The join uses the same keyed
pseudonym the privacy pipeline gives the GA4 visitor, so no raw id is ever stored.
"""
from __future__ import annotations

import csv
import gzip
import hashlib
import io
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit
from typing import IO, Any, Iterable, Iterator, Optional, Union

from ..model import RawSession
from .file import FileConnector
from .ga4 import GA4BigQueryConnector
from .mouseflow import TAG_MAP, MouseflowConnector

# What can be uploaded per connector; shown in the Connectors tab.
UPLOADS: dict[str, dict[str, Any]] = {
    "ga4": {
        "kind": "visits", "accept": ".jsonl,.ndjson,.json,.csv,.gz", "link": True,
        "how": ["In BigQuery, export the events_* tables you want (or the result of the query in "
                "uxa/connectors/ga4.py) as newline-delimited JSON or CSV, optionally gzipped (.csv.gz).",
                "Session fields (source, device, country, referrer) may be filled on the first event only.",
                "Large exports: save them to Google Drive, share as “Anyone with the link”, and import the link. "
                "The file is streamed and sampled to about 30,000 visits (UXA_GA4_MAX_SESSIONS); unshare it afterwards.",
                "Raw export rows with event_params and flattened rows both work.",
                "Visits older than the retention period are skipped."],
    },
    "ga4_demographics": {
        "kind": "aggregate", "accept": ".csv,.json",
        "how": ["In GA4, open Reports → User attributes → Demographic details, choose Gender or Age, "
                "then Share this report → Download file → CSV. Upload one file per dimension.",
                "For per-page estimates, use an exploration with Page path, Gender or Age, and Active users.",
                "Rows Google marks as unknown are ignored."],
    },
    "mouseflow": {
        "kind": "enrich", "accept": ".json,.jsonl,.csv",
        "how": ["Save recordings from the Mouseflow API as JSON, or a CSV with one row per page view: "
                "recording_id, created, url, tags, visitor_id, device, country, referrer.",
                "Add the GA client id to each recording (custom variable ga_client_id) so friction is "
                "joined to the matching GA4 visit. Recordings without it count as separate visits."],
    },
    "survey": {
        "kind": "declared", "accept": ".csv,.json,.jsonl",
        "how": ["One row per answer with ga_client_id, submitted_at and any of: role, seniority, experience, "
                "goal, task_success (yes/partly/no), satisfaction, nps, feedback.",
                "Answers are joined to the GA4 visit closest in time, so upload your GA4 export first.",
                "Only upload answers from people who agreed to research use. A consent_research column "
                "with no/false drops that row."],
    },
    "file_import": {
        "kind": "visits", "accept": ".jsonl,.ndjson,.csv",
        "how": ["One row per event: session_id, visitor_id, ts, type, url, plus optional columns "
                "(see uxa/connectors/file.py)."],
    },
}
NO_UPLOAD = {
    "ip_company": "No file upload: the lookup needs each visitor's IP address at the moment of the visit, "
                  "and no export contains it. Use the first-party collector.",
}

CLIENT_ID_KEYS = ("ga_client_id", "gaclientid", "ga_cid", "client_id", "clientid", "user_pseudo_id", "ga")
TIME_KEYS = ("submitted_at", "submitted", "ts", "timestamp", "time", "date", "created", "created_at", "end_date")
TRUE = {"1", "true", "yes", "y", "granted", "ja"}
FALSE = {"0", "false", "no", "n", "denied", "nein"}


class UploadError(ValueError):
    """The file can't be read as this connector's export. The message is shown to the user."""


# ---------------------------------------------------------------------------- reading files

def text_stream(raw: IO[bytes], name: str = "") -> tuple[Iterator[str], str]:
    """Lines of a binary stream (a file or a download), and the suffix that says its format.
    gzip is recognised by its magic bytes, so a download without a name works too. The format
    comes from the name (x.csv, x.csv.gz) or, failing that, from the first character."""
    buf = raw if isinstance(raw, io.BufferedReader) else io.BufferedReader(raw)  # type: ignore[arg-type]
    name = name.lower()
    gz_name = name.endswith(".gz")
    if gz_name:
        name = name[:-3]
    if buf.peek(2)[:2] != b"\x1f\x8b" and gz_name:
        raise UploadError("The .gz file could not be unpacked. Is it a gzip file?")
    if buf.peek(2)[:2] == b"\x1f\x8b":
        buf = io.BufferedReader(gzip.GzipFile(fileobj=buf))  # type: ignore[arg-type]
    text = io.TextIOWrapper(buf, encoding="utf-8-sig", errors="replace", newline="")
    suffix = Path(name).suffix
    try:
        first = text.readline()
        while first and not first.strip():
            first = text.readline()
    except (OSError, EOFError):
        raise UploadError("The .gz file could not be unpacked. Is it a gzip file?") from None
    if suffix not in {".csv", ".tsv", ".txt", ".jsonl", ".ndjson", ".json"}:
        head = first.lstrip()[:1]
        suffix = ".jsonl" if head == "{" else ".json" if head == "[" else ".csv"

    def lines() -> Iterator[str]:
        try:
            if first:
                yield first
            yield from text
        except (OSError, EOFError):
            raise UploadError("The file ended early or is not a valid gzip file.") from None
        finally:
            text.close()
    return lines(), suffix


def records_from_stream(raw: IO[bytes], name: str = "") -> Iterator[dict]:
    """Rows from JSONL/NDJSON, JSON (a list, or an object holding one) or CSV (GA4's # comment
    lines and blank lines before the table are skipped), each optionally gzipped. JSONL and CSV
    are read line by line, so large exports never have to fit in memory or on disk."""
    lines, suffix = text_stream(raw, name)
    if suffix == ".json":
        text = "".join(lines)
        if _looks_like_jsonl(text):
            yield from _jsonl(io.StringIO(text))
            return
        try:
            data = json.loads(text)
        except json.JSONDecodeError as e:
            raise UploadError(f"The file is not valid JSON ({e.msg}, line {e.lineno}).") from None
        if isinstance(data, dict):
            for key in ("recordings", "rows", "data", "items", "responses", "events"):
                if isinstance(data.get(key), list):
                    data = data[key]
                    break
        if isinstance(data, dict):
            data = [data]
        if not isinstance(data, list):
            raise UploadError("Expected a list of rows in the JSON file.")
        yield from (r for r in data if isinstance(r, dict))
    elif suffix in {".jsonl", ".ndjson"}:
        yield from _jsonl(lines)
    elif suffix in {".csv", ".tsv", ".txt"}:
        yield from _csv_rows(lines, suffix)
    else:
        raise UploadError(f"Unsupported file type {suffix or '(none)'}. Use JSON, JSONL or CSV (optionally .gz).")


def read_records(path: Path) -> Iterator[dict]:
    """Rows of an export file; see records_from_stream."""
    with open(path, "rb") as f:
        yield from records_from_stream(f, path.name)


def _jsonl(lines: Iterable[str]) -> Iterator[dict]:
    for n, line in enumerate(lines, 1):
        if line.strip():
            try:
                yield json.loads(line)
            except json.JSONDecodeError as e:
                raise UploadError(f"Line {n} is not valid JSON ({e.msg}).") from None


def _csv_rows(f: Iterable[str], suffix: str) -> Iterator[dict]:
    """The first table of a CSV: leading # comments and blank lines skipped, ends at a blank line
    (GA4 report downloads can hold several tables)."""
    it = iter(f)
    header = None
    for ln in it:
        if ln.strip() and not ln.lstrip().startswith("#"):
            header = ln
            break
    if header is None:
        raise UploadError("The CSV file has no table.")
    delim = "\t" if suffix == ".tsv" or header.count("\t") > header.count(",") else \
        ";" if header.count(";") > header.count(",") else ","

    def body() -> Iterator[str]:
        yield header
        for ln in it:
            if ln.lstrip().startswith("#"):
                continue
            if not ln.strip():
                return
            yield ln
    reader = csv.DictReader(body(), delimiter=delim)
    for row in reader:
        # A spreadsheet app re-saving the file can wrap a whole line in quotes: one filled column that
        # holds the real row. Read that line again.
        names = reader.fieldnames or []
        first = row.get(names[0]) if names else None
        if first and delim in first and len(names) > 1 and all(row.get(n) in (None, "") for n in names[1:]):
            values = next(csv.reader([first], delimiter=delim), [])
            if len(values) == len(names):
                row = dict(zip(names, values))
        yield row


def _looks_like_jsonl(text: str) -> bool:
    lines = [ln for ln in text.splitlines()[:3] if ln.strip()]
    return len(lines) > 1 and all(ln.strip().startswith("{") and ln.strip().endswith("}") for ln in lines)


def _norm_key(k: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", str(k).strip().lower()).strip("_")


def _pick(row: dict, keys: Iterable[str]) -> Any:
    norm = {_norm_key(k): v for k, v in row.items()}
    for k in keys:
        v = norm.get(_norm_key(k))
        if v not in (None, ""):
            return v
    return None


def parse_time(v: Any) -> Optional[datetime]:
    """ISO 8601, 'YYYY-MM-DD HH:MM:SS UTC', epoch seconds/ms/µs, or YYYYMMDD."""
    if v in (None, ""):
        return None
    if isinstance(v, datetime):
        return v if v.tzinfo else v.replace(tzinfo=timezone.utc)
    s = str(v).strip()
    if re.fullmatch(r"\d{8}", s):
        return datetime.strptime(s, "%Y%m%d").replace(tzinfo=timezone.utc)
    if re.fullmatch(r"\d+(\.\d+)?", s):
        x = float(s)
        x = x / 1e6 if x > 1e14 else x / 1e3 if x > 1e11 else x
        return datetime.fromtimestamp(x, tz=timezone.utc)
    s = re.sub(r"\s*UTC$", "+00:00", s).replace("Z", "+00:00")
    for cand in (s, s.replace(" ", "T", 1)):
        try:
            dt = datetime.fromisoformat(cand)
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            pass
    for fmt in ("%d.%m.%Y %H:%M", "%d.%m.%Y %H:%M:%S", "%d.%m.%Y", "%m/%d/%Y %H:%M:%S", "%m/%d/%Y %H:%M", "%m/%d/%Y"):
        try:
            return datetime.strptime(s, fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            pass
    return None


def client_id_of(row: dict) -> Optional[str]:
    """GA client id from a column, or from Mouseflow custom variables (dict, list of pairs, or the
    API's list of "key=value" strings).
    A full _ga cookie value (GA1.1.123.456) is reduced to the client id (123.456)."""
    v = _pick(row, CLIENT_ID_KEYS)
    if v is None:
        for key in ("customVariables", "custom_variables", "variables", "tags_custom"):
            cv = row.get(key)
            if isinstance(cv, dict):
                v = _pick(cv, CLIENT_ID_KEYS)
            elif isinstance(cv, list):
                pairs = {str(x.get("key") or x.get("name") or ""): x.get("value") for x in cv if isinstance(x, dict)}
                pairs.update(dict(str(x).split("=", 1) for x in cv if isinstance(x, str) and "=" in x))
                v = _pick(pairs, CLIENT_ID_KEYS)
            if v:
                break
    if v in (None, ""):
        return None
    m = re.search(r"(\d+\.\d+)$", str(v).strip())
    return m.group(1) if m else str(v).strip()


# ---------------------------------------------------------------------------- GA4 BigQuery export

def _param(value: Any) -> Any:
    if not isinstance(value, dict):
        return value
    for k in ("string_value", "int_value", "float_value", "double_value"):
        if value.get(k) not in (None, ""):
            return value[k]
    return None


def flatten_ga4_row(r: dict) -> dict:
    """A raw `events_*` row (nested event_params, device, geo, traffic_source, privacy_info) or a
    row already flattened by QUERY -> the flat shape GA4BigQueryConnector.rows_to_sessions reads."""
    if "event_params" in r or "event_timestamp" in r:
        params = r.get("event_params") or []
        if isinstance(params, str):
            params = json.loads(params) if params.strip().startswith("[") else []
        p = {x.get("key"): _param(x.get("value")) for x in params if isinstance(x, dict)}
        dev = r.get("device") if isinstance(r.get("device"), dict) else {}
        geo = r.get("geo") if isinstance(r.get("geo"), dict) else {}
        ts_src = r.get("traffic_source") if isinstance(r.get("traffic_source"), dict) else {}
        priv = r.get("privacy_info") if isinstance(r.get("privacy_info"), dict) else {}
        out = {
            "user_pseudo_id": r.get("user_pseudo_id"),
            "session_id": p.get("ga_session_id", r.get("session_id")),
            "ts": parse_time(r.get("event_timestamp") or r.get("ts")),
            "event_name": r.get("event_name"),
            "page_location": p.get("page_location", r.get("page_location")),
            "page_title": p.get("page_title", r.get("page_title")),
            "file_name": p.get("file_name"),
            "action": p.get("action"),
            "label": p.get("label"),
            "filter_group": p.get("filter_group"),
            "product_finder_step": p.get("product_finder_step"),
            "variant": p.get("variant"),
            "title": p.get("title"),
            "engagement_time_msec": _int(p.get("engagement_time_msec")),
            "page_referrer": p.get("page_referrer"),
            "search_term": p.get("search_term"),
            "percent_scrolled": _int(p.get("percent_scrolled")),
            "utm_source": ts_src.get("source", r.get("traffic_source.source")),
            "utm_medium": ts_src.get("medium", r.get("traffic_source.medium")),
            "utm_campaign": ts_src.get("name", r.get("traffic_source.name")),
            "device": dev.get("category", r.get("device.category")),
            "language": dev.get("language", r.get("device.language")),
            "country": geo.get("country", r.get("geo.country")),
            "analytics_storage": priv.get("analytics_storage", r.get("privacy_info.analytics_storage")),
        }
    else:
        out = {k: (v if v != "" else None) for k, v in r.items()}
        out["ts"] = parse_time(r.get("ts"))
        for k in ("engagement_time_msec", "percent_scrolled", "session_engagement_msec"):
            out[k] = _int(out.get(k))
    return out


def _int(v: Any) -> Optional[int]:
    try:
        return int(float(v)) if v not in (None, "") else None
    except (TypeError, ValueError):
        return None


DEFAULT_GA4_MAX_SESSIONS = 30_000


def ga4_max_sessions() -> int:
    """Most GA4 visits one import keeps (UXA_GA4_MAX_SESSIONS); larger exports are sampled."""
    try:
        return max(100, int(os.environ.get("UXA_GA4_MAX_SESSIONS", DEFAULT_GA4_MAX_SESSIONS)))
    except ValueError:
        return DEFAULT_GA4_MAX_SESSIONS


def _visitor_hash(uid: str) -> float:
    """A stable number in [0, 1) per visitor, so a sample keeps whole visitors."""
    return int.from_bytes(hashlib.blake2b(uid.encode(), digest_size=8).digest(), "big") / 2 ** 64


def ga4_sessions(source: Union[Path, Iterable[dict]], key_events: Iterable[str] = (),
                 max_sessions: Optional[int] = None, stats: Optional[dict] = None) -> list[RawSession]:
    """GA4 export rows (a file, or rows streamed from a download) -> visits.

    Memory stays bounded however large the export is: rows the app can't use are skipped as they
    arrive (events the app doesn't map), and once more than `max_sessions` visits are
    held, the visitor sample is halved (visitors whose stable hash is above the new cut are
    dropped, and later rows of theirs are skipped). The result is a random sample of whole
    visitors. `stats` receives rows read, visits kept and the share of visitors sampled."""
    from .ga4 import EVENT_MAP
    limit = max_sessions or ga4_max_sessions()
    wanted = set(EVENT_MAP) | set(key_events)
    rows_in = rows_used = 0
    cut = 1.0
    hashes: dict[str, float] = {}
    groups: dict[tuple, list[dict]] = {}
    records = read_records(source) if isinstance(source, Path) else source
    for r in records:
        rows_in += 1
        f = flatten_ga4_row(r)
        uid, name = f.get("user_pseudo_id"), f.get("event_name")
        if not uid or not name or not f.get("ts") or name not in wanted:
            continue
        if name == "teaser" and f.get("action") != "click_cta":
            continue
        uid = str(uid)
        h = hashes.get(uid)
        if h is None:
            h = hashes[uid] = _visitor_hash(uid)
        if h >= cut:
            continue
        loc = f.get("page_location")
        if loc:                                 # only path and query are kept later anyway
            parts = urlsplit(str(loc))
            f["page_location"] = parts.path + (f"?{parts.query}" if parts.query else "") if parts.netloc else loc
        # keep memory small: drop empty fields, share repeated strings (ids, URLs, titles)
        row = {k: sys.intern(v) if isinstance(v, str) else v for k, v in f.items() if v not in (None, "")}
        key = (uid, row.get("session_id"))
        groups.setdefault(key, []).append(row)
        rows_used += 1
        while len(groups) > limit:
            cut /= 2
            for k in [k for k in groups if hashes[k[0]] >= cut]:
                del groups[k]
            hashes = {u: x for u, x in hashes.items() if x < cut}
        if len(hashes) > 4 * limit:             # forget visitors without kept rows (they are below the cut)
            kept = {k[0] for k in groups}
            hashes = {u: x for u, x in hashes.items() if u in kept}
    if not groups:
        raise UploadError("No GA4 events found. Each row needs user_pseudo_id, event_name and "
                          "event_timestamp (raw export) or ts (flattened).")
    if stats is not None:
        stats.update({"rows_read": rows_in, "rows_used": sum(len(v) for v in groups.values()),
                      "visits_kept": len(groups), "sampled_share": cut})
    rows = (row for evs in groups.values() for row in evs)
    return list(GA4BigQueryConnector.rows_to_sessions(rows, key_events=key_events))


# ---------------------------------------------------------------------------- Mouseflow

def mouseflow_recordings(path: Path) -> list[dict]:
    """JSON recordings pass through; CSV rows (one per page view) are grouped into recordings."""
    rows = list(read_records(path))
    if not rows:
        raise UploadError("The file has no recordings.")
    if any(isinstance(r.get("pageViews") or r.get("pages"), list) or "entryUrl" in r for r in rows):
        return rows
    recs: dict[str, dict] = {}
    for r in rows:
        rid = _pick(r, ("recording_id", "recordingid", "id", "session_id"))
        url = _pick(r, ("url", "page", "page_url", "uri"))
        if not rid or not url:
            continue
        rec = recs.setdefault(str(rid), {
            "id": str(rid), "created": _pick(r, ("created", "start", "started_at", "date", "ts")),
            "visitorId": _pick(r, ("visitor_id", "visitorid", "visitor")), "ga_client_id": client_id_of(r),
            "device": _pick(r, ("device", "device_type")), "country": _pick(r, ("country",)),
            "referrer": _pick(r, ("referrer",)), "pageViews": []})
        tags = _pick(r, ("tags", "friction_tags")) or ""
        rec["pageViews"].append({"url": url, "startTime": _pick(r, ("page_time", "time", "ts", "created")),
                                 "scroll": _int(_pick(r, ("scroll", "scroll_depth"))),
                                 "tags": [t for t in re.split(r"[,;| ]+", str(tags)) if t]})
    if not recs:
        raise UploadError("No recordings found. A CSV needs recording_id and url columns.")
    return list(recs.values())


def mouseflow_session(rec: dict) -> Optional[RawSession]:
    s = MouseflowConnector.recording_to_session(rec)
    if s:
        for e in s.events:                     # mark what Mouseflow measured directly
            if e.type in set(TAG_MAP.values()):
                e.props = {**e.props, "source": "mouseflow"}
    return s


# ---------------------------------------------------------------------------- survey

SURVEY_FIELDS = ("role", "seniority", "experience", "goal", "task_success", "satisfaction", "nps",
                 "feedback", "company_size", "industry", "team_size", "gender", "age_band")


def survey_answers(path: Path) -> list[dict]:
    out = []
    for r in read_records(path):
        consent = _pick(r, ("consent_research", "research_consent", "consent"))
        if consent is not None and str(consent).strip().lower() in FALSE:
            out.append({"skip": "no research consent"})
            continue
        answers = {}
        for f in SURVEY_FIELDS:
            v = _pick(r, (f,))
            if v is not None:
                answers[f] = v if f in ("satisfaction", "nps") and not isinstance(v, str) else str(v).strip()
        out.append({"client_id": client_id_of(r), "at": parse_time(_pick(r, TIME_KEYS)), "answers": answers})
    if not out:
        raise UploadError("The file has no answers.")
    return out


# ---------------------------------------------------------------------------- GA4 demographics

DEMO_DIMS = {"gender": "gender", "age": "age", "user_age_bracket": "age", "age_bracket": "age", "user_gender": "gender"}
PAGE_KEYS = ("page_path", "page_path_and_screen_class", "page_location", "landing_page", "page")
USER_KEYS = ("active_users", "total_users", "users", "new_users")
UNKNOWN = {"unknown", "(not set)", "(other)", "not set", "other", ""}


def demographics_table(path: Path) -> dict:
    """GA4 report/exploration CSV -> {"site": {dim: {value: users}}, "pages": {path: {dim: {...}}}}."""
    rows = list(read_records(path))
    if rows and isinstance(rows[0].get("site"), dict):          # already in the app's own shape
        return {"site": rows[0]["site"], "pages": rows[0].get("pages", {})}
    site: dict[str, dict[str, int]] = {}
    pages: dict[str, dict[str, dict[str, int]]] = {}
    found = set()
    for r in rows:
        norm = {_norm_key(k): v for k, v in r.items()}
        users = next((_count(norm[k]) for k in USER_KEYS if k in norm), None)
        if users is None:
            continue
        page = next((norm[k] for k in PAGE_KEYS if norm.get(k)), None)
        for col, dim in DEMO_DIMS.items():
            if col not in norm:
                continue
            val = str(norm[col]).strip().lower()
            if val in UNKNOWN or val in {"total", "totals", "grand total"}:
                continue
            found.add(dim)
            if page:
                path_ = str(page).split("?")[0]
                path_ = re.sub(r"^https?://[^/]+", "", path_) or "/"
                cell = pages.setdefault(path_, {}).setdefault(dim, {})
                cell[val] = cell.get(val, 0) + users
            else:
                site.setdefault(dim, {})[val] = site.get(dim, {}).get(val, 0) + users
    if not found:
        raise UploadError("No Gender or Age column with Active users found. Download the GA4 "
                          "Demographic details report as CSV.")
    if pages and not site:                     # exploration with pages only: site totals from the pages
        for dims in pages.values():
            for dim, vals in dims.items():
                for v, c in vals.items():
                    site.setdefault(dim, {})[v] = site.get(dim, {}).get(v, 0) + c
    return {"site": site, "pages": pages}


def _count(v: Any) -> Optional[int]:
    digits = re.sub(r"[^\d]", "", str(v))
    return int(digits) if digits else None


def merge_demographics(old: Optional[dict], new: dict) -> dict:
    """A gender file and an age file uploaded one after the other end up in one table."""
    out = {"source": "GA4 report export (uploaded)", "site": dict((old or {}).get("site") or {}),
           "pages": {k: dict(v) for k, v in ((old or {}).get("pages") or {}).items()}}
    for dim, vals in new["site"].items():
        out["site"][dim] = vals
    for path_, dims in new["pages"].items():
        out["pages"].setdefault(path_, {}).update(dims)
    return out


# ---------------------------------------------------------------------------- generic event files

def file_sessions(path: Path) -> list[RawSession]:
    if path.suffix.lower() not in {".jsonl", ".ndjson", ".csv"}:
        raise UploadError("Use JSONL or CSV for the event import.")
    try:
        return list(FileConnector(path).fetch(datetime(1970, 1, 1, tzinfo=timezone.utc),
                                              datetime.now(timezone.utc) + timedelta(days=2)))
    except KeyError as e:
        raise UploadError(f"Missing column {e}. Each row needs session_id, visitor_id, ts, type and url.") from None
    except (ValueError, json.JSONDecodeError) as e:
        raise UploadError(f"Could not read a row: {e}") from None


__all__ = ["UPLOADS", "NO_UPLOAD", "UploadError", "read_records", "ga4_sessions", "mouseflow_recordings",
           "mouseflow_session", "survey_answers", "demographics_table", "merge_demographics", "file_sessions",
           "client_id_of", "parse_time"]
