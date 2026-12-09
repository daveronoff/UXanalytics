"""Shared math and formatting helpers for uxa.analysis modules."""
from __future__ import annotations

import math
from typing import Iterable


def cos(a: dict, b: dict) -> float:
    """Cosine similarity between two sparse key->weight mappings."""
    keys = set(a) | set(b)
    dot = sum(a.get(k, 0) * b.get(k, 0) for k in keys)
    na = math.sqrt(sum(v * v for v in a.values()))
    nb = math.sqrt(sum(v * v for v in b.values()))
    return dot / (na * nb) if na and nb else 0.0


def pct(x: float | None) -> str:
    """Format a 0..1 share as a whole-percent string, or 'n/a' when missing."""
    return "n/a" if x is None else f"{round(100 * x)}%"


def free_alias(taken: set[str], pool: Iterable[str], fallback: str | None = None) -> str:
    """Pick the first unused alias from `pool`; fall back to `fallback` or 'Group N'."""
    for name in pool:
        if name not in taken:
            return name
    if fallback is not None:
        return fallback
    i = 2
    while f"Group {i}" in taken:
        i += 1
    return f"Group {i}"
