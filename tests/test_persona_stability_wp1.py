"""Work Package 1: fixed taxonomy feature space, declared role precedence, and rolling clustering window."""
from __future__ import annotations

from collections import Counter
from datetime import datetime, timedelta, timezone

import numpy as np
import pytest

from uxa.analysis.personas import _feature_matrix
from uxa.analysis.profiles import Profile, TaskAttempt, build_profiles
from uxa.engine import Engine, Settings
from uxa.model import Consent, Event, RawSession, Session
from uxa.taxonomy import Taxonomy

SITE = "miltenyi"
SECRET = "test-secret-0123456789"
NOW = datetime(2026, 12, 1, 12, 0, tzinfo=timezone.utc)


@pytest.fixture(scope="module")
def tax() -> Taxonomy:
    return Taxonomy.load(f"config/sites/{SITE}/taxonomy.yaml")


def test_declared_role_takes_precedence_over_inferred_heuristics(tax: Taxonomy):
    t0 = NOW - timedelta(days=2)
    # Strong behavioural evidence for research_scientist (reagent product page + protocol + protocol download)
    evs = [
        Event(t0, "pageview", "/DE-en/products/cd4-microbeads-human.html"),
        Event(t0 + timedelta(seconds=30), "pageview",
              "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html"),
        Event(t0 + timedelta(seconds=60), "download", "/DE-en/products/cd4-microbeads-human.html",
              {"action": "Protocols", "file": "protocol.pdf"}),
    ]
    s_declared = Session(
        session_id="s1", visitor_id="v_declared", source="ga4", started_at=t0, events=evs,
        channel="organic", referrer_domain="pubmed.ncbi.nlm.nih.gov", campaign=None,
        device="desktop", country="DE", language="en", declared={"role": "QA manager"},
    )
    s_inferred = Session(
        session_id="s2", visitor_id="v_inferred", source="ga4", started_at=t0, events=evs,
        channel="organic", referrer_domain="pubmed.ncbi.nlm.nih.gov", campaign=None,
        device="desktop", country="DE", language="en", declared={},
    )
    profiles = build_profiles([s_declared, s_inferred], tax)

    p_dec = profiles["v_declared"]
    assert p_dec.role == "qa_regulatory"
    assert p_dec.role_source == "declared"
    assert p_dec.role_confidence == 1.0
    # Behavioural distribution is still preserved on role_scores for nuance
    assert p_dec.role_scores.get("research_scientist", 0) > 0.5

    p_inf = profiles["v_inferred"]
    assert p_inf.role == "research_scientist"
    assert p_inf.role_source == "inferred"


def test_feature_vector_is_invariant_to_funnel_outcomes_and_batch(tax: Taxonomy):
    t0 = NOW - timedelta(days=5)
    pv = [Event(t0, "pageview", "/products/cd4-microbeads-human.html"),
          Event(t0 + timedelta(seconds=20), "pageview", "/shop/cart")]
    s_mobile = Session("s1", "v1", "ga4", t0, pv, "organic", None, None, "mobile", "DE", "en")
    s_desktop = Session("s2", "v2", "ga4", t0, pv * 5, "direct", None, None, "desktop", "DE", "en")

    p_early = Profile(
        visitor_id="v1",
        sessions=[s_mobile],
        role_scores={"research_scientist": 0.8, "procurement": 0.2},
        role="research_scientist",
        role_confidence=0.8,
        role_source="inferred",
        topics=Counter({"cell separation reagent product page": 2, "protocols and MACS Handbook": 1}),
        stages=["awareness"],
        tasks=[TaskAttempt("order_online", "v1", "s1", success=False, steps=2, seconds=25.0,
                           friction=0, exit_url="/shop/cart", topics_before=set(), channel="organic")],
        friction=Counter(),
        converted=False,
        intent=12.0,
    )
    p_converted = Profile(
        visitor_id="v2",
        sessions=[s_desktop] * 8,
        role_scores={"research_scientist": 0.8, "procurement": 0.2},
        role="research_scientist",
        role_confidence=0.8,
        role_source="inferred",
        topics=Counter({"cell separation reagent product page": 20, "protocols and MACS Handbook": 10}),
        stages=["awareness", "consideration", "decision", "onboarding", "adoption"],
        tasks=[TaskAttempt("order_online", "v2", "s2", success=True, steps=6, seconds=180.0,
                           friction=4, exit_url=None, topics_before=set(), channel="direct")],
        friction=Counter({"rage_click": 6, "form_retry": 3}),
        converted=True,
        intent=96.0,
    )
    p_other = Profile(
        visitor_id="v3",
        sessions=[s_desktop],
        role_scores={"job_seeker": 1.0},
        role="job_seeker",
        role_confidence=1.0,
        role_source="declared",
        topics=Counter({"careers": 5}),
        stages=["decision"],
        tasks=[TaskAttempt("find_job", "v3", "s2", success=True, steps=3, seconds=60.0,
                           friction=0, exit_url=None, topics_before=set(), channel="social")],
    )

    x_early = _feature_matrix([p_early], tax)
    x_converted = _feature_matrix([p_converted], tax)
    assert x_early.shape == (1, len(tax.role_ids) + len(tax.topics) + len(tax.task_ids))
    # Advancing through stages, converting, switching mobile->desktop, or hitting friction does not move the vector
    assert np.allclose(x_early, x_converted)

    # Batch invariance: embedding alongside unrelated visitors does not rescale or shift coordinates
    x_batch = _feature_matrix([p_early, p_other, p_converted], tax)
    assert np.array_equal(x_early[0], x_batch[0])
    assert np.array_equal(x_converted[0], x_batch[2])


