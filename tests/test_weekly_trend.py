"""The persona table's "Weekly Trend": number, sign and sparkline come from the same complete weeks,
and no period comparison is made when the stored data doesn't reach back to the previous period."""
from datetime import date, datetime, timezone

import pytest

from uxa.analysis.trends import week_trend
from uxa.engine import Engine, Settings

W = [date(2026, 11, 2), date(2026, 11, 9), date(2026, 11, 16), date(2026, 11, 23),
     date(2026, 11, 30), date(2026, 12, 7), date(2026, 12, 14)]
THIS_WEEK = date(2026, 12, 14)


def test_falling_line_gives_a_negative_number():
    t = week_trend(W, [120, 118, 119, 90, 80, 80, 12], THIS_WEEK)
    assert t["points"] == [120, 118, 119, 90, 80, 80]        # the week in progress (12) is left out
    assert t["change"] == pytest.approx(-0.333, abs=1e-3)
    assert (t["from"], t["to"]) == ("2026-11-02", "2026-12-07")


def test_sign_always_matches_the_sparkline_ends():
    for series in ([10, 20, 30, 40, 50, 60, 5], [60, 50, 40, 30, 20, 10, 5], [30, None, 25, 20, None, 35, 1]):
        t = week_trend(W, series, THIS_WEEK)
        pts = [v for v in t["points"] if v is not None]
        assert (t["change"] > 0) == (pts[-1] > pts[0])


def test_too_few_weeks_gives_no_number():
    assert week_trend(W[-2:], [None, 40], THIS_WEEK)["change"] is None
    assert week_trend(W, [None] * 6 + [9], THIS_WEEK)["change"] is None


def test_no_period_comparison_when_data_starts_inside_the_previous_period():
    # 45 days of data: the previous 30-day period is only half covered, so +several-hundred-% would be noise.
    now = datetime(2026, 12, 18, 12, 0, tzinfo=timezone.utc)
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret="test-secret-0123456789", retention_days=45),
                 clock=lambda: now)
    eng.load_demo(["ga4"], visitors=1200)
    r = eng.analyze()
    assert r["trends"]["periods"]["previous_complete"] is False
    assert all(v is None for v in r["trends"]["periods"]["change"].values())
    for p in r["personas"]:
        assert p["trend"]["change"] is None
        wt = p["trend"]["week_trend"]
        pts = [v for v in wt["points"] if v is not None]
        if wt["change"] is not None:
            assert (wt["change"] > 0) == (pts[-1] > pts[0]) or wt["change"] == 0


def test_weeks_after_the_data_stops_are_not_counted_as_zero():
    # Data loaded on Dec 3 (an upload, a stalled sync), app opened on Dec 18: weeks of Dec 7 and
    # Dec 14 have no data at all. They must not turn every persona into -100%.
    clock = {"now": datetime(2026, 12, 3, 12, 0, tzinfo=timezone.utc)}
    eng = Engine(Settings(site="miltenyi", db_path=":memory:", secret="test-secret-0123456789"),
                 clock=lambda: clock["now"])
    eng.load_demo(["ga4"], visitors=1500)
    clock["now"] = datetime(2026, 12, 18, 12, 0, tzinfo=timezone.utc)
    r = eng.analyze()
    weeks = [w["week"] for w in r["trends"]["weeks"]]
    assert weeks[-1] <= "2026-11-30" and r["trends"]["weeks"][-1]["partial"]
    assert r["trends"]["periods"]["previous_complete"] is False     # the current 30 days miss 15 days
    changes = [p["trend"]["week_trend"]["change"] for p in r["personas"]]
    assert any(c is not None for c in changes)
    assert all(c is None or c > -1 for c in changes)
    for p in r["personas"]:
        assert "2026-11-30" not in p["trend"]["week_trend"]["weeks"]  # in progress when the data stops
