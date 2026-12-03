"""Adding a site: template, prompt with the sitemap's pages, checking the filled-in file, versions."""
from __future__ import annotations

import gzip
from pathlib import Path

import pytest
import yaml
from fastapi.testclient import TestClient

from uxa import site_setup as setup
from uxa.api import create_app
from test_sites import env  # noqa: F401  (fixture: Miltenyi plus a shop in a temporary data folder)

ROOT = Path(__file__).resolve().parent.parent
SITEMAP_INDEX = b"""<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<sitemap><loc>https://www.littlereaders.example/sitemap-books.xml.gz</loc></sitemap>
<sitemap><loc>https://www.littlereaders.example/sitemap-pages.xml</loc></sitemap></sitemapindex>"""
BOOKS = b"""<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://www.littlereaders.example/books/the-gruffalo</loc></url>
<url><loc>https://www.littlereaders.example/books/age-3-5</loc></url>
<url><loc>https://www.littlereaders.example/de/books/der-grueffelo</loc></url></urlset>"""
PAGES = b"""<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://www.littlereaders.example/</loc></url>
<url><loc>https://www.littlereaders.example/schools/class-sets</loc></url>
<url><loc>https://www.littlereaders.example/press/kit</loc></url>
<url><loc>https://elsewhere.example/books/x</loc></url></urlset>"""
FILES = {"https://www.littlereaders.example/sitemap.xml": SITEMAP_INDEX,
         "https://www.littlereaders.example/sitemap-books.xml.gz": gzip.compress(BOOKS),
         "https://www.littlereaders.example/sitemap-pages.xml": PAGES}


def fake_get(url, timeout=20):
    data = FILES[url]
    return gzip.decompress(data) if data[:2] == b"\x1f\x8b" else data


def test_sitemap_index_gzip_and_other_domains():
    got = setup.fetch_sitemap("https://www.littlereaders.example/sitemap.xml", get=fake_get)
    assert got["sitemaps"] == 3 and len(got["urls"]) == 7
    paths = setup.to_paths(got["urls"], "littlereaders.example")
    assert paths == ["/books/the-gruffalo", "/books/age-3-5", "/de/books/der-grueffelo", "/", "/schools/class-sets", "/press/kit"]
    with pytest.raises(setup.SetupError):
        setup.fetch_sitemap("ftp://x")
    assert setup.parse_page_list("/a\n# comment\nhttps://x.example/b\n") == ["/a", "https://x.example/b"]


def test_prompt_has_the_pages_and_the_template():
    paths = [f"/books/b{i}" for i in range(2000)] + ["/schools/class-sets"]
    p = setup.build_prompt("Little Readers", "littlereaders.example", paths)
    assert "/schools/class-sets" in p                  # small sections aren't crowded out by big ones
    assert "2,001 pages" in p and "site:" in p and "```yaml" in p
    assert len(p) < 60_000


def test_template_and_shipped_site_pass_the_check():
    assert setup.check(setup.TEMPLATE, [])["ok"]
    r = setup.check(setup.combine(ROOT / "config/sites/miltenyi"), [])
    assert r["ok"] and r["stats"]["personas"] == 10 and not r["warnings"]


def test_check_explains_mistakes_in_plain_words():
    data = yaml.safe_load(setup.TEMPLATE)
    data["pages"][0]["pattern"] = "^/books/(["
    data["pages"][1]["stage"] = "buying"
    data["pages"][2]["roles"] = {"grandma": 1}
    data["tasks"][1]["success_goals"] = ["Order sent"]
    data["personas"][0]["tasks"] = ["nope"]
    r = setup.check("Here you go:\n```yaml\n" + yaml.safe_dump(data) + "```\nHope it helps", [])
    assert not r["ok"]
    text = " ".join(r["errors"])
    assert "isn't a valid regular expression" in text and "“buying” isn't one of" in text
    assert "grandma is not defined under roles" in text and "“Order sent” is neither" in text and "nope is not defined" in text
    bad = setup.check("site: {name: x\nroles: [", [])
    assert not bad["ok"] and "line" in bad["errors"][0]
    art9 = yaml.safe_load(setup.TEMPLATE)
    art9["pages"][0]["topic"] = "religion"
    assert "GDPR" in " ".join(setup.check(yaml.safe_dump(art9), [])["errors"])


