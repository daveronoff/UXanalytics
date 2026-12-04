from uxa.analysis.aggregate import FEELING_DEFAULTS, emotion_score, feeling_label

BAND = FEELING_DEFAULTS["band"]


def test_emotion_score_range_and_order():
    ratios = [i / 100 for i in range(0, 500)]
    scores = [emotion_score(r) for r in ratios]
    assert all(-2 <= s <= 2 for s in scores)
    assert scores == sorted(scores, reverse=True)      # more strugglers never feels better
    assert emotion_score(0) == 2 and emotion_score(10) == -2
    assert emotion_score(1) == 0                       # exactly the site average is neutral


def test_thresholds_sit_on_half_points():
    assert emotion_score(BAND) == -0.5
    assert emotion_score(1 / BAND) == 0.5


def test_emotion_score_agrees_with_feeling_label():
    for i in range(1, 500):
        r = i / 100
        s = emotion_score(r)
        expected = "positive" if s >= 0.5 else "neutral" if s > -0.5 else "frustrated"
        assert feeling_label(0.5, r) == expected, (r, s)


def test_floor_keeps_tiny_shares_positive():
    # 1.5% struggling is twice the 0.75% average, but too few people to call frustrating
    assert feeling_label(0.015, 2.0) == "positive"
    assert feeling_label(0.30, 2.0) == "frustrated"


def test_ceiling_prevents_high_struggle_stage_from_looking_positive():
    # Even when the rest of the site struggles even more (ratio < 1/band), >= 25% struggling is not positive
    assert feeling_label(0.30, 0.5, ceiling=FEELING_DEFAULTS["ceiling"]) == "neutral"
