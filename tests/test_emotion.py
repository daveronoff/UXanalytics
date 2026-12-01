from uxa.analysis.aggregate import EMOTION, emotion_score


def label(rate):
    return next(lbl for limit, lbl in EMOTION if rate < limit)


def test_emotion_score_range_and_order():
    rates = [i / 1000 for i in range(0, 400)]
    scores = [emotion_score(r) for r in rates]
    assert all(-2 <= s <= 2 for s in scores)
    assert scores == sorted(scores, reverse=True)      # more friction never feels better
    assert emotion_score(0) == 2 and emotion_score(1) == -2


def test_emotion_score_agrees_with_feeling_label():
    for i in range(0, 400):
        r = i / 1000
        s = emotion_score(r)
        expected = "positive" if s > 0.5 else "neutral" if s > -0.5 else "frustrated"
        assert label(r) == expected, (r, s)
