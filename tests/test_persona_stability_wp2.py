"""Work Package 2: anchored prototype assignment, coherent residual discovery, and workflow-level merging."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest

from uxa.analysis.hypotheses import load_hypotheses
from uxa.analysis.personas import build_personas
from uxa.analysis.profiles import build_profiles
from uxa.model import Event, Session
from uxa.privacy.policy import SuppressionLog
from uxa.taxonomy import Taxonomy

SITE = "miltenyi"
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


@pytest.fixture(scope="module")
def tax() -> Taxonomy:
    return Taxonomy.load(f"config/sites/{SITE}/taxonomy.yaml")


@pytest.fixture(scope="module")
def hyps() -> list[dict]:
    return load_hypotheses(Path(f"config/sites/{SITE}"))


def _make_sessions(prefix: str, count: int, paths: list[str], referrer_domain: str | None = None) -> list[Session]:
    t0 = NOW - timedelta(days=5)
    out = []
    for i in range(count):
        evs = [Event(t0 + timedelta(seconds=25 * j), "pageview", p) for j, p in enumerate(paths)]
        out.append(Session(
            session_id=f"{prefix}-s-{i}",
            visitor_id=f"{prefix}-v-{i}",
            source="ga4",
            started_at=t0,
            events=evs,
            channel="organic" if referrer_domain else "direct",
            referrer_domain=referrer_domain,
            campaign=None,
            device="desktop",
            country="DE",
            language="en",
        ))
    return out


def test_niche_b2b_persona_survives_below_2pct_floor(tax: Taxonomy, hyps: list[dict]):
    """A 12-visitor QA/Regulatory cohort on a >2,000-visitor site (0.58%, far below the 40-visitor / 2%
    unsupervised floor) survives because it matches a canonical hypothesis anchor and clears k_anon=5."""
    sessions = (
        _make_sessions("bench", 1250, [
            "/DE-en/products/cd4-microbeads-human.html",
            "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
            "/DE-en/support/technical-support/scientific-faqs/does-cell-separation-using-MACS-Columns-influence-the-viability-of-the-cells.html",
        ], "pubmed.ncbi.nlm.nih.gov")
        + _make_sessions("cgt", 800, [
            "/DE-en/products/cell-manufacturing-platform/clinimacs-prodigy-platform.html",
            "/DE-en/products/macs-gmp-t-cell-transact.html",
            "/DE-en/applications/by-research-area/cell-and-gene-therapy.html",
        ], "isct-global.org")
        + _make_sessions("qa", 12, [
            "/DE-en/resources/technical-documents.html",
            "/DE-en/quality-management.html",
            "/DE-en/regulatory-notes.html",
        ])
    )
    profiles = build_profiles(sessions, tax)
    built = build_personas(profiles, tax, k_anon=5, log=SuppressionLog(), hypotheses=hyps)
    by_title = {p["title"]: p for p in built["personas"]}
    assert "quality and regulatory specialist" in by_title
    assert by_title["quality and regulatory specialist"]["visitors"] == 12
    assert any(h["id"] == "distributor" for h in built["unsupported"])


def test_campaign_spike_in_one_cohort_does_not_perturb_other_personas(tax: Taxonomy, hyps: list[dict]):
    """Doubling bench-scientist traffic via a campaign must not alter membership of unrelated personas."""
    base_sessions = (
        _make_sessions("bench", 120, [
            "/DE-en/products/cd4-microbeads-human.html",
            "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
        ], "pubmed.ncbi.nlm.nih.gov")
        + _make_sessions("proc", 35, [
            "/DE-en/support/ordering/eprocurement-solutions.html",
            "/DE-en/support/ordering/purchase-order-upload.html",
        ], "supplier.ariba.com")
        + _make_sessions("core", 40, [
            "/DE-en/products/macs-flow-cytometry/cell-sorter/macsquant-tyto-cell-sorter.html",
            "/DE-en/resources/tools/spectra-viewer.html",
        ], "fpbase.org")
        + _make_sessions("jobs", 25, [
            "/DE-en/about-us/careers.html",
            "/DE-en/about-us/careers/open-positions.html",
        ], "stepstone.de")
    )
    spike_sessions = base_sessions + _make_sessions("bench_campaign", 500, [
        "/DE-en/products/nk-cell-isolation-kit-human.html",
        "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
    ], "pubmed.ncbi.nlm.nih.gov")

    b1 = build_personas(build_profiles(base_sessions, tax), tax, 5, SuppressionLog(), hyps)
    b2 = build_personas(build_profiles(spike_sessions, tax), tax, 5, SuppressionLog(), hyps)

    members_1 = {p["title"]: set(p["_members"]) for p in b1["personas"]}
    members_2 = {p["title"]: set(p["_members"]) for p in b2["personas"]}
    for title in ("procurement specialist", "core facility specialist", "job seeker"):
        assert members_1[title] == members_2[title]


def test_overlapping_same_role_workflow_hypotheses_merge_cleanly(tax: Taxonomy, hyps: list[dict]):
    """Two hypotheses describing the same role and overlapping reagent/protocol workflow merge into one
    canonical persona instead of splitting visitors into redundant variations."""
    dup_hyp = {
        "id": "postdoc_reagents",
        "alias": "Riley",
        "title": "academic postdoc",
        "role": "research_scientist",
        "summary": "Postdoc ordering cell separation reagents and protocols.",
        "tasks": ["find_reagent", "follow_protocol"],
        "topics": {
            "cell separation reagent product page": 2.5,
            "protocols and MACS Handbook": 2.5,
            "cell culture and cytokine product page": 1.5,
        },
        "source": "assumption",
    }
    sessions = (
        _make_sessions("bench_a", 60, [
            "/DE-en/products/cd4-microbeads-human.html",
            "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
            "/DE-en/support/technical-support/scientific-faqs/does-cell-separation-using-MACS-Columns-influence-the-viability-of-the-cells.html",
        ], "pubmed.ncbi.nlm.nih.gov")
        + _make_sessions("bench_b", 30, [
            "/DE-en/products/stemmacs-msc-expansion-medium-human.html",
            "/DE-en/products/cd4-microbeads-human.html",
            "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
        ], "protocols.io")
        + _make_sessions("jobs", 25, [
            "/DE-en/about-us/careers.html",
            "/DE-en/about-us/careers/open-positions.html",
        ], "stepstone.de")
    )
    built = build_personas(build_profiles(sessions, tax), tax, 5, SuppressionLog(), [*hyps, dup_hyp])
    titles = [p["title"] for p in built["personas"]]
    assert "bench scientist" in titles
    assert "academic postdoc" not in titles
    overlapped = next(u for u in built["unsupported"] if u["id"] == "postdoc_reagents")
    assert overlapped["overlaps_with"] == "Charlie, bench scientist"


def test_coherent_emerging_cohort_surfaces_while_unsupervised_fallback_works(tax: Taxonomy, hyps: list[dict]):
    """A coherent novel workflow cohort surfaces as unexplained, and hypotheses=[] falls back cleanly."""
    sessions = (
        _make_sessions("bench", 80, [
            "/DE-en/products/cd4-microbeads-human.html",
            "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
        ], "pubmed.ncbi.nlm.nih.gov")
        + _make_sessions("jobs", 35, [
            "/DE-en/about-us/careers.html",
            "/DE-en/about-us/careers/open-positions.html",
        ], "stepstone.de")
        + _make_sessions("organoid_novel", 45, [
            "/DE-en/applications/pluripotent-stem-cells.html",
            "/DE-en/products/macs-sample-preparation/tissue-dissociation-kits.html",
            "/DE-en/products/stemmacs-msc-expansion-medium-human.html",
        ])
    )
    profiles = build_profiles(sessions, tax)
    built = build_personas(profiles, tax, 5, SuppressionLog(), hyps)
    unexplained = [p for p in built["personas"] if p["identity_source"] == "unexplained"]
    assert len(unexplained) == 1
    assert unexplained[0]["visitors"] == 45

    # Pure unsupervised fallback when a site has no hypotheses yet
    no_hyp = build_personas(profiles, tax, 5, SuppressionLog(), hypotheses=[])
    assert len(no_hyp["personas"]) == 3
    assert all(p["identity_source"] == "unexplained" for p in no_hyp["personas"])
