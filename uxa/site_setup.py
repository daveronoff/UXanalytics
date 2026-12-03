"""Setting up a site with any AI assistant: one template file, a prompt, and a check of the result.

Adding a site needs a description of it: which kinds of pages it has (topics, each with a stage of the
journey), who visits (roles), what they come to do (tasks), which pages are goals, and first persona
hypotheses. The app writes none of this itself, so it makes no AI calls. Instead it hands out:

  * a commented YAML template (TEMPLATE) covering all of it in one file, and
  * a prompt with the site's own page list from its sitemap, ready to paste into Claude, Gemini or ChatGPT.

The answer is pasted or uploaded back and checked (`check`): mistakes are explained in plain words,
and every topic shows how many of the sitemap's pages it matches. A file that passes is split into the
site's `taxonomy.yaml` and `personas.yaml`; every version is kept, so a site can go back to an earlier
one. Once visits come in, `unmatched_from_visits` lists visited pages no rule covers, and
`followup_prompt` asks the AI to add rules for them.
"""
from __future__ import annotations

import gzip
import io
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urlsplit

import yaml

from .taxonomy import STAGES, Taxonomy

MAX_URLS = 20_000           # pages read from a sitemap
MAX_SITEMAPS = 40           # child sitemaps followed from a sitemap index
MAX_BYTES = 30 * 1024 * 1024
PROMPT_PAGES = 700          # page addresses listed in the prompt (the rest is summarised per section)
VERSIONS = "versions"
CHANNELS = ("organic", "paid", "social", "referral", "email", "direct", "ai_assistant", "developer_community")
DIMENSIONS = ("functional", "emotional", "social")

