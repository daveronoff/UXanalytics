# Handover: JTBD, RBAC, discovery and Setup UX (Packages 1 to 4)

Written 2026-12-17 so the work can continue in another tool. **Nothing is committed yet:** every change below is in the working tree.

## 1. Status

| Package | Scope | Status |
|---|---|---|
| 1 | First-class JTBD model, settings fixes, strict RBAC | Done. Full pytest suite was green. |
| 2 | Event/page discovery catalog, `<uxa-autocomplete>` component | Done. 197 tests passed, `tsc --noEmit` and `vite build` exit 0. |
| 3 | Setup UX: new Setup › Jobs view (`jtbd-setup`), autocomplete in Goals, Page mapping and Tasks | Done (Claude Code, 2026-12-17), uncommitted. 200 tests pass; build green. E2E: 12 failures, all in the shared nav rail (contrast), Overview (aria) and the outdated `shell.png` snapshot, not in the Setup views. |
| 4 | Viewer UX polish (clickable bubbles, readable page names, Pages filters) | Done (Claude Code, 2026-12-17), uncommitted. 202 tests pass; build green; E2E only the known failures. |

Playwright E2E (`npm run e2e`) has **not** been run after Packages 1 and 2.

## 2. Environment gotchas (read first)

- **There's no `python` on PATH.** The repo's old `~/UXanalytics/.venv` is Python 3.9 and fails (`dataclass(slots=True)`). A working Python 3.12 venv was created at `/tmp/uxa-venv`. It's temporary and may be gone. To recreate it:
  ```bash
  /opt/homebrew/bin/python3.12 -m venv /tmp/uxa-venv
  /tmp/uxa-venv/bin/pip install -r requirements-dev.txt
  /tmp/uxa-venv/bin/python -m pytest          # about 3.5 minutes, 197 tests
  ```
- **The default Node (nvm v18.19.1) can't run the Vite build** (`styleText` error from rolldown). Use Node 22:
  ```bash
  cd frontend
  /Users/davidli/.nvm/versions/node/v22.23.5/bin/node node_modules/.bin/tsc --noEmit
  /Users/davidli/.nvm/versions/node/v22.23.5/bin/node node_modules/.bin/vite build
  ```
  You can also run `nvm use 22` and then `npm run build`.
- **The Playwright config starts `python -m uxa serve`.** That fails without `python` on PATH. Either put the venv first on PATH (`export PATH=/tmp/uxa-venv/bin:$PATH`) or start the server yourself on port 8765 (`reuseExistingServer: true`).
- **Built frontend output is committed** (`uxa/web/app/`), so rebuild after any `frontend/src` change.
- **Repo rules:** see `.antigravity/rules.md`. Don't read paths listed in `.antigravityignore` (`node_modules`, `uxa/web/app/`, `data/`, and others). Keep files under about 300 lines and split helpers out.
- **Skills:** `ui-ux-pro-max` and `impeccable` are in `.agents/skills/`. `frontend-design` and `improve-ui` are in `~/.gemini/config/skills/`. Claude Code won't find these automatically, so point it at the `SKILL.md` paths.

## 3. What changed

### Package 1: JTBD model and RBAC
- **New `uxa/jtbd.py`** (249 lines) contains:
  - `JobDef` and `hydrate_jobs`. Jobs come from `jobs:` if present; otherwise each task becomes one job, with roles taken from `roles.<r>.tasks`.
  - `clean_jobs`, `clean_situations` and `parse_importance`.
  - `merge_jobs`, which merges overrides by id, syncs the job's roles into `roles.<r>.tasks`, and writes 1:1 job edits back into the task's `importance` and `job` fields.
  - `cascade_goal_renames`, `job_stats` (Ulwick opportunity across 1:N tasks; a visitor succeeds if any linked task succeeds) and `jtbd_view`.
