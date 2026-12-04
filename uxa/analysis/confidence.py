"""Evidence labels for everything the app shows.

basis
  measured    straight from a source (GA4 page views, conversions, channel, device ...)
  derived     computed from measured data by a fixed, documented rule (task success, u-turns)
  google      Google's own modelled aggregate (GA4 demographics via Google Signals)
  assumption  an interpretation (persona identity, job role, needs, motivations, causes)
  validated   an assumption confirmed by direct evidence (e.g. survey answers)

confidence: high (>= 0.75), medium (>= 0.5), low (< 0.5), computed from evidence strength:
sample size, share of the group showing the signal, margin over alternatives, how specific
the signal is, and whether the claim is about behaviour or about motivation.
"""
from __future__ import annotations

from typing import Optional


def level(score: float) -> str:
    return "high" if score >= 0.75 else "medium" if score >= 0.5 else "low"


def size_factor(n: int) -> float:
    """Few visitors make any claim shakier: 0.6 at n=0, 1.0 from 200 visitors."""
    return 0.6 + 0.4 * min(1.0, n / 200)


def claim(basis: str, score: Optional[float] = None, why: str = "", validate: str = "",
          improve_with: Optional[list[str]] = None) -> dict:
    out = {"basis": basis, "why": why}
    if score is not None:
        score = max(0.0, min(1.0, score))
        out.update({"score": round(score, 2), "confidence": level(score)})
    if validate:
        out["validate"] = validate
    if improve_with:
        out["improve_with"] = improve_with
    return out


MEASURED = claim("measured", why="Counted directly in Google Analytics.")

# How reliably each friction signal indicates a real problem, and whether the stated cause
# ("asks for more effort than people want to give") is our interpretation.
SIGNAL_RELIABILITY = {
    "not_found": 0.9, "form_abandon": 0.7, "form_retry": 0.55, "u_turn": 0.5, "search_refine": 0.55,
    "search_exit": 0.55, "filter_struggle": 0.55, "filter_exit": 0.55, "quick_exit": 0.4, "task_fail": 0.5,
    "zero_results": 0.85,
    "rage_click": 0.8, "dead_click": 0.7, "error": 0.85, "form_error": 0.8,
}
CAUSE_CAP = 0.55   # why people struggle is always an interpretation without research