TEMPLATE = """\
# =====================================================================================================
# UX Analytics: site setup file
#
# One file describes a website for UX Analytics: what kinds of pages it has, who visits, what they come
# to do, which pages count as goals, and first guesses at personas. Replace every EXAMPLE value below
# (they describe an invented children's book shop) with values for your site. Keep the structure.
#
# Rules that apply everywhere
#   * Write in plain English, sentence case: "book detail page", not "Book Detail Page".
#   * `pattern` values are Python regular expressions, searched in the page PATH only (no domain, no
#     query string, after the optional locale prefix is removed). "^/books/" matches /books/the-gruffalo.
#     Escape dots ("\\\\.html$") and write backslashes twice inside double quotes.
#   * ids (role ids, task ids, persona ids) are lower_case_with_underscores and must be unique.
#   * Don't describe people by health, religion, ethnicity, political views, sexual orientation or union
#     membership (GDPR special categories): the app refuses files that do.
# =====================================================================================================

site:
  name: Little Readers Shop                 # EXAMPLE: shown in the app
  domain: littlereaders.example             # EXAMPLE: without https:// and www.
  # Optional: a regular expression for a language or country prefix that is removed before matching,
  # such as "^/[a-z]{2}(?=/|$)" for /de/..., /en/... Delete the line if the site has none.
  locale_prefix: "^/(de|en)(?=/|$)"
  # Brand names and acronyms as they should be written when the app turns addresses into words.
  words: {gruffalo: Gruffalo, isbn: ISBN}

# Who visits. 4 to 10 roles. Each role: a label, a short persona title, a noun phrase, words people
# might use for themselves (synonyms), and the task ids from `tasks` below that fit the role.
# evidence_cap (optional, 0.5 to 0.9): how sure the app may get about this role from behaviour alone.
# Use more than 0.7 only for unambiguous content (a careers page, a B2B order form).
roles:
  parent:
    label: Parent or grandparent
    title: parent
    noun: a parent or grandparent buying books for a child
    synonyms: [parent, mother, father, grandparent]
    tasks: [find_book_for_age, buy_online]
    icon: users
  teacher:
    label: Teacher or librarian
    title: teacher
    noun: a teacher, educator or school librarian
    synonyms: [teacher, educator, librarian, school]
    tasks: [order_class_set, find_book_for_age]
    icon: graduation-cap
  job_seeker:
    label: Job seeker
    title: job seeker
    noun: a job seeker
    evidence_cap: 0.85
    synonyms: [applicant, candidate]
    tasks: [find_job]
    icon: briefcase

# Persona groups for colour coding: 1 to 4 groups, color is 1, 2, 3 or 4. Every role belongs to one group.
role_groups:
  families: {label: Families, color: 1, icon: users, roles: [parent]}
  schools: {label: Schools, color: 2, icon: graduation-cap, roles: [teacher]}
  other: {label: Other visitors, color: 4, icon: users, roles: [job_seeker]}

# Goals. key_conversions: names of GA4 key events (conversions) the site sends, if you know them.
# goal_pages: goals reached by opening a page, such as an order confirmation or a thank-you page.
# The first matching rule names the goal, so put specific rules before general ones.
key_conversions: [purchase, generate_lead, sign_up]
goal_pages:
  - {pattern: "^/checkout/(success|confirmation)", label: Order placed}
  - {pattern: "^/schools/quote/thank-you", label: Class set quote requested}
  - {pattern: "thank-you", label: Form sent}

# Page topics: every kind of page on the site, 15 to 60 rules. The FIRST matching rule wins, so put
# specific rules before general ones, and end with broad rules per section (and "^/$" for the home page)
# so that nearly every page matches something.
#   topic   what the page is about, in plain words; pages of one kind share a topic name
#   stage   one of: awareness, consideration, decision, onboarding, adoption, support, retention
#   roles   optional: which roles this page is evidence for, with a weight from 0.5 (weak) to 4 (certain)
#   needs   optional: what a visitor on this page needs, as "I want to ..." without the "I want to"
pages:
  - {pattern: "thank-you", topic: form sent (thank-you page), stage: decision}
  - {pattern: "^/(cart|checkout)", topic: cart and checkout, stage: decision, needs: [pay quickly and safely]}
  - {pattern: "^/account", topic: customer account, stage: retention, roles: {parent: 0.5}}
  - {pattern: "^/books/age-", topic: books by age, stage: consideration, roles: {parent: 1.5}, needs: [find a book for my child's age]}
  - {pattern: "^/books/[^/]+$", topic: book detail page, stage: consideration, roles: {parent: 1}, needs: [know whether the book suits my child]}
  - {pattern: "^/books", topic: book catalog, stage: consideration}
  - {pattern: "^/schools/(class-sets|quote)", topic: class sets for schools, stage: decision, roles: {teacher: 3}, needs: [order books for a whole class]}
  - {pattern: "^/schools", topic: schools and libraries, stage: consideration, roles: {teacher: 2}}
  - {pattern: "^/help/(shipping|returns)", topic: shipping and returns, stage: support, needs: [know when my order arrives]}
  - {pattern: "^/help", topic: help and FAQ, stage: support}
  - {pattern: "^/blog", topic: reading tips blog, stage: awareness, roles: {parent: 0.5}}
  - {pattern: "^/about/careers", topic: careers, stage: awareness, roles: {job_seeker: 4}}
  - {pattern: "^/about", topic: about us, stage: awareness}
  - {pattern: "^/search", topic: site search, stage: consideration}
  - {pattern: "^/$", topic: home, stage: awareness}

# Optional: which topics signal what. Use topic names from `pages` exactly.
#   decision: pages for people who decide or buy  gatekeeper: purchasing, legal, documents
#   user: pages for people who use the product      expertise: deep, expert content
#   intent: pages that show a clear intent to act
topic_groups:
  decision: [cart and checkout, class sets for schools]
  gatekeeper: [shipping and returns]
  user: [book detail page, reading tips blog]
  expertise: []
  intent: [cart and checkout, class sets for schools]

# Tasks: 4 to 12 jobs visitors come to get done. A task starts on a page matching `start` and succeeds,
# in the same visit, on a goal (success_goals: labels from goal_pages or key_conversions), an event
# (success_events: "download", or "conversion:<key event>") or a page (success_pages). Give at least
# one way to succeed. Optional steps: the pages in between, in order (a funnel).
# importance: 1 to 10, how much the job matters to the people who do it (your estimate).
# job: the job story "When <situation>, I want to <motivation>, so I can <outcome>"; dimension is
# functional, emotional or social.
tasks:
  - id: find_book_for_age
    label: Find a book for a child's age
    start: ["^/books/age-", "^/search"]
    success_pages: ["^/books/[^/]+$"]
    importance: 8
    job: {situation: "a birthday is coming up", motivation: "find a book that fits the child's age and interests", outcome: "give a present the child loves", dimension: emotional}
  - id: buy_online
    label: Buy books online
    start: ["^/cart"]
    success_goals: [Order placed]
    success_events: ["conversion:purchase"]
    steps:
      - {label: Cart, pattern: "^/cart"}
      - {label: Address and payment, pattern: "^/checkout/(address|payment)"}
    importance: 9
    job: {situation: "I've chosen a book", motivation: "pay quickly and safely", outcome: "get the book in time", dimension: functional}
  - id: order_class_set
    label: Request a class set quote
    start: ["^/schools/class-sets"]
    success_goals: [Class set quote requested]
    importance: 7
    job: {situation: "my class starts a new reading unit", motivation: "get the same book for every pupil", outcome: "start the unit on time", dimension: functional}
  - id: find_job
    label: Find and apply for a job
    start: ["^/about/careers"]
    success_events: ["conversion:job_application"]
    importance: 5
    job: {situation: "I'm looking for my next job", motivation: "see whether this shop is a good place to work", outcome: "take the next career step", dimension: emotional}

# "When ..." sentences per channel, used in job stories. Keys: organic, paid, social, referral, email,
# direct, ai_assistant. Write them for your most common visitor.
situations:
  organic: "I'm looking for a good book for a child"
  paid: "an ad showed a book I liked"
  social: "a friend or a post recommended a book"
  referral: "a review or a blog pointed me to a book"
  email: "a newsletter reminded me of a book or an offer"
  direct: "I already bought here and come back for the next book"
  ai_assistant: "an AI assistant recommended a book from this shop"

# Persona hypotheses: 3 to 8 guesses about who visits, written BEFORE looking at visitor data. The app
# tests each one against the behaviour groups it finds, and drafts new personas for groups none of
# these explain. topics: topic names from `pages` with a weight (1 to 4); tasks: task ids from `tasks`;
# channels: from the situations keys; validate: the cheapest way to check the guess with real people.
personas:
  - id: gift_buying_parent
    alias: Alex
    title: parent buying a gift
    role: parent
    summary: >-
      Parent or grandparent who buys a few books a year, mostly as presents, and wants to be sure the book
      fits the child's age.
    tasks: [find_book_for_age, buy_online]
    topics: {books by age: 3, book detail page: 3, cart and checkout: 1}
    channels: [organic, social]
    rationale: Age filters and gift guides are prominent on the home page.
    validate: Interview 5 customers who bought a book as a present in the last 3 months.
  - id: class_teacher
    alias: Sam
    title: primary school teacher
    role: teacher
    summary: >-
      Teacher who orders class sets and looks for reading lists for a school year.
    tasks: [order_class_set]
    topics: {class sets for schools: 4, schools and libraries: 2}
    channels: [direct, email]
    rationale: The schools section and the class set quote form target teachers.
    validate: Ask 3 schools that requested a quote how they choose books.
"""