- **`uxa/taxonomy.py`:** adds `self.jobs` and `self.job_ids`. Validation covers job dimension, roles and task ids, and runs Art. 9 tag checks on job text and situations.
- **`uxa/site_settings.py`:**
  - `custom_pages` accept optional `roles` and `needs`. When they're left out, they're inherited from a site rule with the same pattern.
  - `goal_pages` get an `id`.
  - The task `job.dimension` is validated and kept.
  - New `jobs` and `situations` override keys.
- **`uxa/engine_settings.py`:** a goal-page rename now cascades into tasks' `success_goals`. Adds `jtbd_settings()` and `catalog_settings()`.
- **`uxa/engine.py` and `engine_helpers.py`:** `analyze()` now returns `jobs` and `tracker`. Personas and groups get `jtbd` (a list of job-stat dicts). **`personas[].jobs` stays `list[str]`**, because `export.py`, `share.py` and `personas.ts` depend on it.
- **`uxa/analysis/trends.py`:** each goal in `trends.periods.current.goals[]` now has `completes_tasks: [{id, label}]`.
- **`uxa/api.py`:** adds `/api/jobs`. `/api/jtbd` is now built from jobs and adds `id` and `task_ids`; existing keys are unchanged.
- **`uxa/routers/settings.py`:**
  - All `GET` and `PUT` routes under `/api/settings/{goals,pages,pages/test,tasks,jtbd,catalog}` need **editor**.
  - `GET /api/settings/tracker` needs **admin**.
  - With no accounts configured (local dev mode), all of these stay open.
- **Frontend:**
  - `conversions.ts` no longer calls `/api/settings/tasks`; it reads `completes_tasks` instead.
  - `backlog.ts` reads `data.tracker` instead of calling the API.
  - `conversions.ts`, `jobs.ts` and `task-detail.ts` hide setup buttons and links unless `legacy()?.can("editor")` is true.
- **Tests:** `tests/test_jtbd_and_rbac.py` (5 tests).

### Package 2: discovery catalog and autocomplete
- **New `uxa/discovery.py`** (194 lines) has a catalog in kv `discovery_catalog`:
  - **What's indexed:** `Engine.ingest()` indexes page paths (normalised), the top three page titles, conversion events (`conversion:<goal>`) and interaction specs.
  - **Raw event names:** names your mapping doesn't cover come from GA4 (BigQuery or upload) and file imports, stored only as aggregate counts of valid `[\w.\-:]{1,80}` names.
  - **Lazy backfill:** if the catalog is missing, it's rebuilt from stored sessions. `Store.clear()` deletes it.
  - **k-anonymity:** sitemap (`paths.json`) and taxonomy entries always appear. Visitor-sourced URLs appear only once at least `k_anon` distinct visitors have been seen; any count below `k_anon` is returned as `null`.
- **Hooks:** `connectors/ga4.py` (`raw_events`, `rows_to_sessions(unmapped_events=)`), `connectors/uploads.py` (`ga4_sessions` stats, `file_sessions(stats=)`), `connectors/file.py` (`raw_events`), `engine.py` (`ingest` and `sync`) and `engine_sync.py` (`upload`).
- **New `frontend/src/components/uxa-autocomplete.ts`** (288 lines). It isn't used by any view yet; Package 3 wires it in. API:
  - Properties: `mode="single"|"multi"`, `.value`, `.values`, `.options: AutocompleteOption[]`, `label`, `placeholder`, `helper`, `allow-custom`, `custom-label` and `.validate(v) => string|null`.
  - It fires a `change` event whose `detail` is a string (single) or `string[]` (multi).
  - `AutocompleteOption` is `{value, label?, title?, badge?, count?, keywords?}`.
  - It also exports `rankOptions()`.
  - Accessibility: ARIA 1.2 combobox, arrow keys, Enter, Escape, Backspace removes the last chip, and 44 px targets.
- **Tests:** `tests/test_discovery_catalog.py` (5 tests).

## 4. API shapes Package 3 needs

