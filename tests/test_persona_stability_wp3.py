"""Work Package 3: hysteresis continuity matching, date-gated idempotent EMA, and anchor clamping."""
from __future__ import annotations

import copy
from datetime import date, timedelta

from uxa.analysis import hypotheses as hyp
from uxa.analysis.continuity import (
    ANCHOR_MIN_SIMILARITY,
    active_registry_identities,
    faded,
    similarity,
    update_registry,
)


def _fp(topics: dict[str, float], roles: dict[str, float]) -> dict:
    return {"topics": topics, "roles": roles}


def test_same_day_recalculations_are_idempotent_and_never_compound_drift():
    g0 = {
        "id": "p0",
        "fp": _fp({"reagents": 0.8, "protocols": 0.2}, {"research_scientist": 1.0}),
        "anchor_fp": _fp({"reagents": 0.8, "protocols": 0.2}, {"research_scientist": 1.0}),
        "hypothesis_id": "bench_scientist",
        "alias": "Charlie",
        "title": "bench scientist",
        "identity_source": "assumption",
        "visitors": 100,
        "share": 0.5,
    }
    reg, _ = update_registry(None, [g0], date(2026, 11, 1))

    # Next week, content mix shifts moderately; run once vs 25 times on the same calendar day.
    g_shifted = {
        **g0,
        "fp": _fp({"reagents": 0.45, "protocols": 0.35, "cytokines": 0.20}, {"research_scientist": 1.0}),
        "visitors": 110,
    }
    reg_once, _ = update_registry(copy.deepcopy(reg), [g_shifted], date(2026, 11, 8))
    fp_after_one = copy.deepcopy(reg_once["entries"][0]["fp"])

    reg_many = copy.deepcopy(reg)
    for _ in range(25):
        reg_many, _ = update_registry(reg_many, [g_shifted], date(2026, 11, 8))

    assert reg_many["entries"][0]["fp"] == fp_after_one
    assert len(reg_many["entries"][0]["history"]) == 2


def test_anchor_clamping_bounds_cumulative_multi_month_drift():
    anchor = _fp({"reagents": 0.7, "protocols": 0.3}, {"research_scientist": 1.0})
    g0 = {
        "id": "p0",
        "fp": anchor,
        "anchor_fp": anchor,
        "hypothesis_id": "bench_scientist",
        "alias": "Charlie",
        "title": "bench scientist",
        "identity_source": "assumption",
        "visitors": 90,
        "share": 0.45,
    }
    reg, _ = update_registry(None, [g0], date(2026, 9, 1))

    # Simulate 45 consecutive daily runs pulling topics toward an orthogonal topic ("careers"),
    # while keeping hypothesis_id="bench_scientist" within MATCH_RETAIN via role continuity.
    drifting = {
        **g0,
        "fp": _fp({"careers": 0.9, "reagents": 0.1}, {"research_scientist": 1.0}),
    }
    for d in range(1, 46):
        reg, rec = update_registry(reg, [drifting], date(2026, 9, 1) + timedelta(days=d))
        assert rec["p0"]["key"] == "pk1"

    stored_fp = reg["entries"][0]["fp"]
    assert similarity(stored_fp, reg["entries"][0]["anchor_fp"]) >= ANCHOR_MIN_SIMILARITY - 1e-3