class SetupError(ValueError):
    pass


# ------------------------------------------------------------------ the site's pages (sitemap)

def _get(url: str, timeout: float = 20) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "UX-Analytics-site-setup/1.0 (sitemap reader)",
                                               "Accept": "application/xml,text/xml,*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:   # noqa: S310 (http(s) only, checked below)
        data = r.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise SetupError("The sitemap is larger than 30 MB.")
    if data[:2] == b"\x1f\x8b":
        data = gzip.GzipFile(fileobj=io.BytesIO(data)).read(MAX_BYTES)
    return data


def _locs(xml: bytes) -> tuple[list[str], list[str]]:
    """(page URLs, child sitemap URLs) in a sitemap or sitemap index."""
    try:
        root = ET.fromstring(xml)
    except ET.ParseError as e:
        raise SetupError(f"This isn't a sitemap (XML could not be read: {e}).")
    tag = root.tag.split("}")[-1]
    locs = [el.text.strip() for el in root.iter() if el.tag.split("}")[-1] == "loc" and el.text]
    return ([], locs) if tag == "sitemapindex" else (locs, [])


def fetch_sitemap(url: str, get=None) -> dict:
    """Read a sitemap (or sitemap index, gzipped or not) from the web. Returns {urls, sitemaps, note}."""
    get = get or _get
    url = (url or "").strip()
    if not re.match(r"^https?://[^/\s]+", url):
        raise SetupError("Enter the full address of the sitemap, starting with https://.")
    seen, queue, urls, note = set(), [url], [], ""
    while queue and len(seen) < MAX_SITEMAPS and len(urls) < MAX_URLS:
        u = queue.pop(0)
        if u in seen or not u.startswith(("http://", "https://")):
            continue
        seen.add(u)
        try:
            pages, children = _locs(get(u))
        except SetupError:
            if u == url:
                raise
            continue
        except Exception as e:
            if u == url:
                raise SetupError(f"The sitemap could not be loaded ({type(e).__name__}: {str(e)[:150]}). "
                                 "Check the address, or paste the page list instead.")
            continue
        urls.extend(pages)
        queue.extend(children)
    if queue:
        note = f"Read {len(seen)} sitemaps; {len(queue)} more were skipped."
    if len(urls) > MAX_URLS:
        urls, note = urls[:MAX_URLS], f"Only the first {MAX_URLS:,} pages are used."
    return {"urls": urls, "sitemaps": len(seen), "note": note}