def test_rolling_clustering_window_excludes_stale_ghosts_from_centroids():
    assert Settings(secret=SECRET, rotation="monthly").active_clustering_days == 31
    assert Settings(secret=SECRET, rotation="quarterly").active_clustering_days == 90
    assert Settings(secret=SECRET, rotation="yearly").active_clustering_days == 365
    assert Settings(secret=SECRET, rotation="quarterly", clustering_days=45).active_clustering_days == 45

    eng = Engine(Settings(site=SITE, db_path=":memory:", secret=SECRET, rotation="quarterly"), clock=lambda: NOW)
    raws: list[RawSession] = []

    def add_cohort(prefix: str, n: int, days_ago: int, urls: list[str], ref: str = "https://www.google.com/"):
        t = NOW - timedelta(days=days_ago)
        for i in range(n):
            evs = [Event(t + timedelta(seconds=30 * j), "pageview", u) for j, u in enumerate(urls)]
            raws.append(RawSession(
                source="ga4", raw_session_id=f"{prefix}-s-{i}", raw_visitor_id=f"{prefix}-v-{i}",
                started_at=t, events=evs, referrer=ref, device="desktop", country="DE", language="en",
                consent=Consent(analytics=True),
            ))

    # Active 90-day window: 3 distinct active cohorts (bench scientists, job seekers, core facility)
    add_cohort("bench", 25, 10, [
        "/DE-en/products/cd4-microbeads-human.html",
        "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
        "/DE-en/support/technical-support/scientific-faqs/does-cell-separation-using-MACS-Columns-influence-the-viability-of-the-cells.html",
    ], ref="https://pubmed.ncbi.nlm.nih.gov/")
    add_cohort("jobs", 20, 12, [
        "/DE-en/about-us/careers.html",
        "/DE-en/about-us/careers/open-positions.html",
    ], ref="https://www.stepstone.de/")
    add_cohort("core", 20, 15, [
        "/DE-en/products/macs-flow-cytometry/cell-sorter/macsquant-tyto-cell-sorter.html",
        "/DE-en/resources/tools/spectra-viewer.html",
        "/DE-en/products/macs-antibodies/vio-dye-fluorophores.html",
    ], ref="https://www.fpbase.org/")

    # Stale rotated-ID ghosts from 210 days ago (inside 395d retention, outside 90d active clustering window)
    add_cohort("stale_proc", 60, 210, [
        "/DE-en/support/ordering/eprocurement-solutions.html",
        "/DE-en/support/ordering/purchase-order-upload.html",
    ], ref="https://supplier.ariba.com/")
    add_cohort("old_bench", 15, 200, [
        "/DE-en/products/cd4-microbeads-human.html",
        "/DE-en/applications/all-protocols/th1-th2-and-th17-polarization-of-naive-cd4-mouse-t-cells.html",
    ], ref="https://pubmed.ncbi.nlm.nih.gov/")

    eng.ingest(raws)
    res_current = eng.analyze()
    active_titles = {p["title"] for p in res_current["personas"]}
    # Current personas reflect the 3 active cohorts; the 210-day-old procurement ghost wave did not hijack centroids
    assert "procurement specialist" not in active_titles
    assert {"bench scientist", "job seeker", "core facility specialist"} <= active_titles

    # Historical period query (215 to 195 days ago) still populates via nearest-centroid projection
    old_start = (NOW - timedelta(days=215)).date()
    old_end = (NOW - timedelta(days=195)).date()
    res_old = eng.analyze(old_start, old_end)
    assert res_old["metrics"]["visitors"] == 75
    assert sum(p["visitors"] for p in res_old["personas"]) >= 15