def test_hysteresis_retains_established_hypothesis_and_blocks_splinter_key_theft():
    # 1. Hypothesis assignment hysteresis: 0.25 fit (< MIN_FIT=0.30, >= RETAIN_FIT=0.22)
    h_est = {"id": "lab_head", "role": "lab_head", "topics": {"instruments": 1.0}, "tasks": []}
    h_new = {"id": "new_role", "role": "lab_head", "topics": {"instruments": 1.0}, "tasks": []}
    sig = {"n": 30, "topics": {"instruments": 0.2, "other": 0.8}, "roles": {"lab_head": 0.25}, "tasks": {}}
    f_val = hyp.fit(h_est, sig)["score"]
    assert hyp.RETAIN_FIT <= f_val < hyp.MIN_FIT
    # Unestablished hypothesis is rejected below MIN_FIT
    assert hyp.assign([h_new], {"p0": sig}) == {}
    # Established hypothesis in active_ids is retained via hysteresis
    matched = hyp.assign([h_est], {"p0": sig}, active_ids={"lab_head"})
    assert "p0" in matched and matched["p0"][0]["id"] == "lab_head"

    # 2. Registry hysteresis: established hypothesis keeps pk1 even when similarity dips to ~0.46 (< 0.55)
    #    and an unexplained splinter sits on its old topic mix.
    charlie_d1 = {
        "id": "p0",
        "fp": _fp({"a": 0.8, "b": 0.2}, {"r": 1.0}),
        "hypothesis_id": "bench_scientist",
        "alias": "Charlie",
        "title": "bench scientist",
        "identity_source": "assumption",
        "visitors": 80,
        "share": 0.8,
    }
    reg, _ = update_registry(None, [charlie_d1], date(2026, 11, 1))
    assert active_registry_identities(reg) == ({"bench_scientist"}, set())

    charlie_d2 = {
        **charlie_d1,
        "id": "p0",
        "fp": _fp({"c": 0.9, "a": 0.1}, {"r": 1.0}),   # similarity ~0.46: below MATCH_MIN(0.55), above MATCH_RETAIN(0.35)
        "visitors": 65,
    }
    splinter = {
        "id": "p1",
        "fp": _fp({"a": 0.8, "b": 0.2}, {"r": 1.0}),
        "hypothesis_id": None,
        "alias": "Morgan",
        "title": "unexplained group, mostly bench scientist",
        "identity_source": "unexplained",
        "visitors": 15,
        "share": 0.15,
    }
    reg, rec = update_registry(reg, [charlie_d2, splinter], date(2026, 11, 8))
    # Charlie keeps pk1 and its continuity history; splinter cannot steal pk1!
    assert rec["p0"]["key"] == "pk1" and rec["p0"]["alias"] == "Charlie"
    assert rec["p1"]["key"] == "pk2" and rec["p1"]["alias"] == "Morgan"


def test_faded_personas_preserve_rich_k_anonymous_summary_and_enforce_k_anon():
    g = {
        "id": "p0",
        "fp": _fp({"qa": 1.0}, {"qa_regulatory": 1.0}),
        "hypothesis_id": "quality_regulatory",
        "alias": "Jordan",
        "title": "quality and regulatory specialist",
        "identity_source": "assumption",
        "role": "Quality and regulatory",
        "icon": "shield-check",
        "group": {"id": "clinical", "label": "Clinical and manufacturing", "color": 2, "icon": "factory"},
        "summary": "Jordan collects certificates and SDS for audits.",
        "top_jobs": ["When an audit is coming up, I want to download lot certificates..."],
        "top_pains": ["Validation errors interrupted submissions on Technical documents."],
        "metrics": {"conversion_rate": 0.12, "task_success_rate": 0.64, "friction_per_session": 0.8, "pages_per_session": 3.5},
        "visitors": 8,
        "share": 0.04,
    }
    reg, _ = update_registry(None, [g], date(2026, 11, 1))
    reg, _ = update_registry(reg, [{**g, "visitors": 7, "share": 0.035}], date(2026, 11, 8))

    # Disappears on Nov 15
    f_k5 = faded(reg, date(2026, 11, 15), current_keys=set(), k_anon=5)
    assert len(f_k5) == 1
    item = f_k5[0]
    assert item["key"] == "pk1" and item["alias"] == "Jordan"
    assert item["role"] == "Quality and regulatory" and item["group"]["id"] == "clinical"
    assert item["last_visitors"] == 7 and item["last_share"] == 0.035
    assert item["top_jobs"] and item["top_pains"] and item["metrics"]["task_success_rate"] == 0.64

    # If k_anon is raised to 10 later, historical visitor counts < 10 are masked to None
    f_k10 = faded(reg, date(2026, 11, 15), current_keys=set(), k_anon=10)
    assert f_k10[0]["last_visitors"] is None
    assert all(h["visitors"] is None for h in f_k10[0]["history"])
