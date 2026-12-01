# UX Analytics

People-centred analytics: turn the behavioural signals you already collect (Google Analytics 4,
Mouseflow, any event export) into **personas, journeys, jobs to be done, pains and needs**,
GDPR-compliant by design.

The idea: stop reporting pageviews and start reporting *who* comes, *what they're trying to get
done*, *where it goes wrong* and *what they need but can't find*. Every number you see is
about a cohort of people, never about one person.

![Personas view](docs/personas.png)

## Quick start

```bash
pip install -r requirements.txt     # Python 3.9+
python -m uxa serve          # http://127.0.0.1:8000, loads synthetic demo data on first start
python -m pytest             # privacy + analysis tests
```

## Site profiles

Each site lives in `config/sites/<site>/` with two files:

- `taxonomy.yaml`: maps URLs to topics, journey stages, role evidence, needs, tasks and job
  statements. This is what you adapt for a real site.
- `demo.yaml`: synthetic visitor groups for trying the platform without real data.

| Profile | What it is | Run it |
|---|---|---|
| `flowboard` (default) | A fictional B2B SaaS with nine hidden visitor groups | `python -m uxa serve` |
| `miltenyi` | The structure of www.miltenyibiotec.com (DE-en) with **synthetic** visitors | `python -m uxa --site miltenyi serve` |

The clustering finds the hidden groups again without being told, which is a quick way to check
the method works. Each profile keeps its own database (`data/uxa-<site>.sqlite`); delete it to
regenerate the demo data.

### The Miltenyi Biotec profile

The taxonomy was built from the site's public sitemaps (about 2,500 content pages and 1,000 shop
product pages, December 2026). It strips the locale prefix (`/DE-en`, `/US-en`, ...) so it works
for every country site, and maps:

- **Product pages** by type: cell separation reagents, antibodies, GMP and clinical products,
  instruments, tissue dissociation, stem cell culture, T cell stimulation.
- **Sections**: applications and protocols, MACS Handbook, scientific FAQs, ordering and
  e-procurement, technical documents, Miltenyi University, CDMO services, careers, campaign pages.
- **Conversions**: the real quote, demo and information request forms and their `thank-you`
  pages, plus orders, purchase order uploads, training and event registrations, and job applications.
- **Roles**: bench scientist, PI or lab head, core facility specialist, cell therapy developer,
  clinical team, drug discovery scientist, quality and regulatory, procurement, job seeker.
- **Tasks**: find a reagent, follow a protocol, design a flow panel, order online, request a quote
  or demo, evaluate a GMP manufacturing solution, troubleshoot, get certificates and SDS, order
  through procurement, register for training, apply for a job.

The page paths are real. The visitors, their searches, friction, conversion rates, survey answers
and all organisations are **invented** to show what the analysis would surface. They are not
findings about Miltenyi Biotec's actual audience. Shop and account paths (`/shop/cart`,
`/shop/checkout`, `/myaccount`, `/search`) are not in the sitemaps and are assumed; check them
against real analytics data.

## What you get

The dashboard has eight tabs: **Overview** (insights grouped by theme), **Trends**, **Personas**
(grouped sedcards), **Journeys** (journey map), **Jobs to be done**, **Pains & needs**,
**Organisations** and **Privacy**.

- **Trends over time.** Weekly charts with logged events (releases, campaigns, seasons) as
  markers; last 30 days vs the 30 days before; how each persona, pain, search term, channel and
  task develops. Pain trends are measured against the visitors who saw that page, so a campaign
  that brings more people does not look like a UX regression. When a pain shifts, the nearest
  logged event is shown next to it (a correlation, not proof).
- **Journey map.** One column per stage: how many reach it, what they do, how it feels (from
  friction per page), the main problem, and where they go next. Filter by persona.
- **Behaviour first.** Roles are inferred from behaviour; survey answers only fill gaps.
  Survey-only attributes (gender, age, seniority, NPS, quotes) are hidden unless at least 30% of
  a group answered (`DECLARED_MIN_COVERAGE` in `uxa/analysis/aggregate.py`).
- **Persona groups.** Roles belong to families (`role_groups` in the taxonomy), each with a color
  and icon; every persona gets a compact card with an illustrated avatar.