```text
GET /api/settings/jtbd  (editor)
  { jobs: [{ id, label, situation, motivation, outcome, dimension, importance|null,
             roles: [roleKey], task_ids: [taskId], source, in_file,
             visitors|null, satisfaction|null, opportunity|null }],
    roles: [{ id, label }], tasks: [{ id, label }],
    dimensions: ["functional","emotional","social"], situations: { channel: sentence },
    customised: bool, k }
PUT /api/settings/jtbd  { jobs?: [...] | null, situations?: {...} | null }  -> same shape
  Job id: [a-z0-9_]{1,60}; importance 1-10 or null; unknown roles/tasks/dimension -> 400.

GET /api/settings/catalog  (editor)
  { events: [{ name, event_name, kind: "goal"|"interaction"|"raw", source, configured,
               visitors|null, hits|null }],
    pages:  [{ path, title, name, topic|null, stage|null, mapped, source: "visited"|"sitemap",
               visitors|null }],
    topics: [...], goals: [...], stages: [...], k }

GET /api/settings/pages -> rules[] now include roles {} and needs [].
GET /api/settings/goals -> goal_pages[] now include id.
```

Suggested badge labels for autocomplete options:

| Catalog entry | Badge |
|---|---|
| `kind: "goal"` | Goal event |
| `kind: "interaction"` | Interaction |
| `kind: "raw"` from GA4 | Seen in GA4 |
| page with `mapped: true` | Mapped page |
| page with `mapped: false` | Unmapped |
| page with `source: "sitemap"` | Sitemap |

## 5. Known gaps and decisions for Package 3

1. **You can't delete a job.** `merge_jobs` merges by id, so removing a custom job means resetting everything (`jobs: null`). To support deletion, add a delete list or treat a sent `jobs` list as authoritative for custom jobs, and add a test.
2. **Testing draft rules in Page mapping:** JS `RegExp` differs from Python `re`. The locale prefix uses `(?i:...)`, which JS doesn't support. Recommended: add `POST /api/settings/pages/test` taking `{url, custom_pages}`, built on `site_settings.build()` without saving, so draft rules are checked server-side with Python semantics.
3. **Live matched-page counts:** compute them client-side against `catalog.pages` inside try/catch, and show "can't preview" if JS can't compile the pattern.
4. **Routing for `jtbd-setup` touches five places:**
   - `frontend/src/nav.ts`: put it first under Measurement; `SETUP_TABS` picks it up automatically.
   - `frontend/src/views/index.ts`: add the loader and the tag.
   - `uxa/schemas.py`: add it to `UI_SECTIONS`.
   - `uxa/api.py`: `section_item` allows `("jobs","tasks-setup","sites")` and needs `"jtbd-setup"` added. It's in `api.py`, not `schemas.py`.
   - `uxa/web/app.js`: add `TAB_ROLE["jtbd-setup"]="editor"` and add it to `UNSCOPED_TABS`.
   - Also add it to the `SECTIONS` list in `frontend/e2e/app.spec.ts`.
5. **Fetch the catalog once and cache it** in a small helper such as `frontend/src/views/catalog.ts`, and only for editors and admins (viewers get 403). Keep `SettingsView` (`settings-ui.ts`) small.
6. **`task-setup.ts` has no Dimension selector yet.** The backend now keeps the value, so add the selector next to the "When / I want to / so I can" fields.
7. **The catalog stores paths normalised at ingest time.** Changing `locale_prefix` later doesn't re-key it; clearing kv `discovery_catalog` forces a rebuild.

## 6. Package 3 plan

- **`frontend/src/views/jtbd-setup.ts`** (new; split card rendering into `jtbd-setup-card.ts` if it goes over about 280 lines). `<uxa-jtbd-setup>` extends `SettingsView`, `url = "/api/settings/jtbd"`.
  - A quick-rate table: one row per job with an importance stepper (1 to 10) and a Functional / Emotional / Social segmented control, so nothing needs expanding.
  - A card per job with the label, the When / I want to / so I can fields, dimension, importance, role chips (multi-select from `roles`) and linked task chips (`<uxa-autocomplete mode="multi">` over `tasks`).
  - A link to open each task in `/tasks-setup/<id>`, plus a "Create task for this job" link.
  - Situations per channel can go in an optional collapsed section.
  - Save sends `PUT {jobs, situations}`. Reset sends `{jobs: null, situations: null}`.
