"""Record of Processing Activities (Art. 30) skeleton, generated from the live config.

This is a starting point for your DPO, not legal advice.
"""
from __future__ import annotations

from typing import Any


def record_of_processing(settings: Any, taxonomy: Any) -> dict:
    return {
        "controller": "<your organisation>",
        "processing_activities": [
            {
                "name": "UX analytics: cohort personas, journeys, jobs-to-be-done, friction",
                "purpose": "Improve usability and content of the website/product based on aggregated behaviour.",
                "legal_basis": "Consent (Art. 6(1)(a) GDPR; § 25(1) TDDDG / Art. 5(3) ePrivacy) for "
                               "client-side tracking; legitimate interest (Art. 6(1)(f)) for aggregated reporting "
                               "on already-collected, pseudonymised data.",
                "data_categories": ["pseudonymous visitor/session ids (keyed HMAC, rotated "
                                    f"{settings.rotation})",
                                    "pages viewed (query strings stripped to an allow-list)",
                                    "interaction events (clicks, scrolls, form events, site search terms - PII-scrubbed)",
                                    "device class, country, browser language, referrer domain, campaign"],
                "not_processed": ["IP addresses (used transiently, truncated, for company lookup only; never stored)",
                                  "user agent strings", "names, e-mails, phone numbers",
                                  "Mouseflow IP address, city, region, coordinates and replay links "
                                  "(dropped when a recording is received, before anything is stored)",
                                  "special categories (Art. 9) - blocked in code"],
                "retention": f"{settings.retention_days} days, enforced on every sync",
                "recipients": ["analytics source vendors under their DPAs (Google, Mouseflow, ...)"],
                "safeguards": [f"k-anonymity (k={settings.k_anon}) on every reported breakdown",
                               "no individual-level views in the UI or API",
                               "data subject export & erasure endpoints",
                               "audit log of ingest and DSAR actions"],
            },
            {
                "name": "Company-level enrichment (B2B)",
                "purpose": "Understand which kinds of organisations use the site, to prioritise content.",
                "legal_basis": "Consent (separate 'enrichment' purpose in the CMP)",
                "data_categories": ["organisation name/industry/size resolved from truncated IP of corporate networks"],
                "safeguards": ["residential/mobile/ISP networks never resolved",
                               f"organisations shown only with >= {settings.k_anon} visitors",
                               "no per-person attribution, no per-role counts within an organisation"],
            },
            {
                "name": "Self-declared research data (micro-surveys)",
                "purpose": "Describe personas with attributes people chose to share (role, seniority, goals, "
                           "optionally gender and age band).",
                "legal_basis": "Consent (Art. 6(1)(a)); every sensitive question offers 'prefer not to say'",
                "safeguards": ["allow-listed fields and values only", "gender/age never inferred from behaviour",
                               "reported only as cohort distributions with coverage"],
            },
        ],
        "dpia_recommended": True,
        "dpia_reason": "Systematic evaluation of behaviour (Art. 35(3)(a) / EDPB criteria: evaluation/scoring, "
                       "data matched from several sources).",
        "taxonomy_site": taxonomy.site,
    }
