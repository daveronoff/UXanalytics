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
                    "solutions.html").topic == "form confirmation"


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
