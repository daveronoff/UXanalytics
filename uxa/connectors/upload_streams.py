"""Streaming file readers (JSONL, JSON, CSV, gzip), timestamp parsing, and client-id extraction."""
from __future__ import annotations

import csv
import gzip
import io
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import IO, Any, Iterable, Iterator, Optional, Union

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

