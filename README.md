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
pip install -r requirements-dev.txt # Python 3.9+ (or requirements.txt for production)
python -m uxa serve                 # http://127.0.0.1:8000; builds demo data on first start (about 30 s)
python -m pytest                    # privacy, analysis and API tests
```

The app ships with one site profile, **Miltenyi Biotec (DE-en)**, using the site's real page
structure and **synthetic** visitors in the format of the GA4 BigQuery export.

## Starting point: Google Analytics only

The demo assumes only GA4 is connected. GA4 sees page views (with titles), scrolls, site searches
(term only), downloads, form starts and submits, engagement time, key events, channel, device,
country and language. It does **not** see IP addresses, clicks that do nothing, errors, or how many
results a search returned. So frustration is derived from behaviour (`uxa/enrichment/derived.py`):

| Signal | Rule |
|---|---|
| U-turn | page A, page B, back to A within 10 s |
| Form not sent | form started, never submitted in the visit |
| Form started twice | same form started twice before a submit (input likely rejected) |
| Search reworded | a different search within 60 s |
| Left after searching | the visit ends right after a search |
| Page not found | page title says "not found" or "404" |
| Quick exit | one page, under 10 s of engagement |

Searches count as content gaps when at least half of the people who used them reworded them or left.

## Personas: hypotheses tested against behaviour

1. `config/sites/miltenyi/personas.yaml` holds **our persona hypotheses**, written from the site
   structure before looking at visitor data: who, which role, which jobs, which content they
   should read, why we assume it, and how to check it.
2. Visitors are grouped by behaviour (k-means, number of groups by silhouette score).
3. Each hypothesis is scored against each group: 45% content mix, 40% role evidence, 15% tasks.
   Groups no hypothesis explains are shown as **unexplained groups**; hypotheses no group supports
   are listed as **not supported** (the demo includes one on purpose: distributors).
4. **Your sedcards**: upload your team's persona cards (JSON or YAML, template in the app). Each
   card is matched to a group, every field is checked (confirmed, partly, contradicted, not
   testable), suggestions are made, and groups no card describes are flagged. The uploader lives
   on the Connectors tab.

## Emotion curve in the journey map

The journey map opens with an emotion curve, one smooth line per persona across the stages (or one
line for all visitors). Each point is a mood score from +2 (smooth) to −2 (frustrating).

**How the "How it feels" label is decided** (`uxa/analysis/aggregate.py`):

1. A visitor *struggled* in a stage when the friction they hit there, weighted by severity, adds up
   to at least one rage click (rage click 1.0, dead click 0.6, U-turn 0.5, quick exit 0.3, ...).
2. Each stage's struggle share is compared with the site average (all stages, all visitors).
   Personas are compared with the whole site too, not with themselves.
3. At least 25% more strugglers than average is **frustrated**, at least 20% fewer is **positive**,
   in between is **neutral**. Stages where under 2% struggle are always positive.

The mood score is logarithmic in that ratio, so the label and the curve always agree (±0.5).
Comparing with the site's own average matters because the raw number of signals depends mostly on
the tool measuring it: Mouseflow records many more than GA4 lets us derive. All three numbers can be
tuned per site in `taxonomy.yaml`:

```yaml
feeling: {struggle_at: 1.0, band: 1.25, floor: 0.02}
```

## Evidence markers and the Assumptions tab

Every interpreted element carries a marker: **Measured** (counted), **Derived** (calculated by a
documented rule), **Assumed** (our interpretation), **Validated** (an assumption confirmed by
direct evidence, e.g. survey answers) or **Google estimate**, plus a three-step confidence meter.
Hovering shows why, how to check it with real people, and which connector would make it more certain.

Confidence comes from evidence strength (sample size, share showing the signal, fit, how specific
the signal is). Job roles inferred from reading behaviour are capped at medium unless the content
is unambiguous (careers, purchase-order upload); motivations and causes are capped too. The
**Assumptions** tab lists every interpretation, least certain first.

## Persona continuity, daily sync and drafted hypotheses

- **Continuity.** Each recalculation regroups visitors from scratch, then matches every group to
  the persona registry by its content and role mix (`uxa/analysis/continuity.py`). Personas keep a
  stable key (`pk…`), their name and a history of their share per snapshot. New groups are flagged
  as **emerging**, disappeared ones as **faded**. On a fresh database the history is seeded from
  earlier dates (6, 4 and 2 weeks back). The demo includes a group that only appears in the last
  ~3 weeks (organoid researchers, mostly referred by AI assistants) to show this.
- **Daily sync.** A background job runs once a day at `UXA_SYNC_TIME` (default `06:30`, local
  time). With `GA4_BQ_PROJECT` and `GA4_BQ_DATASET` set it pulls the last 3 days from the GA4
  BigQuery export (visits are upserted, so overlaps are harmless); without them it refreshes the
  demo data. "Sync now" on the Connectors page runs it on demand. Turn the built-in schedule off
  with `UXA_DAILY_SYNC=0` if you prefer cron (`python -m uxa sync --source ga4`).
- **Drafted hypotheses.** Every unexplained group gets a draft: by rules by default, or by Claude
  when you opt in: an admin pastes a Claude API key under **Studio & Admin › Connectors › AI
  with Claude** (stored encrypted, shown only as its last 4 characters, with *Test key* and *Remove*),
  or the server sets `ANTHROPIC_API_KEY` and `UXA_AI_DRAFTS=1`. A key saved in the app wins over the
  variable. The drafter only sees the group's aggregated, k-anonymous profile, shown in
  the app under "What the drafter saw". Claude requests use `claude-opus-5-5` with structured JSON
  output and Anthropic's server-side fallback on refusals; any failure falls back to the rule draft.
  You can accept a draft (it becomes a hypothesis the data is tested against), draft again, or
  download it as YAML for `personas.yaml`. Accepted drafts stay **low confidence**: they were written
  from the same group's data, so their fit is circular until people confirm them.
- **Weekly briefing.** With Claude on, the Overview starts with a short read of the last 7 days
  against the 7 before: a headline, what changed, likely reasons and next steps for UX, marketing and
  product, each linked to the page with the numbers. Written by `claude-sonnet-5-5` from the same
  aggregated numbers as the Overview, once per ISO week by the daily sync, or on demand by editors
  ("Write again"). About 5 cents a briefing; the last 12 weeks are kept per site (`GET /api/briefing`).
  With an older export (no visits in the last 7 days) it covers the newest 7 days that have data and
  says so on the card.
- **User stories from pains.** In the Backlog, editors can let Claude Sonnet 5.5 draft a user story
  for any pain: story, likely cause, what to check first, acceptance criteria, success measure with
  baseline and target. It uses only that pain's aggregated numbers for the period on screen, so it
  works with any export, old or new. About 2 cents a story; the newest draft per pain is kept
  (`GET/POST /api/backlog/stories`). "Copy story" puts it on the clipboard for Jira or Azure DevOps.
- **AI usage and budget.** Every Claude call goes through `uxa/ai_service.py`: it is logged with its
  tokens and cost in USD (never the prompt or the answer), and each site has a monthly budget
  (default `UXA_AI_BUDGET_USD`, else 20 USD) after which its AI features pause until the next month.
  Admins see this month's use per site and feature, and set the budget, in Connectors › AI with Claude.

## Connectors

The **Connectors** tab lists every source with what it adds, how it helps and which assumptions it
makes more certain. Implemented ones can be tried with **demo data**: the whole analysis is rebuilt
as if the source were connected.

| Connector | Status | Adds |
|---|---|---|
| Google Analytics 4 (BigQuery export) | connected (demo) | behaviour: the basis for everything |
| GA4 demographics (Google Signals) | connected (demo) | age and gender, site-wide and estimated per persona |
| Your persona sedcards | upload | your team's personas, checked against the data |
| Mouseflow | demo available | rage and dead clicks, errors: measured pains, more reliable journey feelings |
| Company lookup (IP intelligence) | demo available | organisations, industries, buying committees |
| On-site micro-survey | demo available | self-reported roles: turns persona assumptions into validated ones |
| Search Console, CRM, webshop/ERP, support tickets | planned | intent before arrival, lead roles, orders, pains in customers' words |
| File import | available | Matomo, Piwik PRO, Hotjar, Amplitude, warehouse exports |

## What you get

Two areas. **Insights** has 7 destinations in the navigation rail: *Overview*, *Trends & impact*
(metric trends, release and campaign impact), *Traffic* (pages, channels and campaigns, organisations
once company lookup is connected), *Personas*, *Journeys*, *Jobs to be done* and *Pains & backlog*,
plus *Trust & GDPR* (assumptions, privacy) at its foot for every role. Views a destination bundles are
tabs under its headline; on phones a bottom bar holds Overview, Personas, Jobs and Pains, and *More*
opens the rest. **Studio & Admin** (`/admin`, for editors and admins, opened from the top bar) has its
own navigation: *Setup health* (every open setup task in one list), the *Measurement studio* (jobs,
goals, page mapping, personas, releases), *Data & operations* (connectors, alerts) and *Governance & access* (sites,
users). The old setup URLs (`/connectors`, `/jtbd-setup/<id>`, ...) redirect to `/admin/...`.

- **One period for every number.** The period chip under each page headline picks the last 7, 30
  or 90 days, this month, a past month or a custom range (default: the last 30 days). Every number
  on the page is for that period and is compared with the same number of days right before it.
  Each metric has one definition everywhere: the *key conversion rate* is the share of visitors
  who reached a key conversion; *task success* is the share of (visitor, task) pairs where the
  visitor succeeded at least once.
- **Download and print.** Every insight page has a download menu: the tables behind the page as
  CSV (semicolons for German spreadsheets) for the chosen period and persona, or a print view.
- **Marketing**: channels, campaigns (`utm_campaign`), landing pages and referring sites with
  visitors, the share that reached a goal in the same visit, single-page visits, pages per visit
  and which personas they bring. Editors log campaigns and releases there; they are marked on
  every trend chart.

- **One persona focus for the whole app.** Pick a persona in the bar under the tabs and every tab
  shows that persona's data: KPIs, insights, journey map, jobs, pains, needs and trends.
- **Trends**: weekly charts with logged releases and campaigns; last 30 days vs the 30 before;
  persona, pain, search, channel and task movement. Pains are measured against the visitors who
  saw the page. An event is linked to a change only if splitting the series at the event gives a
  significant (two-proportion z-test, |z| >= 3) and large (1.5x) step.
- **Journey map**: one column per stage with reach, activities, feeling, main problem, next step.
- **Pains**: each pain shows the key conversions it likely costs (visitors with the pain who were on
  the page, in the search or in the task converted less often than those without; affected ×
  the difference, when both groups have at least k visitors: a correlation, not proof). Editors set
  a status per pain (open, in progress, fixed, verified); it stays across periods and goes into the
  CSV. **Why? See recordings** looks up Mouseflow recordings of that pain live (same page, and the
  Mouseflow tag for click signals) and links to them in Mouseflow; nothing is stored.
- **Pages**: every page with visitors, entries, exit rate, median time on page, the share who
  struggled there (and how) and the share who reached a goal later in the visit. Chips narrow it to
  a device, country, channel, or first or return visits, and the persona chip works as everywhere.
  Pages and segment values under k visitors are left out.
- **Jobs to be done**: job statements, opportunity scores, success drivers, drop-off pages.
  Opportunity follows Ulwick: importance + max(importance − satisfaction, 0), where satisfaction
  is 10 × task success and importance is the team's 1–10 rating per job (Studio › Jobs, or
  `importance:` in `taxonomy.yaml`; unrated jobs count as 5). Traffic does not change the score.
  An attempt that ends in another goal (for example a quote request while looking for a reagent)
  is not counted as a drop-off.

API: everything in the UI is JSON at `/api/analysis` and per section (`/api/personas`,
`/api/assumptions`, `/api/connectors`, `/api/trends`, `/api/marketing`, ...); OpenAPI docs at `/docs`.
Add `?period=7d|30d|90d|month|month:2026-11` or `?from=2026-11-01&to=2026-11-30` for another
period. CSV: `/api/export/<section>.csv?period=…&persona=…&sep=;`.

## Alerts

Studio › Alerts (admins): after the daily sync the app compares the last 7 days with the 7 days before
and reports a new pain, a task whose success fell by at least N points (default 10, with 20+ visitors
starting it), and pages with new or doubled 404s or errors. Each finding is sent once (not repeated
within 7 days), by e-mail and/or to a Microsoft Teams channel, with cohort numbers only. "Check now"
runs the rules on demand, "Send a test" checks the channels.

| Variable | |
|---|---|
| `UXA_TEAMS_WEBHOOK` | In Teams: the channel's Workflows → "Post to a channel when a webhook request is received"; the address it shows |
| `UXA_SMTP_HOST`, `UXA_SMTP_FROM` | Mail server and sender; `UXA_SMTP_PORT` (587, STARTTLS; 465 for SSL), `UXA_SMTP_USER`, `UXA_SMTP_PASSWORD` if needed |
| `UXA_PUBLIC_URL` | The app's address for links in alerts (on Railway, `RAILWAY_PUBLIC_DOMAIN` is used by default) |

Some hosts block outgoing mail ports on small plans; Teams works over HTTPS everywhere.

## Linking Mouseflow with GA4

Mouseflow recordings join their GA4 visit through the GA client id. Set it as the Mouseflow variable
`ga_client_id` on the site: Studio › Connectors › Mouseflow › Link with Google Analytics has the code
(a Google Tag Manager Custom HTML tag, fired with the same consent condition as Mouseflow) and shows,
after each pull, how many recordings carried the id and how many were joined to a GA4 visit. Joining
needs GA4 visits in the app (BigQuery export or an uploaded GA4 export).

## Several sites

One app can analyse several websites. Each site has its own data (a separate database,
`uxa-<site>.sqlite`, next to the others), its own setup (connectors, goals, page mapping, tasks,
personas) and its own audit log. The site name in the top bar switches between them; admins manage
them in **Studio › Sites**.

- **Where sites come from.** `config/sites/<id>/` ships with the app (Miltenyi Biotec, the default
  site, set by `UXA_SITE`). Sites added in the app live in `<data folder>/sites/<id>/`, so on Railway
  they sit on the same volume as the databases (`UXA_DATA_DIR` overrides the folder).
- **Existing data stays where it is.** The default site keeps `uxa-miltenyi.sqlite`, and the accounts
  stay in it too: they are shared by all sites. Nothing is migrated or copied.
- **Live sources per site.** The Mouseflow e-mail and API key and the Google credentials are server
  variables shared by all sites. Which Mouseflow website and which GA4 BigQuery dataset belong to a
  site is set per site in Studio › Sites. The default site also takes `MOUSEFLOW_WEBSITE_ID` and
  `GA4_BQ_DATASET` from the server, as before. Sites without demo data start empty until you upload an
  export or a live source syncs.
- **Access per site.** Under Studio › Users an account can be limited to some sites, with a role per
  site (never more than its own role). It doesn't see the other sites at all. Admins always have
  every site.
- **Adding a site (Studio › Sites › Add site).** Enter the name, domain and sitemap. The server reads
  the sitemap (an index and gzip work too; or paste a page list), then gives you one commented YAML
  template (`uxa/site_setup.py`, also at `/api/sites/template`) and a prompt with the site's page
  list. Paste the prompt into Claude, Gemini or ChatGPT: the app itself makes no AI calls. Paste or
  upload the answer; the app checks it, explains mistakes in plain words, shows how many pages each
  topic matches and which pages get no topic, and starts the site once the file passes. The file is
  split into the site's `taxonomy.yaml` and `personas.yaml`.
- **Editing later.** Every site, Miltenyi included, can download its setup file, change it and upload
  a new version. Every version is kept and can be used again. A shipped site's changed setup is kept in
  the data folder; the shipped files stay untouched. Once visits come in, "Pages without a topic" lists
  visited and sitemap pages no rule covers and gives a follow-up prompt that asks the AI to add rules.
- **API.** Every route works on the site the request is about: the `X-UXA-Site` header, the `site`
  query parameter or the `uxa_site` cookie, in that order (default: the default site). A link with
  `?site=<id>` opens that site and keeps it chosen.

## Accounts and roles

Sign-in is on as soon as there is one account. Three roles, each including the one before:

- **Viewer** reads every insight.
- **Editor** also changes goals, page mapping and tasks, logs campaigns and releases, and
  accepts drafted personas.
- **Admin** also manages connectors, uploads, privacy requests and the users (Studio › Users).

Create the first admin with `UXA_ADMIN_EMAIL` and `UXA_ADMIN_PASSWORD` (checked at every start,
so this account always gets in), or with `python -m uxa user add --email you@example.com --role admin`.
Admins add everyone else in the app and pass on the first password themselves; people change it in
the account menu. Passwords are stored as scrypt hashes; the session cookie is HttpOnly, SameSite=Lax
and signed. Changing a password or turning an account off signs it out everywhere. After 5 wrong
passwords for one address or one client, sign-in pauses for 15 minutes. Sign-ins, changes and
downloads are written to the audit log with the account that did them.

Accounts are stored in the app's database. If the database is rebuilt on every deploy (Railway
without a volume), keep them in a variable instead: Studio › Users › **Copy accounts** copies all
accounts (with scrypt hashes, never passwords) as one line; paste it as `UXA_USERS` in the host's
variables and copy again after each change. At start the app adds the accounts from `UXA_USERS`
that its database doesn't have. With a Railway volume attached, the database goes there
automatically and nothing needs copying.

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
| **GA4 → BigQuery export** | Event-level journeys, tasks, searches, conversions; Consent Mode state per event | Link BigQuery in GA4 admin (daily export), then `GA4_BQ_PROJECT`, `GA4_BQ_DATASET` and `GA4_BQ_CREDENTIALS_JSON` (key of a service account with BigQuery Data Viewer on the dataset and BigQuery Job User on the project; on a laptop `GOOGLE_APPLICATION_CREDENTIALS` works too), then Sync now or `python -m uxa sync --source ga4` |
| **GA4 Data API** | Google's own aggregated gender/age/interest reports (needs Google Signals) | `GA4DemographicsConnector(property_id)`, `pip install google-analytics-data` |
| **Mouseflow** | Friction signals: rage/dead clicks, u-turns, form analytics, friction score | Set `MOUSEFLOW_EMAIL` (account e-mail), `MOUSEFLOW_API_KEY`, `MOUSEFLOW_WEBSITE_ID` (id or domain) and `MOUSEFLOW_REGION=eu` on the server. The daily sync then pulls it; **Connectors → Mouseflow** has *Test connection* and *Pull now*. CLI: `python -m uxa sync --source mouseflow` |
| **Anything else** (Matomo, Piwik PRO, Hotjar, Amplitude, server logs, your warehouse) | Event-level data in a simple schema | Export to JSONL/CSV as described in `uxa/connectors/file.py`, then `python -m uxa sync --source file --path events.jsonl` |
| **First-party collector** | Events, consent and optional micro-survey answers straight from your site. The only source that enables company lookup, because GA4 and Mouseflow don't expose IPs. | `POST /api/collect` from your site after the CMP grants consent. Set `IPINFO_TOKEN` for company lookup. |

The GA4 connector hasn't been run against a live account in this repo yet; the demo and file
connectors have. The Mouseflow field mapping and tag names were checked against a real EU account.

**How the Mouseflow live API works**
- Only the recordings list is read (it already has page views, tags and friction). By default every
  recording is pulled, 1,000 per call, so a day with 8,000 recordings costs 8 calls. Set
  `MOUSEFLOW_PER_DAY` to a number to pull only a sample of that many per day instead (one call per
  day, from a random, reproducible block of the day). Per-recording detail calls aren't needed;
  Mouseflow limits them to about 40 per 2 minutes.
- The first pull loads the last `MOUSEFLOW_BACKFILL_DAYS` (default 65), later pulls the last 2 days.
  Pulls are idempotent: the same recording never counts twice, also when you uploaded it before.
- A run stops after `MOUSEFLOW_MAX_CALLS_PER_RUN` calls (default 1,000), and never uses the last
  1,000 calls of the monthly quota. Days it couldn't finish are loaded by the next pulls. Rate limits
  are retried with back-off. The connector card shows how many of the recordings Mouseflow reports
  were pulled, and the calls used this month against the 75,000 quota.
- Mouseflow itself records only the share of visits your plan's recording rate allows.
- IP address, city, region, coordinates, user agent and replay links are dropped as soon as a
  recording arrives. Nothing from Mouseflow is stored that identifies a person.
- The server must reach `api-eu.mouseflow.com` (or `api-us`). *Test connection* shows a clear error
  if it can't. Once configured, real recordings replace the demo data, like an upload does.

### Adapting to your site: `config/sites/<site>/`

This is the one file you have to make your own. It maps URL patterns to **topics, journey stages,
role evidence and needs**, and defines **goals** and **jobs** (the job
statement, start pages and the goals that finish it; the older `tasks:` form is still read). Start with your top 30 page templates; anything unmapped is still counted,
just not interpreted.

### Configuration

Put local settings and secrets in a `.env` file in the project folder (copy `.env.example`).
It is ignored by Git and read at startup; variables already set in your shell take precedence.
Never commit API keys.

| Variable | Default | |
|---|---|---|
| `UXA_PSEUDONYM_SECRET` | dev secret (warning shown) | **Required in production**, ≥ 16 chars, keep it out of the analytics DB |
| `UXA_PSEUDONYM_ROTATION` | `quarterly` | `monthly` / `quarterly` / `yearly` / `none` |
| `UXA_K_ANON` | `5` | Minimum cohort size for any reported cell |
| `UXA_RETENTION_DAYS` | `395` | |
| `UXA_ADMIN_TOKEN` | unset (open, dev only) | Bearer token for sync, DSAR and audit endpoints (acts as admin) |
| `UXA_ADMIN_EMAIL`, `UXA_ADMIN_PASSWORD` | unset | First admin account; turns sign-in on |
| `UXA_USERS` | unset | Accounts copied from Studio › Users, for hosts without a volume |
| `UXA_SESSION_SECRET` | derived from the pseudonym secret | Key that signs the session cookie |
| `UXA_ENCRYPTION_KEY` | derived from the pseudonym secret | Key that encrypts the Claude API key saved in Connectors. If it (or the pseudonym secret) changes, save the Claude key again |
| `UXA_AI_BUDGET_USD` | `20` | Default monthly Claude budget per site in USD; admins can change it in Connectors › AI with Claude |
| `UXA_SESSION_DAYS` | `7` | How long a sign-in lasts |
| `UXA_DEMO` | `1` | Load synthetic data when the store is empty |
| `UXA_TRUST_PROXY` | `0` | Read the client IP from `X-Forwarded-For`; enable only behind your own proxy |
| `IPINFO_TOKEN` | unset | Company lookup (plan must include company data) |

## Design: Material 3 Expressive

The dashboard is a full [Material Design 3](https://m3.material.io) app, including the M3 Expressive
update, on design tokens rather than one-off values.

**App shell (`frontend/`)**: Vite, TypeScript and Lit, with components from Google's
[Material Web](https://github.com/material-components/material-web) and own Lit components for the
Expressive parts it lacks. It builds into `uxa/web/app/`, which is committed, so the server and the
Railway deploy never need Node:

```bash
cd frontend && npm install && npm run build     # or: npm run watch while working on it
```

- Adaptive navigation by M3 window size class: modal navigation rail under 600 px, collapsed rail
  (96 dp) up to 1199 px, expanded rail with grouped sections from 1200 px (collapsible).
- Real URLs for every section, with the persona focus in the URL: `/trends?persona=charlie`,
  `/personas/charlie`. Back and forward work, links can be shared.
- The persona focus is a filter chip in a filter row directly under each page headline, next to the
  page's own filters (dropdown chips like Google Drive); the Personas page keeps its list-detail.
- Theme settings in the top app bar: six color themes generated from the brand colors with Material
  Color Utilities (the Theme Builder engine; Brand is violet #3c1192 with orange #ff7d00, plus Blue,
  Teal, Magenta, Orange and Lime), system, light or dark, and the three M3 contrast levels.
  Regenerate with `node tools/m3/generate-tokens.mjs`.
- Journey map: one column per stage with reach bars, a mood curve tinted above and below neutral, the
  main problem per stage, and where visitors go next; stage cards on phones.
- Jobs to be done: an opportunity landscape with the three zones (underserved, appropriately served,
  overserved), bubbles sized by visitors and colored by job dimension, numbered like the list.
- Every section is a Lit view in `frontend/src/views` on M3 canonical layouts (feed, list-detail,
  supporting pane): cards, lists, filter and assist chips, tabs, banners, buttons. State, navigation, data loading
  and uploads live in the typed store `frontend/src/state.ts`, which reaches the views through `window.uxa`;
  `uxa/web/app.js` only holds the chart and evidence helpers (`window.uxa.h`).
- Dialogs confirm steps that remove or replace data, and snackbars report finished actions (`window.uxaUI`).
- Motion: fade through between sections, and a container transform from a persona in the list to its
  detail (View Transitions API, where the browser has it).
- Accessibility: WCAG 2.2 AA checked with axe on every section in light and dark and at phone and desktop
  width; a skip link, one `h1` per section with focus moved to it on navigation, and keyboard access
  to every evidence marker and chart point.

End-to-end tests (Playwright, against the real server and demo data; they start `python -m uxa serve`
on port 8765 unless it already runs):

```bash
cd frontend && npm run e2e              # every section, navigation, dialogs, axe, app shell screenshots
npm run e2e:update                      # after an intended change to the app shell's look
```

**Tokens and assets (`tools/m3/`)**: `npm run tokens` writes `uxa/web/m3-tokens.css` (all color roles for
light and dark in three contrast levels from one seed, dynamic color spec 2025; shape, type, elevation,
state layers, and the expressive spring motion as CSS `linear()` easings) and `m3-shapes.js`;
`npm run icons` writes `uxa/web/icons.js` (Material Symbols Rounded as inline SVG; code and config use
short names such as `flask-conical`, mapped in `generate-icons.mjs`).

- Each persona group has its own expressive shape (cookie, clover, triangle, pentagon) on its avatars and
  swatch, so groups differ by shape as well as color.
- Chart colors stay a hand-picked categorical palette: M3 has no categorical palette for data visualisation.
- Typeface: Roboto Flex, bundled locally (no request to Google). Motion respects `prefers-reduced-motion`.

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

## Uploading exports instead of connecting live

Connectors whose tool can export data take a file on the Connectors tab (button "Upload export",
with export steps under "How to export"). Parsing is in `uxa/connectors/uploads.py`.

| Connector | File |
|---|---|
| GA4 (BigQuery export) | `events_*` rows as JSONL/JSON/CSV (optionally `.gz`), raw (nested `event_params`) or flattened; a slim export may fill session fields on the first event only |
| GA4 demographics | CSV downloaded from the GA4 Demographic details report (one file per dimension) or an exploration with Page path |
| Mouseflow | Recordings as JSON (API) or CSV with one row per page view |
| On-site survey | CSV/JSON with `ga_client_id`, `submitted_at` and the answers |
| Other analytics tools | Event-level CSV/JSONL (see `uxa/connectors/file.py`) |

Company lookup has no upload: it needs the IP address at the moment of the visit.

- The first file with visits replaces the demo data, so synthetic and real visitors never mix.
  "Back to demo data" removes all uploads.
- Mouseflow recordings and survey answers are joined to the matching GA4 visit through the GA client
  id (the `_ga` cookie value, GA4's `user_pseudo_id`), using the same keyed pseudonym as the visit.
  Upload the GA4 export first. Mouseflow recordings without a match are added as separate visits.
- GA4 exports too large to upload (up to several GB) can be imported from a Google Drive link shared as “Anyone with the link”: Connectors → GA4 → Import. The server streams the file without saving it, skips events it doesn't use and keeps a random sample of whole visitors (`UXA_GA4_MAX_SESSIONS`, default 30,000). A 930 MB export took about a minute and 0.6 GB of memory. `tools/ga4/slim_export.sql` makes a small file in BigQuery instead.
- Uploads go through the same consent check, scrubbing and pseudonymisation as live data. Before
  uploading real data, set `UXA_PSEUDONYM_SECRET`. Files up to `UXA_MAX_UPLOAD_MB` (default 200).
- The nightly sync leaves uploaded data alone unless a live GA4 BigQuery connection is configured.

## Deploying to Railway (password-protected)

The repo includes `railway.json` (start command and health check) and a `Procfile`.

1. In Railway: New Project → Deploy from GitHub repo → this repo (branch `main`).
2. Under **Variables**, add `UXA_ADMIN_EMAIL` and `UXA_ADMIN_PASSWORD` for the first admin. Without a
   volume, also add `UXA_USERS` once you have added accounts (Studio › Users › Copy accounts). (The older `UXA_SITE_PASSWORD`, one
   shared password asked by the browser, still works and is skipped once accounts exist.)
3. Under **Settings → Networking**, click **Generate Domain**.

The first start builds the demo data (about 30 s). Don't set `UXA_ADMIN_TOKEN` together with the
site password: both use the same login header. `/api/collect` and `/healthz` stay reachable without
the password. Data lives in SQLite inside the container and is rebuilt on each deploy, so uploaded
files are lost on redeploy. To keep them, add a Railway volume (for example at `/data`); the app
then stores its database there automatically (or set `UXA_DB=/data/uxa.sqlite`).