def parse_page_list(text: str) -> list[str]:
    """Page addresses from a pasted or uploaded sitemap XML, or one address per line."""
    text = (text or "").strip()
    if text.startswith("<"):
        pages, children = _locs(text.encode("utf-8"))
        if children and not pages:
            raise SetupError("This is a sitemap index: it lists other sitemaps, not pages. Paste one of those, "
                             "or give the index's address so the app reads them all.")
        return pages[:MAX_URLS]
    return [ln.strip() for ln in text.splitlines() if ln.strip() and not ln.strip().startswith("#")][:MAX_URLS]


def to_paths(urls: list[str], domain: str = "") -> list[str]:
    """Distinct page paths (no domain, no query), in order; addresses on other domains are left out."""
    dom = re.sub(r"^www\.", "", (domain or "").lower())
    out, seen = [], set()
    for u in urls:
        if u.startswith("/"):
            path = u
        else:
            parts = urlsplit(u if "://" in u else "https://" + u)
            host = re.sub(r"^www\.", "", (parts.hostname or "").lower())
            if dom and host and not (host == dom or host.endswith("." + dom)):
                continue
            path = parts.path or "/"
        path = path.split("?")[0].split("#")[0] or "/"
        if path not in seen:
            seen.add(path)
            out.append(path)
    return out


def section_summary(paths: list[str], depth: int = 2, top: int = 60) -> list[tuple[str, int]]:
    """How many pages sit under each section: the first path segment, and below it the second one where
    that holds at least 3 pages (so /books/<title> stays one section, /de/books becomes its own)."""
    first = Counter("/" + "/".join([p for p in path.split("/") if p][:1]) for path in paths)
    out = Counter(first)
    if depth > 1:
        second = Counter("/" + "/".join(parts[:2]) for path in paths if len(parts := [p for p in path.split("/") if p]) > 2)
        out.update({k: v for k, v in second.items() if v >= 3})
    return sorted(out.items(), key=lambda kv: (-kv[1], kv[0]))[:top]


def sample_paths(paths: list[str], n: int = PROMPT_PAGES) -> list[str]:
    """Up to n paths that show every section: round-robin over sections, so big sections don't crowd out small ones."""
    if len(paths) <= n:
        return list(paths)
    by: dict[str, list[str]] = defaultdict(list)
    for p in paths:
        by["/" + "/".join([x for x in p.split("/") if x][:2])].append(p)
    out, i = [], 0
    while len(out) < n:
        added = False
        for sec in sorted(by, key=lambda s: -len(by[s])):
            if i < len(by[sec]):
                out.append(by[sec][i])
                added = True
                if len(out) >= n:
                    break
        if not added:
            break
        i += 1
    return sorted(out)


# ------------------------------------------------------------------ the prompt

def build_prompt(name: str, domain: str, paths: list[str], template: str = TEMPLATE) -> str:
    template = (template.replace("name: Little Readers Shop                 # EXAMPLE: shown in the app", f"name: {json.dumps(name)}")
                .replace("domain: littlereaders.example             # EXAMPLE: without https:// and www.", f"domain: {json.dumps(domain)}"))
    listed = sample_paths(paths)
    sections = section_summary(paths)
    sec_lines = "\n".join(f"{s}  ({n} pages)" for s, n in sections) or "(no sitemap: describe the sections you find on the site)"
    page_lines = "\n".join(listed) or "(no page list)"
    more = f" ({len(listed)} of {len(paths):,} shown, chosen to cover every section)" if len(paths) > len(listed) else ""
    return f"""You are a UX researcher setting up a web analytics tool for the website "{name}" ({domain}).

Fill in the setup file below for this website. The tool uses it to group visitors into personas, map
their journeys and measure the jobs they come to do, so it has to describe THIS site accurately.

How to work:
1. Look at the website https://{domain}/ if you can browse, and study the page list below. Work out the
   main sections, the kinds of pages in each, who the site is for and what visitors come to do.
2. Replace every EXAMPLE value in the template with values for this site. Keep the structure, the keys
   and the comments' rules (stages, weights, id format, number of items).
3. Page rules: write regular expressions that match the paths in the page list. Put specific rules before
   general ones, and add a broad rule per section, so that nearly every listed page matches a rule.
   Pages of the same kind share one topic name.
4. Tasks must start and succeed on pages that exist (or on goals you defined). Use only topic names,
   role ids and task ids that you defined in the same file.
5. Persona hypotheses are informed guesses from the site's content, not facts; say why in `rationale`.
6. If a value can't be known from outside (for example GA4 key event names), make a sensible guess and
   keep it short.

Answer with the complete YAML file only, in one ```yaml code block, without any text before or after it.

Sections of the site, from its sitemap ({len(paths):,} pages):
{sec_lines}

Page list{more}:
{page_lines}

The setup file to fill in:
```yaml
{template.rstrip()}
```
"""


