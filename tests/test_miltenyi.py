import pytest

from uxa.connectors.demo import DemoConnector, demo_resolver, load_demo
from uxa.engine import Engine, Settings
from uxa.taxonomy import Taxonomy

SITE = "miltenyi"


@pytest.fixture(scope="module")
def result():
    eng = Engine(Settings(site=SITE, db_path=":memory:", secret="test-secret-0123456789"),
                 resolver=demo_resolver(SITE))
    eng.sync(DemoConnector(SITE, visitors=2000, seed=5))
    return eng.analyze()


def test_locale_prefix_is_stripped():
    tax = Taxonomy.load(f"config/sites/{SITE}/taxonomy.yaml")
    assert tax.normalize("/DE-en/products/cd4-microbeads-human.html?x=1") == "/products/cd4-microbeads-human.html"
    assert tax.normalize("/US-en/") == "/"
    assert tax.page("/DE-en/products/cd4-microbeads-human.html").topic == "cell separation reagent product page"
    assert tax.page("/GB-en/products/tigit-antibody-anti-human-4e1-2.html").topic == "antibody product page"
    assert tax.page("/DE-en/products/clinimacs-prodigy.html").topic == "GMP and clinical product page"
    assert tax.page("/DE-en/applications/by-research-area/cell-and-gene-therapy/request-more-information-on-"
                    "cell-manufacturing-solutions/thank-you-request-more-information-on-cell-manufacturing-"
                    "solutions.html").topic == "form sent (thank-you page)"


def test_every_demo_page_is_mapped():
    """Each page in the demo resolves to a specific topic, not the catch-alls."""
    tax = Taxonomy.load(f"config/sites/{SITE}/taxonomy.yaml")
    cfg = load_demo(SITE)
    unmapped = []
    for a in cfg["archetypes"].values():
        for path in [*a["entry"], *(p for p, _ in a["pages"])]:
            rule = tax.page(cfg["path_prefix"] + path)
            if rule is None or rule.topic in {"product catalog", "other product page"}:
                unmapped.append(path)
    assert not unmapped, unmapped


def test_personas_match_hidden_groups(result):
    names = " ".join(p["name"] for p in result["personas"])
    for title in ("bench scientist", "cell therapy developer", "core facility specialist", "lab head",
                  "clinical team member", "procurement specialist", "quality and regulatory specialist"):
        assert title in names, names


def test_site_specific_needs_and_gaps(result):
    gaps = {g["query"] for g in result["needs"]["content_gaps"]}
    assert {"lot specific data sheet", "price per test"} & gaps
    labels = {t["label"] for t in result["tasks"]}
    assert "Find the right reagent for an experiment" in labels
    assert "Evaluate a GMP cell manufacturing solution" in labels


def test_k_anonymity_holds(result):
    k = result["k_anonymity"]
    for org in result["organizations"]["organizations"]:
        assert org["visitors"] >= k
    for p in result["personas"]:
        assert p["visitors"] >= k


def test_trends_detect_release_regression_and_fix(result):
    t = result["trends"]
    assert len(t["weeks"]) >= 10 and t["weeks"][-1]["partial"] in (True, False)
    cart = next(p for p in t["pains"] if p["where"].startswith("/shop/cart") and p["signal"] == "form_error")
    assert cart["direction"] in ("rising", "new")
    assert cart["linked_event"] and cart["linked_event"]["id"] == "webshop_release"
    titles = " ".join(i["title"] for i in result["insights"]["items"] if i["group"] == "trends")
    assert "Webshop release" in titles


def test_journey_map_columns(result):
    stages = result["journey_map"]["stages"]
    assert [s["stage"] for s in stages][:2] == ["awareness", "consideration"]
    for s in stages:
        assert s["feeling"] in ("positive", "neutral", "frustrated")
        assert s["visitors"] >= result["k_anonymity"]
        assert all(n["visitors"] >= result["k_anonymity"] for n in s["next"])


def test_survey_only_fields_hidden_below_coverage(result):
    assert result["who"]["gender"].get("hidden") is True
    assert result["who"]["age_band"].get("hidden") is True
    assert result["metrics"]["nps"] is None
    assert all(not p["voice"] for p in result["personas"])


def test_roles_are_behaviour_first(result):
    src = {v["label"]: v["share"] for v in result["who"]["role_source"]["values"]}
    assert src.get("inferred", 0) > 0.8


def test_personas_are_grouped_and_never_expose_members(result):
    assert {g["label"] for g in result["groups"]} >= {"Researchers", "Clinical and manufacturing"}
    for p in result["personas"]:
        assert "_members" not in p and p["group"]["color"] in (1, 2, 3, 4)
