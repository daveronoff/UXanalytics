from datetime import datetime, timedelta, timezone

import pytest

from uxa.enrichment.firmographics import StaticResolver
from uxa.model import Consent, Event, Organization, RawSession
from uxa.privacy.core import Pseudonymizer, scrub_search_query, scrub_text, scrub_url, truncate_ip
from uxa.privacy.pipeline import PrivacyPipeline
from uxa.privacy.policy import filter_declared, is_special_category, k_anonymize, validate_taxonomy_tags

NOW = datetime(2026, 11, 15, 12, tzinfo=timezone.utc)
SECRET = "test-secret-0123456789"


def raw(**kw) -> RawSession:
    base = dict(source="t", raw_session_id="s1", raw_visitor_id="client-123", started_at=NOW - timedelta(days=1),
                events=[Event(NOW - timedelta(days=1), "pageview", "/pricing?email=a@b.com&utm_source=x&foo=1")],
                consent=Consent(analytics=True), ip="10.1.2.3", user_agent="UA")
    base.update(kw)
    return RawSession(**base)


def test_pseudonyms_are_keyed_and_rotate():
    p = Pseudonymizer(SECRET, "quarterly")
    a = p("v", "x", datetime(2026, 1, 5))
    assert a == p("v", "x", datetime(2026, 3, 30))          # same quarter
    assert a != p("v", "x", datetime(2026, 4, 1))           # next quarter
    assert a != Pseudonymizer(SECRET + "!", "quarterly")("v", "x", datetime(2026, 1, 5))
    with pytest.raises(ValueError):
        Pseudonymizer("short")


def test_ip_truncation():
    assert truncate_ip("203.0.113.77") == "203.0.113.0"
    assert truncate_ip("2001:db8:abcd:12:1::5") == "2001:db8:abcd::"
    assert truncate_ip("nonsense") is None


def test_url_and_text_scrubbing():
    u = scrub_url("https://x.com/account/1234567/orders/550e8400-e29b-41d4-a716-446655440000?email=a@b.com&utm_campaign=c&tracking=z")
    assert "a@b.com" not in u and "1234567" not in u and "tracking" not in u
    assert u.startswith("/account/:id/orders/:id") and "utm_campaign=c" in u
    assert scrub_text("mail me at jane.doe@example.org or +49 170 1234567") == "mail me at [email] or [phone]"
    assert scrub_search_query("Order for max@example.com") == "order for [email]"


def test_special_categories_are_blocked():
    assert is_special_category("religious_affiliation")
    assert is_special_category("Health condition")
    assert not is_special_category("trace logs")             # word-boundary, no false positive on "race"
    with pytest.raises(ValueError):
        validate_taxonomy_tags(["pricing", "sexual orientation"])
    out = filter_declared({"role": "CTO", "religion": "x", "gender": "Female", "age_band": "999",
                           "feedback": "call me on +49 170 1234567", "favourite_party": "y"})
    assert out == {"role": "CTO", "gender": "female", "feedback": "call me on [phone]"}


def test_k_anonymity_folds_and_drops_small_cells():
    assert k_anonymize({"a": 10, "b": 2, "c": 1}, k=5, dim="d") == {"a": 10}   # fold bucket 3 < k -> dropped
    assert k_anonymize({"a": 10, "b": 3, "c": 3}, k=5, dim="d") == {"a": 10, "Other / suppressed": 6}


def test_pipeline_consent_gate_and_minimisation():
    org = Organization("Acme", "acme.example")
    pipe = PrivacyPipeline(Pseudonymizer(SECRET), StaticResolver({"10.1.0.0/16": org}))
    assert pipe.process(raw(consent=Consent(analytics=False)), now=NOW) is None

    s = pipe.process(raw(consent=Consent(analytics=True, enrichment=False), declared={"role": "CTO"}), now=NOW)
    assert s.org is None and s.declared == {}                 # no enrichment / research consent
    assert s.visitor_id != "client-123"
    assert "email" not in s.events[0].url and "foo" not in s.events[0].url
    stored = repr(s.to_dict())
    assert "10.1.2.3" not in stored and "UA" not in stored and "client-123" not in stored

    s2 = pipe.process(raw(consent=Consent(True, True, True), declared={"role": "CTO"}), now=NOW)
    assert s2.org == org and s2.declared == {"role": "CTO"}


def test_retention():
    pipe = PrivacyPipeline(Pseudonymizer(SECRET), retention_days=30)
    old = raw(started_at=NOW - timedelta(days=40))
    assert pipe.process(old, now=NOW) is None
    assert pipe.stats.dropped_retention == 1


def test_catalog_numbers_are_not_masked_as_phone_numbers():
    # Miltenyi catalog numbers (130-123-154) look like phone numbers but name a product.
    assert scrub_url("/DE-en/search/130-123-154") == "/DE-en/search/130-123-154"
    assert scrub_search_query("130-097-866") == "130-097-866"
    assert scrub_text("order 130-123-154 or call +49 170 1234567") == "order 130-123-154 or call [phone]"
    # real phone numbers stay masked, also in a path
    assert scrub_url("/search/0221-123-4567") == "/search/[phone]"
    assert scrub_text("call 555-123-4567") == "call [phone]"


def test_catalog_number_pages_get_a_readable_name():
    from pathlib import Path
    from uxa.taxonomy import Taxonomy
    tax = Taxonomy.load(Path(__file__).parent.parent / "config/sites/miltenyi/taxonomy.yaml")
    assert tax.page_name("/search/130-123-154") == "Catalog number search: 130-123-154"
    assert tax.page_name("/search/[phone]") == "Catalog number search (number hidden)"
    assert tax.page_name("/products/cd4-microbeads-human.html") == "CD4 microbeads human"