def followup_prompt(name: str, domain: str, current: str, visited: list[tuple[str, int]], sitemap: list[str]) -> str:
    vis = "\n".join(f"{p}  ({n} visits)" for p, n in visited[:300]) or "(none)"
    sm = "\n".join(sample_paths(sitemap, 300)) or "(none)"
    return f"""You are a UX researcher maintaining the setup file of a web analytics tool for "{name}" ({domain}).

Some pages match none of the page rules in the setup file below, so the tool can't tell what they are
about. Add page rules (and, where it makes sense, topics, tasks or roles) so that these pages are
covered. Keep everything that is already there unless it is wrong, keep the order rule (specific rules
before general ones; the first match wins), and use only names and ids defined in the file.

Answer with the complete, updated YAML file only, in one ```yaml code block, without any text before or after it.

Visited pages that match no rule, most visited first:
{vis}

Pages from the sitemap that match no rule:
{sm}

The current setup file:
```yaml
{current.rstrip()}
```
"""


# ------------------------------------------------------------------ checking a filled-in file

def _extract_yaml(text: str) -> str:
    """The YAML inside an AI answer: the ```yaml block if there is one, else the whole text."""
    m = re.search(r"```(?:ya?ml)?[ \t]*\n(.*?)```", text or "", re.S)
    return m.group(1) if m else (text or "")


def _rx(p: Any, where: str, errors: list[str]) -> Optional[re.Pattern]:
    if not isinstance(p, str) or not p.strip():
        errors.append(f"{where}: the pattern is empty.")
        return None
    try:
        return re.compile(p)
    except re.error as e:
        errors.append(f"{where}: the pattern “{p[:80]}” isn't a valid regular expression ({e}).")
        return None


def _list(v) -> list:
    return v if isinstance(v, list) else ([] if v is None else [v])


