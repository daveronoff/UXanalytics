"""What may be derived, from what, and how it may be shown.

This module encodes the platform's GDPR stance in code so it can't be bypassed by
a dashboard tweak:

* **No special-category inference (Art. 9).** Health, religion, ethnicity, political
  opinion, sexual orientation, trade-union membership, biometric/genetic data are never
  inferred and never accepted, not even if self-declared.
* **Sensitive-but-allowed attributes are never inferred from behaviour.** Gender and
  age come only from (a) self-declaration with research consent or (b) a vendor's own
  thresholded aggregate (e.g. GA4 demographics with Google Signals). Behavioural gender
  guessing is inaccurate, reinforces stereotypes and is profiling with no benefit.
* **Everything is reported at cohort level with k-anonymity.** Any breakdown cell with
  fewer than `k` distinct visitors is suppressed into "Other / suppressed".
* **Company, never person.** Employer is resolved at organisation level from a
  truncated IP, only for corporate networks, and only shown once >= k visitors from the
  same organisation exist.
"""
from __future__ import annotations

import re
from collections import Counter
from dataclasses import dataclass, field
from typing import Any, Iterable

SPECIAL_CATEGORY_TERMS = (
    "health", "medical", "disease", "illness", "disabilit", "pregnan", "mental health",
    "religio", "faith", "church", "mosque", "synagogue",
    "ethnic", "race", "racial",
    "politic", "party affiliation", "voting",
    "sexual", "sexual orientation", "lgbt", "gay", "lesbian",
    "trade union", "union member",
    "biometric", "genetic", "dna",
    "criminal", "conviction",
)
_SPECIAL_RE = re.compile(r"\b(?:" + "|".join(re.escape(t) for t in SPECIAL_CATEGORY_TERMS) + ")")

# Self-declared fields the platform accepts. Everything else is dropped on ingest.
DECLARED_ALLOWLIST: dict[str, set[str] | None] = {
    "role": None,               # free-ish, normalised later
    "seniority": {"individual contributor", "manager", "director", "executive", "student", "other"},
    "company_size": {"1-10", "11-50", "51-200", "201-1000", "1000+"},
    "industry": None,
    "goal": None,
    "gender": {"female", "male", "non-binary", "self-described", "prefer not to say"},
    "age_band": {"18-24", "25-34", "35-44", "45-54", "55-64", "65+", "prefer not to say"},
    "experience": {"new", "intermediate", "expert"},
    "team_size": None,
    "satisfaction": None,       # 1..5 CSAT
    "nps": None,                # 0..10
    "task_success": {"yes", "partly", "no"},
    "feedback": None,           # free text, PII-scrubbed
}

SENSITIVE_DECLARED_ONLY = {"gender", "age_band"}


def is_special_category(term: str) -> bool:
    t = re.sub(r"[_\-]+", " ", str(term).lower())
    return bool(_SPECIAL_RE.search(t))


def validate_taxonomy_tags(tags: Iterable[str]) -> None:
    bad = [t for t in tags if is_special_category(t)]
    if bad:
        raise ValueError(
            f"Taxonomy tags {bad} would infer GDPR Art. 9 special-category data. "
            "Remove them; the platform does not derive these attributes.")


def filter_declared(declared: dict[str, Any]) -> dict[str, Any]:
    from .core import scrub_text
    out: dict[str, Any] = {}
    for k, v in declared.items():
        if k not in DECLARED_ALLOWLIST or is_special_category(k):
            continue
        allowed = DECLARED_ALLOWLIST[k]
        if isinstance(v, str):
            v = scrub_text(v.strip())[:300]
            if is_special_category(v) and k != "feedback":
                continue
            if allowed is not None and v.lower() not in allowed:
                continue
            v = v.lower() if allowed is not None else v
        out[k] = v
    return out


@dataclass
class SuppressionLog:
    """Kept so the privacy report can show *how much* was withheld (never what)."""
    cells_suppressed: int = 0
    visitors_in_suppressed: int = 0
    by_dimension: Counter = field(default_factory=Counter)

    def add(self, dim: str, n_visitors: int) -> None:
        self.cells_suppressed += 1
        self.visitors_in_suppressed += n_visitors
        self.by_dimension[dim] += 1


def k_anonymize(counts: dict[str, int], k: int, dim: str, log: SuppressionLog | None = None,
                other_label: str = "Other / suppressed") -> dict[str, int]:
    """Fold every cell with < k distinct visitors into one bucket.

    If the fold bucket itself is < k it is dropped too, so the small cells cannot be
    recovered by subtraction from a known total.
    """
    out: dict[str, int] = {}
    other = 0
    for key, n in counts.items():
        if n >= k:
            out[key] = n
        else:
            other += n
            if log:
                log.add(dim, n)
    if other >= k:
        out[other_label] = other
    return dict(sorted(out.items(), key=lambda kv: -kv[1]))


def distribution(values_by_visitor: dict[str, Any], k: int, dim: str,
                 log: SuppressionLog | None = None) -> dict[str, Any]:
    """visitor -> value  ==>  k-anonymous share table."""
    counts = Counter(v for v in values_by_visitor.values() if v not in (None, ""))
    safe = k_anonymize(dict(counts), k, dim, log)
    total = sum(safe.values())
    return {
        "n": total,
        "coverage": round(total / len(values_by_visitor), 3) if values_by_visitor else 0,
        "values": [{"label": key, "visitors": n, "share": round(n / total, 3) if total else 0}
                   for key, n in safe.items()],
    }