| View | What it answers | How it's derived |
|---|---|---|
| **Personas** | Who are our distinct user groups? | K-means on behaviour (role evidence, content interests, journey depth, engagement, friction), number of clusters picked by silhouette score. Each cluster becomes a persona with a gender-neutral alias, a narrative, and everything below. |
| **Job role** | Developer, IT/security, marketing, ops, exec, finance, HR, job seeker, student… | Self-declared micro-survey wins. Otherwise inferred from what people read (taxonomy weights), referrers (GitHub → developer) and campaigns, with a confidence score. Reported only per cohort. |
| **Buying-committee role** | Decision maker, gatekeeper, end user, influencer | Content mix: pricing/comparisons/case studies vs security/legal vs docs/product. |
| **Seniority, expertise** | IC / manager / exec; new / intermediate / expert | Declared where available; expertise also from depth of docs and product use. |
| **Organisation (employer)** | Which companies engage, how far, with how many roles | Reverse IP → company at *organisation* level, corporate networks only, shown only with ≥ k visitors. Industry and company size come with it. |
| **Gender, age band** | Composition of each persona | **Self-declared only** (optional survey questions with "prefer not to say") or Google's own thresholded GA4 demographics. Never inferred from behaviour; shown with coverage. |
| **Journeys** | Stage funnel, typical multi-session paths, entry pages, sessions & days to convert | Pages map to stages (awareness → consideration → decision → onboarding → adoption → support → retention). |
| **Jobs to be done** | What are people trying to get done, and which jobs are underserved? | Tasks detected from page/event sequences. Job statements ("When…, I want to…, so I can…") from the taxonomy plus the observed situation (channel). Ulwick opportunity score = importance + max(importance − satisfaction, 0). Also success drivers and drop-off pages. |
| **Pains** | Where do people struggle? | Rage clicks, dead clicks, u-turns, form abandonment/errors, JS/HTTP errors, failed tasks, zero-result searches, ranked by share of visitors affected × signal weight, phrased as plain-language pain statements. |
| **Needs** | What do people need, and what's missing? | Content needs from pages read, site-search terms, **content gaps** (searches with no results), declared goals. |
| **Also** | Intent score (0–100), work context (weekday vs weekend), device and channel mix, NPS/CSAT from surveys, voice-of-user quotes (consented, PII-scrubbed), auto-generated headline insights. | |

API: everything shown in the UI is available as JSON at `/api/analysis`, `/api/personas`,
`/api/jtbd`, `/api/pains`, `/api/needs`, `/api/journeys`, `/api/who`, `/api/organizations`
(OpenAPI docs at `/docs`).

## GDPR by design

The privacy rules live in code (`uxa/privacy/`), not in a policy document, so a dashboard change
can't bypass them:

1. **Consent gate.** Sessions without analytics consent are discarded before storage. Company lookup
   and use of survey answers each need their own consent purpose (`enrichment`, `research`).
2. **Pseudonymisation.** Vendor ids are replaced by keyed HMAC-SHA256 pseudonyms that rotate
   (default quarterly), so profiles can't grow forever or be linked back without the secret.
3. **Data minimisation.** IP addresses and user agents are never stored. IPs are truncated
   (/24, /48) and used only for the company lookup. URLs keep only an allow-list of query
   parameters, and e-mails, phone numbers, IBANs, card numbers and ids are scrubbed from
   paths, search terms and free text.
4. **No special-category data (Art. 9).** Health, religion, ethnicity, politics, sexuality,
   union membership, biometrics: never inferred, never accepted (not even self-declared), and
   taxonomy tags that try to are rejected at load time.
5. **Cohorts only, with k-anonymity.** No individual-level view exists in the UI or API. Every
   breakdown cell with fewer than *k* (default 5) visitors is folded or dropped, and the
   fold bucket is dropped too if it's still below *k*.
6. **Company, never person.** Residential and mobile networks are never resolved. Organisations
   appear only with ≥ *k* visitors, and per-role counts inside an organisation are never shown.
7. **Retention** (default 395 days ≈ 13 months) is enforced on every sync.
8. **Data subject rights.** `POST /api/dsar/export` and `/api/dsar/erase` take the raw source id
   (e.g. GA client id) and find all of its rotated pseudonyms. All actions are audit-logged.
9. **Record of processing.** `/api/privacy/ropa` generates an Art. 30 skeleton from the live
   config for your DPO.

> **Why gender isn't inferred:** guessing gender from browsing behaviour is unreliable, reinforces
> stereotypes and is the kind of profiling regulators look at closely, for very little product
> value. Ask (optionally) instead. In the demo about 10% of visitors answer, which is plenty for
> cohort-level composition.