- **`goals.ts`:**
  - The event adder becomes a single-mode autocomplete over `catalog.events`; options use `event_name`, and the conversion and raw entries are what matter here.
  - The page-goal pattern becomes a single-mode autocomplete over `catalog.pages`, with a match-mode pill: Contains (`text`), Starts with (`^/path`), Exact (`^/path$`) or Regex.
  - Show a live matched-pages badge next to each pattern.
  - Warn inline when renaming or removing a goal that tasks use. Get this from `/api/settings/tasks` `success_goals`; editors are allowed to call it.
- **`page-mapping.ts`:**
  - Use autocomplete for the tester, the rule pattern and the topic (topics come from `catalog.topics`).
  - Test draft rules before saving, as in gap 2.
  - Add Move up / Move down buttons to Your rules.
  - When mapping an unmapped page, offer an Exact page / Section prefix toggle.
  - Add an Override button on site rules that copies `{pattern, topic, stage, roles, needs}` into Your rules.
- **`task-setup.ts`:**
  - Start pages, success pages and success events become multi-mode autocompletes. Events use the spec form, for example `conversion:po_upload` and `copy:sku`.
  - Step patterns use single-mode autocomplete.
  - Add matched-page badges, the Dimension selector, and a parent job chip linking to `/jtbd-setup/<jobId>`. Find the parent job from the jtbd settings `task_ids`.
- **Tests:**
  - Python tests for any new endpoint (the draft page test, job deletion if added).
  - Add `/jtbd-setup` to the E2E sections so axe runs on it.
- **Verify:**
  - `vite build`
  - the full pytest suite
  - `npm run e2e` with `python` on PATH; update shell snapshots only for intended changes
  - run `impeccable` critique and audit on the four Setup views before calling Package 3 done

## 7. Package 4 (after Package 3)

1. **Opportunity landscape:** make the bubbles in `jtbd-map.ts` clickable and keyboard-activatable, opening `/jobs/<id>`.
2. **Jobs list:** show the per-task breakdown on job cards that have several tasks (`data.jobs[].tasks`).
3. **Job detail page (`task-detail.ts`):**
   - Add a job context header showing the statement, dimension, opportunity zone and sibling tasks.
   - Lead with readable page names in "Pages people use for it" and "Where unsuccessful visits ended", with the path as secondary text.
   - Show Edit job and Configure task links to editors only.
4. **Pages explorer (`pages.ts` and `analysis/pages.py`):**
   - Add Stage (including Unmapped) and Topic filter chips, keeping k-anonymity.
   - Add a badge to rows that are goal pages or task start/step pages.
   - Add a Map action on unmapped rows, for editors only.

## 8. Paste this into the Claude app to start Package 3

```text
Continue the UX Analytics work in /Users/davidli/Documents/Claude/UXanalytics.
Read docs/HANDOVER-jtbd-rbac.md first (status, environment gotchas, API shapes, known gaps),
then .antigravity/rules.md, .agents/skills/ui-ux-pro-max/SKILL.md, .agents/skills/impeccable/SKILL.md
and ~/.gemini/config/skills/frontend-design/SKILL.md.

Execute Package 3 as described in section 6 of the handover. Work test-first for any backend change
(draft page-rule test endpoint, job deletion), keep files under ~300 lines, follow the existing M3 Lit
patterns (SettingsView, cardHead, m3-* classes in frontend/src/views/styles/setup.css), and reuse
frontend/src/components/uxa-autocomplete.ts. Hide nothing from editors, show nothing to viewers.

Verify with: Node 22 vite build + tsc --noEmit, the full pytest suite in a Python 3.12 venv, and
npm run e2e (with python on PATH). Report exact command results before claiming completion.
```
