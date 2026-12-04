"""Import an export straight from a link (Google Drive, or a Cloud Storage signed URL).

The download is streamed through the parser: nothing is written to disk and only the rows the app
keeps are held in memory, so a file of several GB works on a small server. Only Google hosts are
accepted, so the server can't be pointed at internal addresses.
"""
from __future__ import annotations

import io
import os
import re
from contextlib import contextmanager
from typing import Callable, Iterator, Optional
from urllib.parse import parse_qs, unquote, urlsplit

from .uploads import UploadError

ALLOWED_HOSTS = ("drive.google.com", "docs.google.com", "drive.usercontent.google.com", "storage.googleapis.com")
DRIVE_ID = re.compile(r"^[A-Za-z0-9_-]{10,}$")
DEFAULT_MAX_IMPORT_MB = 20_000


def drive_file_id(url: str) -> Optional[str]:
    """The file id of a Google Drive share link, in any of its usual shapes."""
    parts = urlsplit(url.strip())
    if parts.hostname not in ("drive.google.com", "docs.google.com", "drive.usercontent.google.com"):
        return None
    m = re.search(r"/(?:file/)?d/([A-Za-z0-9_-]{10,})", parts.path)
    if m:
        return m.group(1)
    ids = parse_qs(parts.query).get("id")
    return ids[0] if ids and DRIVE_ID.match(ids[0]) else None


def download_url(url: str) -> str:
    """Where to fetch the file itself. Drive links go to Drive's direct download, past the
    'can't scan this file for viruses' page that Drive shows for large files."""
    url = (url or "").strip()
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS:
        raise UploadError("Paste a Google Drive share link (or a Cloud Storage signed URL) starting with https://.")
    if parts.hostname == "storage.googleapis.com":
        return url
    if "/folders/" in parts.path:
        raise UploadError("This is a folder link. Share the file itself and paste its link.")
    fid = drive_file_id(url)
    if not fid:
        raise UploadError("This Google Drive link has no file id. Use the link from Share → Copy link.")
    return f"https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t"


def _filename(disposition: str) -> str:
    m = re.search(r"filename\*=UTF-8''([^;]+)", disposition, re.I) or re.search(r'filename="?([^";]+)"?', disposition, re.I)
    return unquote(m.group(1)).strip() if m else ""


class _Body(io.RawIOBase):
    """A streamed response body as a file object, with a size cap and a progress callback."""

    def __init__(self, chunks: Iterator[bytes], cap: int, progress: Optional[Callable[[int], None]]):
        self.chunks, self.cap, self.progress, self.read_bytes, self.rest = chunks, cap, progress, 0, b""

    def readable(self) -> bool:
        return True

    def readinto(self, b) -> int:                      # type: ignore[override]
        while not self.rest:
            try:
                self.rest = next(self.chunks)
            except StopIteration:
                return 0
            self.read_bytes += len(self.rest)
            if self.read_bytes > self.cap:
                raise UploadError(f"The file is larger than {self.cap // 2 ** 20:,} MB (UXA_MAX_IMPORT_MB).")
            if self.progress:
                self.progress(self.read_bytes)
        n = min(len(b), len(self.rest))
        b[:n], self.rest = self.rest[:n], self.rest[n:]
        return n


@contextmanager
def open_link(url: str, progress: Optional[Callable[[int], None]] = None, client=None):
    """Yields (binary stream, file name, size in bytes or None) for a share link."""
    import httpx
    target = download_url(url)
    cap = int(os.environ.get("UXA_MAX_IMPORT_MB", DEFAULT_MAX_IMPORT_MB)) * 2 ** 20
    own = client is None
    client = client or httpx.Client(follow_redirects=True, timeout=httpx.Timeout(60.0, read=300.0))
    try:
        with client.stream("GET", target) as resp:
            if resp.status_code in (401, 403, 404):
                raise UploadError("Google Drive refused the download. Share the file as “Anyone with the link” "
                                  "(Viewer), or check that the link is right.")
            if resp.status_code >= 400:
                raise UploadError(f"The download failed (HTTP {resp.status_code}).")
            if "text/html" in resp.headers.get("content-type", ""):
                raise UploadError("Google Drive sent a web page instead of the file. Share the file as “Anyone with "
                                  "the link” (Viewer); files in a shared drive may need the same setting there.")
            size = resp.headers.get("content-length")
            body = io.BufferedReader(_Body(resp.iter_bytes(1 << 16), cap, progress), buffer_size=1 << 16)
            yield body, _filename(resp.headers.get("content-disposition", "")), int(size) if size and size.isdigit() else None
    except httpx.HTTPError as e:
        raise UploadError(f"Could not download the file from Google Drive ({e.__class__.__name__}). Try again, "
                          "or check that the server can reach drive.usercontent.google.com.") from None
    finally:
        if own:
            client.close()