def check(text: str, paths: list[str]) -> dict:
    """Check a filled-in setup file. Returns {ok, errors, warnings, stats, topics, unmatched, data}:
    errors stop the file from being used; warnings are worth fixing but don't."""
    errors: list[str] = []
    warnings: list[str] = []
    body = _extract_yaml(text)
    if not body.strip():
        return {"ok": False, "errors": ["The file is empty."], "warnings": [], "topics": [], "unmatched": {"count": 0, "examples": []}}
    try:
        data = yaml.safe_load(body)
    except yaml.YAMLError as e:
        mark = getattr(e, "problem_mark", None)
        where = f" in line {mark.line + 1}" if mark else ""
        problem = getattr(e, "problem", None) or str(e).splitlines()[0]
        return {"ok": False, "errors": [f"The file isn't valid YAML{where}: {problem}. Often a value with a colon or a "
                                        f"quote needs quotes around it, or the indentation is off."],
                "warnings": [], "topics": [], "unmatched": {"count": 0, "examples": []}}
    if not isinstance(data, dict):
        return {"ok": False, "errors": ["The file should start with “site:”, “roles:” and the other sections of the template."],
                "warnings": [], "topics": [], "unmatched": {"count": 0, "examples": []}}

    site = data.get("site") if isinstance(data.get("site"), dict) else {}
    if not site.get("name"):
        errors.append("site: give the site a name.")
    if site.get("locale_prefix"):
        _rx(site["locale_prefix"], "site › locale_prefix", errors)

    roles = data.get("roles") if isinstance(data.get("roles"), dict) else {}
    if not roles:
        errors.append("roles: describe at least one role.")
    for rid, r in roles.items():
        if not isinstance(r, dict) or not r.get("label"):
            errors.append(f"roles › {rid}: give the role a label.")
    role_ids = set(roles)

    pages = _list(data.get("pages"))
    if not pages:
        errors.append("pages: add page rules, or the app can't tell what any page is about.")
    rules: list[tuple[re.Pattern, str, str]] = []
    for i, p in enumerate(pages, 1):
        if not isinstance(p, dict):
            errors.append(f"pages › rule {i}: write it as {{pattern: ..., topic: ..., stage: ...}}.")
            continue
        where = f"pages › rule {i} ({p.get('topic') or 'no topic'})"
        rx = _rx(p.get("pattern"), where, errors)
        if not p.get("topic"):
            errors.append(f"{where}: give it a topic.")
        if p.get("stage") not in STAGES:
            errors.append(f"{where}: the stage “{p.get('stage')}” isn't one of {', '.join(STAGES)}.")
        unknown = set((p.get("roles") or {})) - role_ids
        if unknown:
            errors.append(f"{where}: the role{'s' if len(unknown) > 1 else ''} {', '.join(sorted(unknown))} "
                          f"{'are' if len(unknown) > 1 else 'is'} not defined under roles.")
        for r, w in (p.get("roles") or {}).items():
            if not isinstance(w, (int, float)):
                errors.append(f"{where}: the weight of {r} should be a number, such as 1 or 2.5.")
        if rx is not None and p.get("topic"):
            rules.append((rx, str(p["topic"]), str(p.get("stage"))))
    topics = {t for _, t, _ in rules}

    goal_labels = set(_list(data.get("key_conversions")))
    for i, g in enumerate(_list(data.get("goal_pages")), 1):
        if not isinstance(g, dict):
            errors.append(f"goal_pages › {i}: write it as {{pattern: ..., label: ...}}.")
            continue
        _rx(g.get("pattern"), f"goal_pages › {i} ({g.get('label') or 'no label'})", errors)
        goal_labels.add(g.get("label") or g.get("pattern"))

    tasks = _list(data.get("tasks"))
    if not tasks:
        warnings.append("tasks: no tasks yet, so Jobs to be done stays empty.")
    task_ids: set[str] = set()
    for i, t in enumerate(tasks, 1):
        if not isinstance(t, dict):
            errors.append(f"tasks › {i}: write each task with id, label, start and a way to succeed.")
            continue
        tid = t.get("id")
        where = f"tasks › {tid or i}"
        if not tid or not re.fullmatch(r"[a-z0-9_]+", str(tid)):
            errors.append(f"{where}: give it an id in lower_case_with_underscores.")
        elif tid in task_ids:
            errors.append(f"{where}: the id is used twice.")
        task_ids.add(str(tid))
        if not t.get("label"):
            errors.append(f"{where}: give it a label.")
        starts = _list(t.get("start"))
        if not starts:
            errors.append(f"{where}: add at least one start pattern.")
        for p in starts:
            _rx(p, f"{where} › start", errors)
        for p in _list(t.get("success_pages")):
            _rx(p, f"{where} › success_pages", errors)
        for st in _list(t.get("steps")):
            if not isinstance(st, dict) or not st.get("label"):
                errors.append(f"{where} › steps: write each step as {{label: ..., pattern: ...}}.")
            else:
                _rx(st.get("pattern"), f"{where} › step “{st['label']}”", errors)
        if not (t.get("success_pages") or t.get("success_events") or t.get("success_goals")):
            errors.append(f"{where}: add a way to succeed (success_goals, success_events or success_pages).")
        for g in _list(t.get("success_goals")):
            if g not in goal_labels:
                errors.append(f"{where}: the goal “{g}” is neither a goal_pages label nor a key conversion.")
        imp = t.get("importance")
        if imp is not None and (not isinstance(imp, (int, float)) or not 1 <= imp <= 10):
            errors.append(f"{where}: importance should be a number from 1 to 10.")
        dim = (t.get("job") or {}).get("dimension") if isinstance(t.get("job"), dict) else None
        if dim and dim not in DIMENSIONS:
            warnings.append(f"{where}: the job's dimension “{dim}” isn't functional, emotional or social.")

    for rid, r in roles.items():
        if isinstance(r, dict):
            unknown = set(_list(r.get("tasks"))) - task_ids
            if unknown:
                errors.append(f"roles › {rid}: the task{'s' if len(unknown) > 1 else ''} {', '.join(sorted(unknown))} "
                              f"{'are' if len(unknown) > 1 else 'is'} not defined under tasks.")

    groups = data.get("role_groups") if isinstance(data.get("role_groups"), dict) else {}
    grouped = set()
    for gid, g in groups.items():
        if not isinstance(g, dict) or not g.get("label"):
            errors.append(f"role_groups › {gid}: give the group a label.")
            continue
        if g.get("color") not in (1, 2, 3, 4):
            warnings.append(f"role_groups › {gid}: color should be 1, 2, 3 or 4; 1 is used.")
        unknown = set(_list(g.get("roles"))) - role_ids
        if unknown:
            errors.append(f"role_groups › {gid}: {', '.join(sorted(unknown))} is not defined under roles.")
        grouped |= set(_list(g.get("roles")))
    if roles and groups and role_ids - grouped:
        warnings.append(f"role_groups: {', '.join(sorted(role_ids - grouped))} belong{'s' if len(role_ids - grouped) == 1 else ''} "
                        f"to no group; they are put into “Other visitors”.")

    for g, names in (data.get("topic_groups") or {}).items() if isinstance(data.get("topic_groups"), dict) else []:
        unknown = set(_list(names)) - topics
        if unknown:
            warnings.append(f"topic_groups › {g}: {', '.join(sorted(unknown)[:4])} {'is' if len(unknown) == 1 else 'are'} "
                            f"not a topic under pages and {'is' if len(unknown) == 1 else 'are'} ignored.")

    personas = _list(data.get("personas"))
    if not personas:
        warnings.append("personas: no persona hypotheses. The app still finds visitor groups and drafts personas for them.")
    pids = set()
    for i, h in enumerate(personas, 1):
        if not isinstance(h, dict):
            errors.append(f"personas › {i}: write each persona with id, alias, title, role, tasks and topics.")
            continue
        where = f"personas › {h.get('alias') or h.get('id') or i}"
        for k in ("id", "alias", "title"):
            if not h.get(k):
                errors.append(f"{where}: {k} is missing.")
        if h.get("id") in pids:
            errors.append(f"{where}: the id is used twice.")
        pids.add(h.get("id"))
        if h.get("role") and h["role"] not in role_ids:
            errors.append(f"{where}: the role “{h['role']}” is not defined under roles.")
        unknown = set(_list(h.get("tasks"))) - task_ids
        if unknown:
            errors.append(f"{where}: the task{'s' if len(unknown) > 1 else ''} {', '.join(sorted(unknown))} "
                          f"{'are' if len(unknown) > 1 else 'is'} not defined under tasks.")
        if not isinstance(h.get("topics") or {}, dict):
            errors.append(f"{where}: write topics as {{topic name: weight}}.")
        else:
            unknown = set(h.get("topics") or {}) - topics
            if unknown:
                warnings.append(f"{where}: {', '.join(sorted(unknown)[:3])} {'is' if len(unknown) == 1 else 'are'} not a topic "
                                f"under pages, so {'it is' if len(unknown) == 1 else 'they are'} ignored when matching.")

    # how the rules cover the site's pages
    prefix = None
    if site.get("locale_prefix"):
        try:
            prefix = re.compile(site["locale_prefix"])
        except re.error:
            prefix = None
    per_topic: dict[str, list[str]] = defaultdict(list)
    unmatched: list[str] = []
    for path in paths:
        p = prefix.sub("", path, count=1) or "/" if prefix else path
        hit = next((t for rx, t, _ in rules if rx.search(p)), None)
        if hit is None:
            unmatched.append(path)
        else:
            per_topic[hit].append(path)
    stage_of = {}
    for _, t, st in rules:
        stage_of.setdefault(t, st)
    topic_rows = [{"topic": t, "stage": stage_of.get(t), "pages": len(per_topic.get(t, [])), "examples": per_topic.get(t, [])[:3]}
                  for t in dict.fromkeys(t for _, t, _ in rules)]
    covered = (len(paths) - len(unmatched)) / len(paths) if paths else None
    if paths:
        empty = [r["topic"] for r in topic_rows if not r["pages"] and r["topic"] not in ("home", "site search")]
        if covered is not None and covered < 0.8:
            warnings.append(f"Only {covered:.0%} of the sitemap's pages match a page rule. Add rules for the pages listed "
                            f"under “No topic”, or use the follow-up prompt.")
        if len(empty) > max(3, len(topic_rows) // 3):
            warnings.append(f"{len(empty)} topics match no page in the sitemap. Check their patterns, or ignore this for "
                            f"pages the sitemap leaves out (cart, account, search).")

    out_data = None
    if not errors:
        try:
            tax_data, _ = split(data)
            Taxonomy(tax_data)
            out_data = data
        except ValueError as e:
            msg = str(e)
            if "special-category" in msg:
                msg = ("Some words would describe people by health, religion, ethnicity, political views, sexual orientation "
                       "or union membership, which this app never infers (GDPR). Rename them: " + msg.split("Taxonomy tags ")[-1].split(" would")[0])
            errors.append(msg)
        except Exception as e:     # anything else the analysis would trip over
            errors.append(f"The app couldn't use the file: {type(e).__name__}: {str(e)[:200]}")

    return {"ok": not errors, "errors": errors, "warnings": warnings,
            "stats": {"roles": len(roles), "topics": len(topics), "rules": len(pages), "tasks": len(tasks),
                      "personas": len(personas), "goals": len(_list(data.get("goal_pages"))),
                      "pages": len(paths), "covered": round(covered, 3) if covered is not None else None},
            "topics": topic_rows, "unmatched": {"count": len(unmatched), "examples": unmatched[:40]},
            "data": out_data}


# ------------------------------------------------------------------ files on disk

def split(data: dict) -> tuple[dict, dict]:
    """The one setup file as the app's two files: taxonomy.yaml and personas.yaml."""
    tax = {k: v for k, v in data.items() if k != "personas"}
    roles = list((tax.get("roles") or {}).keys())
    groups = dict(tax.get("role_groups") or {})
    grouped = {r for g in groups.values() if isinstance(g, dict) for r in _list(g.get("roles"))}
    rest = [r for r in roles if r not in grouped]
    if rest:
        if "other" in groups:
            groups["other"] = {**groups["other"], "roles": _list(groups["other"].get("roles")) + rest}
        else:
            groups["other"] = {"label": "Other visitors", "color": 4, "icon": "users", "roles": rest}
    for g in groups.values():
        if isinstance(g, dict) and g.get("color") not in (1, 2, 3, 4):
            g["color"] = 1
    tax["role_groups"] = groups
    hyps = [{k: v for k, v in h.items()} for h in _list(data.get("personas")) if isinstance(h, dict)]
    return tax, {"hypotheses": hyps}


def combine(site_dir: Path) -> str:
    """A site's current files as one setup file, for download and editing."""
    tax = yaml.safe_load((site_dir / "taxonomy.yaml").read_text(encoding="utf-8")) or {}
    personas = []
    if (site_dir / "personas.yaml").exists():
        personas = (yaml.safe_load((site_dir / "personas.yaml").read_text(encoding="utf-8")) or {}).get("hypotheses", [])
    head = ("# UX Analytics: site setup file (the rules for every section are in the template under Setup › Sites).\n"
            f"# Exported {datetime.now(timezone.utc).date().isoformat()}. Edit it and upload it again to change the site.\n\n")
    return head + yaml.safe_dump({**tax, "personas": personas}, sort_keys=False, allow_unicode=True, width=120)


def write(site_dir: Path, data: dict) -> None:
    tax, personas = split(data)
    note = "# Written by UX Analytics from the site setup file. Change it there (Setup › Sites) and upload it again.\n"
    (site_dir / "taxonomy.yaml").write_text(note + yaml.safe_dump(tax, sort_keys=False, allow_unicode=True, width=120), encoding="utf-8")
    (site_dir / "personas.yaml").write_text(note + yaml.safe_dump(personas, sort_keys=False, allow_unicode=True, width=120), encoding="utf-8")


def versions(site_dir: Path) -> list[dict]:
    p = site_dir / VERSIONS / "index.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else []


def save_version(site_dir: Path, text: str, by: str, note: str, stats: dict) -> dict:
    d = site_dir / VERSIONS
    d.mkdir(exist_ok=True)
    index = versions(site_dir)
    n = max((v["n"] for v in index), default=0) + 1
    (d / f"v{n:03d}.yaml").write_text(_extract_yaml(text), encoding="utf-8")
    entry = {"n": n, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "by": by, "note": note[:200],
             "stats": {k: stats.get(k) for k in ("roles", "topics", "tasks", "personas", "covered")}}
    (d / "index.json").write_text(json.dumps([entry] + index, indent=2), encoding="utf-8")
    return entry


def read_version(site_dir: Path, n: int) -> str:
    p = site_dir / VERSIONS / f"v{int(n):03d}.yaml"
    if not p.exists():
        raise SetupError(f"There is no version {n}.")
    return p.read_text(encoding="utf-8")


def save_paths(site_dir: Path, paths: list[str], source: str) -> None:
    (site_dir / "pages.json").write_text(json.dumps({"source": source, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                                                     "paths": paths}), encoding="utf-8")


def load_paths(site_dir: Path) -> dict:
    p = site_dir / "pages.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {"source": None, "at": None, "paths": []}


def unmatched_from_visits(engine, days: int = 30, top: int = 300) -> list[tuple[str, int]]:
    """Visited pages no page rule covers, with their number of visits in the last `days` days."""
    from datetime import timedelta
    since = engine.clock() - timedelta(days=days)
    tax, c = engine.taxonomy, Counter()
    for s in engine.store.all():
        if s.started_at < since:
            continue
        for path in {tax.normalize(e.url) for e in s.pageviews if e.url and tax.page(e.url) is None}:
            c[path] += 1
    return c.most_common(top)