This is engineering support for compliance, not legal advice. Because this is systematic evaluation
of behaviour combined from several sources, **do a DPIA** (Art. 35), sign DPAs with every vendor
(Google, Mouseflow, IP-intelligence provider), and list the enrichment purpose in your CMP and
privacy notice.

## Connecting your data

| Source | What it adds | Setup |
|---|---|---|
| **GA4 → BigQuery export** | Event-level journeys, tasks, searches, conversions; Consent Mode state per event | Link BigQuery in GA4 admin, then `GA4_BQ_PROJECT`, `GA4_BQ_DATASET`, `pip install google-cloud-bigquery`, `python -m uxa sync --source ga4` |
| **GA4 Data API** | Google's own aggregated gender/age/interest reports (needs Google Signals) | `GA4DemographicsConnector(property_id)`, `pip install google-analytics-data` |
| **Mouseflow** | Friction signals: rage/dead clicks, u-turns, form analytics, friction score | `MOUSEFLOW_EMAIL`, `MOUSEFLOW_API_KEY`, `MOUSEFLOW_WEBSITE_ID`, `MOUSEFLOW_REGION=eu`, then `python -m uxa sync --source mouseflow` |
| **Anything else** (Matomo, Piwik PRO, Hotjar, Amplitude, server logs, your warehouse) | Event-level data in a simple schema | Export to JSONL/CSV as described in `uxa/connectors/file.py`, then `python -m uxa sync --source file --path events.jsonl` |
| **First-party collector** | Events, consent and optional micro-survey answers straight from your site. The only source that enables company lookup, because GA4 and Mouseflow don't expose IPs. | `POST /api/collect` from your site after the CMP grants consent. Set `IPINFO_TOKEN` for company lookup. |

The Mouseflow field mapping follows their public REST docs; check it against your account's
responses and adjust `TAG_MAP` if needed. The GA4 and Mouseflow connectors haven't been run against
live accounts in this repo yet; the demo and file connectors have.

### Adapting to your site: `config/taxonomy.yaml`

This is the one file you have to make your own. It maps URL patterns to **topics, journey stages,
role evidence and needs**, and defines **tasks** (start pages, success pages/events) with their
**job statements**. Start with your top 30 page templates; anything unmapped is still counted,
just not interpreted.

### Configuration

| Variable | Default | |
|---|---|---|
| `UXA_PSEUDONYM_SECRET` | dev secret (warning shown) | **Required in production**, ≥ 16 chars, keep it out of the analytics DB |
| `UXA_PSEUDONYM_ROTATION` | `quarterly` | `monthly` / `quarterly` / `yearly` / `none` |
| `UXA_K_ANON` | `5` | Minimum cohort size for any reported cell |
| `UXA_RETENTION_DAYS` | `395` | |
| `UXA_ADMIN_TOKEN` | unset (open, dev only) | Bearer token for sync, DSAR and audit endpoints |
| `UXA_DEMO` | `1` | Load synthetic data when the store is empty |
| `UXA_TRUST_PROXY` | `0` | Read the client IP from `X-Forwarded-For`; enable only behind your own proxy |
| `IPINFO_TOKEN` | unset | Company lookup (plan must include company data) |

## Architecture

```
connectors/ (ga4, mouseflow, file, demo, /api/collect)
      │  RawSession: may contain IP, vendor ids, raw URLs
      ▼
privacy/pipeline.py  consent gate → pseudonymise → scrub → org lookup → drop IP → filter declared
      │  Session: pseudonymous, minimised
      ▼
store.py (SQLite)  +  retention purge  +  audit log
      ▼
analysis/profiles.py   visitor profiles (internal only): role, tasks, stages, friction, intent
      ▼
analysis/aggregate.py, personas.py, organizations.py, insights.py   (all k-anonymised)
      ▼
api.py (FastAPI)  →  web/ (dashboard)
```

## Roadmap ideas

- Embeddable consent-aware micro-survey widget (role, goal, task success, optional gender/age).
- LLM-assisted persona narratives and job statements on top of the cohort data (never sending raw sessions).
- Hotjar, Matomo and Contentsquare connectors; GA4 Data API demographics shown next to the survey composition.
- Differential-privacy noise on small counts as an alternative to suppression.
- Trend view: persona drift and pain severity over time; alerts when a new pain appears.
- Export personas to Figma / Notion / Confluence.
