"""Sitemap crawling, URL path normalization, sampling, and local path-list storage."""
from __future__ import annotations

import gzip
import io
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from urllib.parse import urlsplit

MAX_URLS = 20_000           # pages read from a sitemap
MAX_SITEMAPS = 40           # child sitemaps followed from a sitemap index
MAX_BYTES = 30 * 1024 * 1024
PROMPT_PAGES = 700          # page addresses listed in the prompt (the rest is summarised per section)


class SetupError(ValueError):
    pass


# ------------------------------------------------------------------ the site's pages (sitemap)

def _get(url: str, timeout: float = 20) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "UX-Analytics-site-setup/1.0 (sitemap reader)",
                                               "Accept": "application/xml,text/xml,*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:   # noqa: S310 (http(s) only, checked below)
        data = r.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise SetupError("The sitemap is larger than 30 MB.")
    if data[:2] == b"\x1f\x8b":
        data = gzip.GzipFile(fileobj=io.BytesIO(data)).read(MAX_BYTES)
    return data


def _locs(xml: bytes) -> tuple[list[str], list[str]]:
    """(page URLs, child sitemap URLs) in a sitemap or sitemap index."""
    try:
        root = ET.fromstring(xml)
    except ET.ParseError as e:
        raise SetupError(f"This isn't a sitemap (XML could not be read: {e}).")
    tag = root.tag.split("}")[-1]
    locs = [el.text.strip() for el in root.iter() if el.tag.split("}")[-1] == "loc" and el.text]
    return ([], locs) if tag == "sitemapindex" else (locs, [])


def fetch_sitemap(url: str, get=None) -> dict:
    """Read a sitemap (or sitemap index, gzipped or not) from the web. Returns {urls, sitemaps, note}."""
    import sys
    get = get or getattr(sys.modules.get("uxa.site_setup"), "_get", _get)
    url = (url or "").strip()
    if not re.match(r"^https?://[^/\s]+", url):
        raise SetupError("Enter the full address of the sitemap, starting with https://.")
    seen, queue, urls, note = set(), [url], [], ""
    while queue and len(seen) < MAX_SITEMAPS and len(urls) < MAX_URLS:
        u = queue.pop(0)
        if u in seen or not u.startswith(("http://", "https://")):
            continue
        seen.add(u)
        try:
            pages, children = _locs(get(u))
        except SetupError:
            if u == url:
                raise
            continue
        except Exception as e:
            if u == url:
                raise SetupError(f"The sitemap could not be loaded ({type(e).__name__}: {str(e)[:150]}). "
                                 "Check the address, or paste the page list instead.")
            continue
        urls.extend(pages)
        queue.extend(children)
    if queue:
        note = f"Read {len(seen)} sitemaps; {len(queue)} more were skipped."
    if len(urls) > MAX_URLS:
        urls, note = urls[:MAX_URLS], f"Only the first {MAX_URLS:,} pages are used."
    return {"urls": urls, "sitemaps": len(seen), "note": note}


def parse_page_list(text: str) -> list[str]:
    """Page addresses from a pasted or uploaded sitemap XML, or one address per line."""
    text = (text or "").strip()
    if text.startswith("<"):
        pages, children = _locs(text.encode("utf-8"))
        if children and not pages:
            raise SetupError("This is a sitemap index: it lists other sitemaps, not pages. Paste one of those, "
                             "or give the index's address so the app reads them all.")
        return pages[:MAX_URLS]
    return [ln.strip() for ln in text.splitlines() if ln.strip() and not ln.strip().startswith("#")][:MAX_URLS]


def to_paths(urls: list[str], domain: str = "") -> list[str]:
    """Distinct page paths (no domain, no query), in order; addresses on other domains are left out."""
    dom = re.sub(r"^www\.", "", (domain or "").lower())
    out, seen = [], set()
    for u in urls:
        if u.startswith("/"):
            path = u
        else:
            parts = urlsplit(u if "://" in u else "https://" + u)
            host = re.sub(r"^www\.", "", (parts.hostname or "").lower())
            if dom and host and not (host == dom or host.endswith("." + dom)):
                continue
            path = parts.path or "/"
        path = path.split("?")[0].split("#")[0] or "/"
        if path not in seen:
            seen.add(path)
            out.append(path)
    return out


def section_summary(paths: list[str], depth: int = 2, top: int = 60) -> list[tuple[str, int]]:
    """How many pages sit under each section: the first path segment, and below it the second one where
    that holds at least 3 pages (so /books/<title> stays one section, /de/books becomes its own)."""
    first = Counter("/" + "/".join([p for p in path.split("/") if p][:1]) for path in paths)
    out = Counter(first)
    if depth > 1:
        second = Counter("/" + "/".join(parts[:2]) for path in paths if len(parts := [p for p in path.split("/") if p]) > 2)
        out.update({k: v for k, v in second.items() if v >= 3})
    return sorted(out.items(), key=lambda kv: (-kv[1], kv[0]))[:top]


def sample_paths(paths: list[str], n: int = PROMPT_PAGES) -> list[str]:
    """Up to n paths that show every section: round-robin over sections, so big sections don't crowd out small ones."""
    if len(paths) <= n:
        return list(paths)
    by: dict[str, list[str]] = defaultdict(list)
    for p in paths:
        by["/" + "/".join([x for x in p.split("/") if x][:2])].append(p)
    out, i = [], 0
    while len(out) < n:
        added = False
        for sec in sorted(by, key=lambda s: -len(by[s])):
            if i < len(by[sec]):
                out.append(by[sec][i])
                added = True
                if len(out) >= n:
                    break
        if not added:
            break
        i += 1
    return sorted(out)




def save_paths(site_dir: Path, paths: list[str], source: str) -> None:
    (site_dir / "pages.json").write_text(json.dumps({"source": source, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                                                     "paths": paths}), encoding="utf-8")


def load_paths(site_dir: Path) -> dict:
    p = site_dir / "pages.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {"source": None, "at": None, "paths": []}

