"""YAML setup template and AI prompt builders for adding or refining a site."""
from __future__ import annotations

import json

from .site_setup_sitemap import PROMPT_PAGES, sample_paths, section_summary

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
#   * ids (role ids, job ids, persona ids) are lower_case_with_underscores and must be unique.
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
# might use for themselves (synonyms), and the job ids from `jobs` below that fit the role.
# evidence_cap (optional, 0.5 to 0.9): how sure the app may get about this role from behaviour alone.
# Use more than 0.7 only for unambiguous content (a careers page, a B2B order form).
roles:
  parent:
    label: Parent or grandparent
    title: parent
    noun: a parent or grandparent buying books for a child
    synonyms: [parent, mother, father, grandparent]
    jobs: [find_book_for_age, buy_online]
    icon: users
  teacher:
    label: Teacher or librarian
    title: teacher
    noun: a teacher, educator or school librarian
    synonyms: [teacher, educator, librarian, school]
    jobs: [order_class_set, find_book_for_age]
    icon: graduation-cap
  job_seeker:
    label: Job seeker
    title: job seeker
    noun: a job seeker
    evidence_cap: 0.85
    synonyms: [applicant, candidate]
    jobs: [find_job]
    icon: briefcase

# Persona groups for colour coding: 1 to 4 groups, color is 1, 2, 3 or 4. Every role belongs to one group.
role_groups:
  families: {label: Families, color: 1, icon: users, roles: [parent]}
  schools: {label: Schools, color: 2, icon: graduation-cap, roles: [teacher]}
  other: {label: Other visitors, color: 4, icon: users, roles: [job_seeker]}

# Goals: the finish lines of the jobs below, 3 to 12. A goal has a name (label) and is reached by any of
# its pages (path patterns, such as an order confirmation or a thank-you page) or its events:
# "conversion:<GA4 key event>", such as "conversion:purchase", or "download" for any download.
# One outcome is one goal: put its page and its event together.
# key: true for the goals the business counts as a conversion; only those make up the key conversion rate.
goals:
  - {label: Order placed, key: true, pages: ["^/checkout/(success|confirmation)"], events: ["conversion:purchase"]}
  - {label: Class set quote requested, key: true, pages: ["^/schools/quote/thank-you"]}
  - {label: Lead sent, key: true, events: ["conversion:generate_lead"]}
  - {label: Job application sent, key: true, events: ["conversion:job_application"]}
  - {label: Book found, key: false, pages: ["^/books/[^/]+$"]}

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

# Jobs: 4 to 12 things visitors come to get done. A job starts on a page matching `start` and is done when
# the same visit reaches one of its `goals` (labels from goals above). Two ways to reach the same outcome,
# such as ordering online or through a purchase order, are two jobs with their own start pages.
# Optional steps: the pages in between, in order (a funnel).
# importance: 1 to 10, how much the job matters to the people who do it (your estimate).
# The job story reads "When <situation>, I want to <motivation>, so I can <outcome>"; dimension (optional) is
# functional, emotional or social.
jobs:
  - id: find_book_for_age
    label: Find a book for a child's age
    start: ["^/books/age-", "^/search"]
    goals: [Book found]
    importance: 8
    situation: "a birthday is coming up"
    motivation: "find a book that fits the child's age and interests"
    outcome: "give a present the child loves"
    dimension: emotional
  - id: buy_online
    label: Buy books online
    start: ["^/cart"]
    goals: [Order placed]
    steps:
      - {label: Cart, pattern: "^/cart"}
      - {label: Address and payment, pattern: "^/checkout/(address|payment)"}
    importance: 9
    situation: "I've chosen a book"
    motivation: "pay quickly and safely"
    outcome: "get the book in time"
  - id: order_class_set
    label: Request a class set quote
    start: ["^/schools/class-sets"]
    goals: [Class set quote requested]
    importance: 7
    situation: "my class starts a new reading unit"
    motivation: "get the same book for every pupil"
    outcome: "start the unit on time"
  - id: find_job
    label: Find and apply for a job
    start: ["^/about/careers"]
    goals: [Job application sent]
    importance: 5
    situation: "I'm looking for my next job"
    motivation: "see whether this shop is a good place to work"
    outcome: "take the next career step"
    dimension: emotional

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
# these explain. topics: topic names from `pages` with a weight (1 to 4); jobs: job ids from `jobs`;
# channels: from the situations keys; validate: the cheapest way to check the guess with real people.
personas:
  - id: gift_buying_parent
    alias: Alex
    title: parent buying a gift
    role: parent
    summary: >-
      Parent or grandparent who buys a few books a year, mostly as presents, and wants to be sure the book
      fits the child's age.
    jobs: [find_book_for_age, buy_online]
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
    jobs: [order_class_set]
    topics: {class sets for schools: 4, schools and libraries: 2}
    channels: [direct, email]
    rationale: The schools section and the class set quote form target teachers.
    validate: Ask 3 schools that requested a quote how they choose books.
"""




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
4. Jobs must start on pages that exist and end on goals you defined. Use only topic names,
   role ids, goals and job ids that you defined in the same file.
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
about. Add page rules (and, where it makes sense, topics, goals, jobs or roles) so that these pages are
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