def test_coverage_per_topic():
    r = setup.check(setup.TEMPLATE, ["/books/the-gruffalo", "/de/books/der-grueffelo", "/press/kit", "/"])
    rows = {t["topic"]: t["pages"] for t in r["topics"]}
    assert rows["book detail page"] == 2 and rows["home"] == 1       # /de/ is stripped by locale_prefix
    assert r["unmatched"] == {"count": 1, "examples": ["/press/kit"]} and r["stats"]["covered"] == 0.75


def test_add_a_site_end_to_end(env, monkeypatch):  # noqa: F811
    monkeypatch.setattr(setup, "_get", fake_get)
    app = create_app(sites=env[1])
    c = TestClient(app)
    r = c.post("/api/sites", json={"name": "Little Readers", "domain": "https://www.littlereaders.example/",
                                   "sitemap": "https://www.littlereaders.example/sitemap.xml"})
    assert r.status_code == 200, r.text
    s = r.json()
    sid = s["id"]
    assert sid == "littlereaders-example" and s["status"] == "draft" and s["pages"]["count"] == 6
    assert [x["id"] for x in c.get("/api/sites").json()["sites"]][-1] == sid     # admins see drafts
    assert c.get(f"/api/analysis?site={sid}").status_code == 404                  # not usable yet

    prompt = c.get(f"/api/sites/{sid}/prompt").json()
    assert prompt["pages"] == 6 and "/schools/class-sets" in prompt["prompt"]
    assert c.get("/api/sites/template").text == setup.TEMPLATE

    bad = c.post(f"/api/sites/{sid}/setup", json={"content": "site: {}"})
    assert bad.status_code == 400 and bad.json()["detail"]["check"]["errors"]
    assert c.post(f"/api/sites/{sid}/check", json={"content": setup.TEMPLATE}).json()["ok"]

    ok = c.post(f"/api/sites/{sid}/setup", json={"content": setup.TEMPLATE, "note": "First version"})
    assert ok.status_code == 200, ok.text
    assert ok.json()["site"]["status"] == "active" and ok.json()["version"]["n"] == 1
    a = c.get(f"/api/analysis?site={sid}").json()
    assert a["site"]["name"] == "Little Readers" and a["metrics"]["visitors"] == 0
    assert {t["id"] for t in c.get(f"/api/settings/tasks?site={sid}").json()["tasks"]} >= {"buy_online", "order_class_set"}

    # edit and upload again: a new version, and the old one can come back
    data = yaml.safe_load(c.get(f"/api/sites/{sid}/setup.yaml").text)
    data["tasks"] = [t for t in data["tasks"] if t["id"] != "find_job"]
    data["roles"]["job_seeker"]["tasks"] = []
    assert c.post(f"/api/sites/{sid}/setup", json={"content": yaml.safe_dump(data)}).status_code == 200
    assert "find_job" not in {t["id"] for t in c.get(f"/api/settings/tasks?site={sid}").json()["tasks"]}
    assert [v["n"] for v in c.get(f"/api/sites/{sid}").json()["versions"]] == [2, 1]
    assert c.post(f"/api/sites/{sid}/versions/1/restore").status_code == 200
    assert "find_job" in {t["id"] for t in c.get(f"/api/settings/tasks?site={sid}").json()["tasks"]}

    f = c.get(f"/api/sites/{sid}/followup").json()
    assert f["sitemap_unmatched"] == ["/press/kit"] and "/press/kit" in f["prompt"]

    assert c.delete("/api/sites/miltenyi").status_code == 400
    assert c.delete(f"/api/sites/{sid}").status_code == 200
    assert sid not in [x["id"] for x in c.get("/api/sites").json()["sites"]]


def test_shipped_site_can_be_changed_and_keeps_its_demo_data(env):  # noqa: F811
    tmp, sites = env
    c = TestClient(create_app(sites=sites))
    text = c.get("/api/sites/miltenyi/setup.yaml").text
    before = c.get("/api/analysis").json()["metrics"]["visitors"]
    data = yaml.safe_load(text)
    data["site"]["words"]["gruffalo"] = "Gruffalo"
    r = c.post("/api/sites/miltenyi/setup", json={"content": yaml.safe_dump(data, sort_keys=False)})
    assert r.status_code == 200, r.text
    assert (tmp / "sites" / "miltenyi" / "demo.yaml").exists() and r.json()["site"]["overridden"]
    assert c.get("/api/analysis").json()["metrics"]["visitors"] == before
    assert sites.engine("miltenyi").taxonomy.words["gruffalo"] == "Gruffalo"
