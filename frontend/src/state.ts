// The typed state store of the app: the analysis on screen, the persona scope, the period and the current
// section, plus navigation, loading, background jobs (sync, Mouseflow, Drive import) and the actions behind
// the data-* buttons the views render. It installs the bridge on window.uxa that the shell and every view use
// (`legacy()`); the plain HTML helpers (evidence markers, bars, charts) stay in uxa/web/app.js (window.uxaHelpers).
/* eslint-disable @typescript-eslint/no-explicit-any */
import { parse } from "./router";

export interface Persona { id: string; alias: string; title: string; share: number; group: { id?: string; color: number; label: string; icon?: string } }
export interface DormantPersona {
  id: string; alias: string; title: string; name?: string; identity_source?: string;
  status: "low_in_period" | "faded" | "absorbed" | "unmatched";
  status_label: string; status_detail?: string;
  role?: string | null; icon?: string; group?: { id?: string; color: number; label: string; icon?: string };
  first_seen?: string | null; last_seen?: string | null; last_visitors?: number | null; last_share?: number | null;
  history?: { date: string; visitors: number | null; share: number | null }[];
  summary?: string | null; top_jobs?: string[]; top_pains?: string[];
  metrics?: { conversion_rate?: number | null; task_success_rate?: number | null; friction_per_session?: number | null; pages_per_session?: number | null } | null;
  overlaps_with?: string | null; overlaps_persona?: string | null; can_expand_period?: boolean;
  rationale?: string | null; validate?: string | null;
  observed_visitors?: number; observed_share?: number; topic_visitors?: number;
}
export interface PersonaGroup { id: string; label: string; color: number; icon: string; personas: string[]; visitors: number; share: number }
export interface SiteRef { id: string; name: string; domain: string; role: Role; current: boolean; status: string; builtin: boolean; demo: boolean }
export type Role = "viewer" | "editor" | "admin";
export interface Me { enabled: boolean; user: { id?: string; name?: string; email?: string; role: Role; account_role?: string } | null;
  persistent?: boolean; site?: string; sites?: SiteRef[] }
export interface AnalysisData {
  personas: Persona[]; dormant_personas?: DormantPersona[]; groups?: PersonaGroup[]; site: { name?: string };
  available: { organizations?: boolean }; me?: Me; [key: string]: any;
}
export interface ViewState { tab: string; scope: string; item?: string; period?: string }

export interface LegacyBridge {
  data(): AnalysisData | null;
  me(): Me;
  /** may the signed-in account do what this role may do (viewer < editor < admin)? */
  can(role: Role): boolean;
  /** the API query for the chosen period, such as "period=90d" ("" for the default) */
  periodQuery(): string;
  state(): ViewState;
  /** go to a section; `item` opens something inside it, such as one task on /jobs/<task id> */
  navigate(tab: string, scope?: string, item?: string, period?: string): Promise<void>;
  scoped(tab: string): boolean;
  avatar(p: Persona | DormantPersona, size: number, opts?: { dormant?: boolean }): string;
  /** the URL name of a persona (its alias), from its id */
  slug(id: string): string;
  /** reload the analysis from the server and draw the current section again, with a busy message */
  refresh(busyText: string): Promise<void>;
  /** building blocks the Lit views reuse (uxa/web/app.js), plus the persona lookups */
  h: Record<string, any>;
}

declare global {
  interface Window { uxa?: LegacyBridge; uxaHelpers?: Record<string, any> }
  interface WindowEventMap {
    "uxa:render": CustomEvent<ViewState>;
    "uxa:data": CustomEvent<AnalysisData>;
  }
  /** icons.js: Material Symbols as inline SVG */
  function ICON(name: string, cls?: string, filled?: boolean): string;
}

export const legacy = (): LegacyBridge | undefined => window.uxa;

// ---------------------------------------------------------------- the store
/** the reporting period token: "" (last 30 days), "7d", "90d", "month", "month:2026-11" or "<from>_<to>" */
export interface Store {
  data: AnalysisData | null;
  /** "all", a persona id or "group:<id>"; applies to every scoped tab */
  scope: string;
  tab: string;
  /** an item inside the section, e.g. the task on /jobs/procurement_order */
  item: string;
  period: string;
}
export const store: Store = { data: null, scope: "all", tab: "overview", item: "", period: "" };

const RANK: Record<Role, number> = { viewer: 0, editor: 1, admin: 2 };
/** Setup sections only the roles that may change them can open (the server checks every change too).
 *  The admin area (/admin/...) is for editors and admins; Privacy (under Trust & GDPR) is open to every role. */
const TAB_ROLE: Record<string, Role> = { admin: "editor", sites: "admin", connectors: "admin", users: "admin", alerts: "admin", tracker: "admin",
  goals: "editor", "page-mapping": "editor", "jtbd-setup": "editor", "personas-setup": "editor", "releases-setup": "editor", "privacy-ops": "admin" };
/** tabs whose content doesn't change with the persona: the scope bar is hidden there */
const UNSCOPED_TABS = new Set(["overview", "orgs", "connectors", "privacy", "goals", "page-mapping", "jtbd-setup", "personas-setup",
  "releases-setup", "privacy-ops", "users", "alerts", "releases", "tracker", "admin"]);
const UPLOAD_REPLACES = new Set(["ga4", "file_import", "mouseflow"]);   // these bring visits of their own

export const can = (role: Role): boolean => (RANK[(store.data?.me?.user ?? { role: "admin" as Role }).role] ?? 0) >= RANK[role];
export const scoped = (tab: string): boolean => !UNSCOPED_TABS.has(tab);

/** The API query for a period token (see the period chooser). */
export function periodQuery(p = store.period): string {
  if (!p) return "";
  const m = p.match(/^(\d{4}-\d{2}-\d{2})_(\d{4}-\d{2}-\d{2})$/);
  return m ? `from=${m[1]}&to=${m[2]}` : `period=${encodeURIComponent(p)}`;
}

// ---------------------------------------------------------------- personas and the persona scope
const helpers = (): Record<string, any> => window.uxaHelpers ?? {};
const DATA = (): AnalysisData => store.data as AnalysisData;
export const persona = (id: string) => DATA().personas.find((p) => p.id === id);
export const dormantPersona = (id: string) => (store.data?.dormant_personas || []).find((p) => p.id === id);
const personaGroup = (id: string) => {
  if (!id || !String(id).startsWith("group:")) return null;
  const gid = String(id).slice(6);
  return (DATA().groups || []).find((g) => g.id === gid) as any;
};
// URLs name a persona by its alias (/personas/charlie) or a group by group:<id>; ids still work
const personaSlug = (p: { alias: string }) => p.alias.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function resolvePersona(key: string): string {
  if (!key || key === "all") return "all";
  const g = personaGroup(key);
  if (g) return `group:${g.id}`;
  const d = DATA();
  const p = d.personas.find((x) => x.id === key || personaSlug(x) === key);
  if (p) return p.id;
  const dp = (d.dormant_personas || []).find((x) => x.id === key || personaSlug(x) === key);
  return dp ? dp.id : "all";
}

/** The analysis as the views see it: the whole site, one persona group, or one persona's slice of it. */
function slice(): any {
  const D: any = DATA();
  if (store.scope === "all") return D;
  const g = personaGroup(store.scope);
  if (g) {
    return { ...D, metrics: g.metrics || D.metrics, who: g.who || D.who, tasks: g.tasks || D.tasks, jobs: g.jtbd || D.jobs,
      pains: g.pains || D.pains, needs: g.needs || D.needs, journeys: g.journey || D.journeys,
      journey_map: g.journey_map || D.journey_map, trends: g.trends || D.trends,
      insights: g.insights || D.insights, marketing: g.marketing || D.marketing, _group: g };
  }
  const p: any = persona(store.scope);
  if (!p) {
    const dp = dormantPersona(store.scope);
    if (dp) return { ...D, _dormant: dp };
    store.scope = "all";
    return D;
  }
  // p.jobs holds job sentences for the persona card; the jobs with their numbers are in p.jtbd
  return { ...D, metrics: p.metrics, who: p.who, tasks: p.tasks, jobs: p.jtbd || D.jobs, pains: p.pains, needs: p.needs,
    journeys: p.journey, journey_map: p.journey_map, trends: p.trends, insights: p.insights, marketing: p.marketing, _persona: p };
}

// ---------------------------------------------------------------- feedback and errors
// Material 3 feedback from the app shell (components/feedback.ts); the browser's own dialogs if it has not loaded.
const ui = {
  confirm: (o: any): Promise<boolean> => (window.uxaUI ? window.uxaUI.confirm(o) : Promise.resolve(window.confirm(`${o.title}\n\n${o.text}`))),
  alert: (title: string, text: string): Promise<void> => (window.uxaUI ? window.uxaUI.alert(title, text) : Promise.resolve(window.alert(`${title}\n\n${text}`))),
  snackbar: (text: string, o?: any) => { window.uxaUI?.snackbar(text, o); },
};

/** FastAPI sends `detail` as a string, or as a list of {loc, msg} for a request it couldn't read. */
function detailText(d: any): string {
  if (!d) return "";
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => (x && x.msg ? `${(x.loc || []).slice(1).join(".") || "request"}: ${x.msg}` : String(x))).join("; ");
  return d.message || JSON.stringify(d);
}

/** Every request goes through here: the answer is returned only if the server accepted it (r.ok), otherwise
 *  this throws an Error with the server's own words, so no caller reports success for a refused change. */
async function request(url: string, init?: RequestInit, fallback?: (status: number) => string): Promise<Response> {
  const r = await fetch(url, init);
  if (!r.ok) {
    let msg = "";
    try { msg = detailText((await r.json()).detail); } catch { /* not JSON */ }
    throw new Error(msg || (fallback ? fallback(r.status) : String(r.status)));
  }
  return r;
}
const jsonInit = (method: string, body?: unknown): RequestInit =>
  ({ method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
const serverError = (s: number) => `Something went wrong on the server (${s}). Try again`;
const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));
const num = (x: number | null | undefined) => (x == null ? "–" : Number(x).toLocaleString("en-US"));
const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

function busy(text: string | null) {
  const b = document.getElementById("busy") as HTMLElement;
  if (text) { (document.getElementById("busy-text") as HTMLElement).textContent = text; b.hidden = false; } else b.hidden = true;
}

// ---------------------------------------------------------------- rendering
const $app = () => document.getElementById("app") as HTMLElement;
let drawn: string | null = null;   // the section on screen, to tell a change of section from a re-draw
let renderSeq = 0;                 // guards against stale async view loads when switching tabs quickly
let pendingView: Promise<void> = Promise.resolve();

// the Lit views draw asynchronously (and may lazy-load first): run fn once the current section has drawn
const afterRender = (fn: () => void) => pendingView.then(() => ($app().firstElementChild as any)?.updateComplete).then(fn);

/** Draw a section: the view is a Lit element (frontend/src/views, registered on window.uxaViews) that is handed the
 *  persona slice of the analysis. A section that doesn't exist, or that this role can't open, shows the Overview. */
function render(tab = store.tab) {
  store.tab = tab;
  if (!window.uxaViews) return;
  const need = TAB_ROLE[tab];
  const why = !window.uxaViews[tab] ? "" : need && !can(need) ? `Only ${need}s can open that page, so the Overview is shown instead.` : null;
  if (why !== null) { if (why) setTimeout(() => window.uxaUI?.snackbar(why), 300); tab = "overview"; }
  store.tab = tab;
  const tag = window.uxaViews[tab];
  const seq = ++renderSeq;
  if (!customElements.get(tag) && window.uxaLoadView) {
    pendingView = window.uxaLoadView(tab).then(() => {
      if (seq === renderSeq) render(tab);
    }).catch((err) => {
      if (seq === renderSeq) ui.alert("Could not load this view", err?.message || "Try reloading the page.");
    });
    return;
  }
  // a dormant persona has numbers of its own on the Personas page only: elsewhere the focus would show and filter nothing
  if (tab !== "personas" && scoped(tab) && dormantPersona(store.scope)) store.scope = "all";
  const sliced = scoped(tab) ? slice() : DATA() as any;   // site-wide pages always get the whole site
  const activeGroup = sliced._group || sliced._persona?.group || null;
  const root = document.documentElement;
  if (activeGroup && scoped(store.tab)) {
    root.style.setProperty("--scope-color", `var(--g${activeGroup.color || 1})`);
    root.dataset.scoped = "true";
  } else {
    root.style.removeProperty("--scope-color");
    delete root.dataset.scoped;
  }
  const app = $app();
  const existing = app.firstElementChild;
  const sameTag = !!(existing && existing.tagName.toLowerCase() === tag);
  const el: any = sameTag ? existing : document.createElement(tag);
  el.data = sliced; el.scope = store.scope; el.item = store.item;
  const now = `${tab}/${store.item}`;
  const newSection = drawn !== null && drawn !== now;
  // Material 3 fade through between sections; on a new section, focus moves to its headline so that
  // keyboard and screen reader users start reading there (no focus ring after a pointer click)
  if (newSection) {
    if (sameTag) { el.classList.remove("m3-fade-through"); void el.offsetWidth; }
    el.classList.add("m3-fade-through");
  }
  if (!sameTag) app.replaceChildren(el);
  if (newSection) afterRender(() => { const hd = app.querySelector<HTMLElement>(".m3-headline"); if (hd) { hd.tabIndex = -1; hd.focus({ preventScroll: true }); } });
  if (store.data?.sync?.running) afterRender(syncButton(true));
  drawn = now;
  window.dispatchEvent(new CustomEvent("uxa:render", { detail: { tab: store.tab, scope: store.scope, item: store.item, period: store.period } }));
}

function syncButton(running: boolean) {
  return () => {
    const btn = document.querySelector<HTMLButtonElement>("[data-sync-now]");
    if (btn) { btn.disabled = running; btn.textContent = running ? "Syncing…" : "Sync now"; }
  };
}

function setScope(id: string) {
  store.scope = id;
  if (!scoped(store.tab)) { store.tab = "personas"; store.item = ""; }   // e.g. a persona chip on Connectors opens that persona
  render();
}

// A Setup page with unsaved changes asks before another page replaces it (window.uxaConfirmLeave, views/settings-ui.ts).
// If the visitor stays, the address goes back to the page they are on (it may already show the new one after Back).
let shownUrl = location.href;
window.addEventListener("uxa:render", () => setTimeout(() => { shownUrl = location.href; }));
async function mayLeave(tab: string, item: string): Promise<boolean> {
  // Setup › Jobs keeps its draft while you move between the list and a job
  if (tab === store.tab && (item === store.item || tab === "jtbd-setup")) return true;
  if (!window.uxaConfirmLeave || await window.uxaConfirmLeave()) return true;
  if (location.href !== shownUrl) history.pushState(null, "", shownUrl);
  return false;
}

/** go to a section, changing the persona focus and/or the period if asked (a new period reloads the analysis) */
async function navigate(tab: string, id = store.scope, item = "", p = store.period): Promise<void> {
  if (tab === "conversions") {   // not a page: a side sheet over the page you are on
    const { openConversionSheet } = await import("./components/conversion-sheet");
    openConversionSheet();
    return;
  }
  if ((p || "") !== store.period) {
    const before = store.period;
    store.period = p || "";
    busy("Calculating the numbers for this period");
    try { await load(); } catch (err) { store.period = before; ui.snackbar(`Could not load that period: ${errMsg(err)}`); }
    finally { busy(null); }
  }
  if (!(await mayLeave(tab, item || ""))) return;
  store.scope = resolvePersona(id); store.item = item || ""; render(tab);
}

// ---------------------------------------------------------------- loading
let linkChecked = false;

async function load() {
  const q = periodQuery();
  // A busy server or a dropped connection gets two quiet retries before anyone sees an error.
  let r!: Response, m!: Response;
  for (let attempt = 0; ; attempt++) {
    try {
      [r, m] = await Promise.all([fetch(`/api/analysis${q ? `?${q}` : ""}`), fetch("/api/auth/me")]);
      if (r.status < 500 || attempt >= 2) break;
    } catch { if (attempt >= 2) throw new Error("The app can't reach its server. Check your connection and try again"); }
    await wait(600 * (attempt + 1));
  }
  if (r.status === 401) { location.assign(`/login?next=${encodeURIComponent(location.pathname + location.search)}`); return new Promise<void>(() => {}); }
  if (!r.ok) throw new Error(r.status === 400 ? (await r.json().catch(() => ({}))).detail || "That period isn't available"
    : "The server couldn't calculate the numbers just now. Try again in a moment; if it keeps happening, tell your admin");
  const d: AnalysisData = await r.json();
  const me: Me = m.ok ? await m.json() : { enabled: false, user: { role: "viewer" } };
  d.me = me;
  store.data = d;
  const mf = (d.connectors || []).find((x: any) => x.id === "mouseflow");
  if (mf && mf.live && mf.live.running && !jobs.mouseflow) setTimeout(() => watchMouseflow(mf.live), 0);   // e.g. after a reload
  if (d.sync && d.sync.running && !jobs.sync) setTimeout(() => watchSync(d.sync), 0);
  if (!linkChecked && me.user && (me.user.role === "admin" || !me.enabled)) {   // an import from a link keeps running across reloads
    linkChecked = true;
    fetch("/api/connectors/import-link/status").then((x) => (x.ok ? x.json() : {})).then((st: any) => { if (st.running) watchLink(st); }).catch(() => {});
  }
  window.dispatchEvent(new CustomEvent("uxa:data", { detail: d }));
  store.scope = resolvePersona(store.scope);
}

async function reload(tab?: string) { await load(); render(tab); }

// ---------------------------------------------------------------- actions
async function post(url: string, body: unknown, busyText: string, done = "") {
  busy(busyText);
  try {
    await request(url, jsonInit("POST", body));
    await reload();
    if (done) ui.snackbar(done);
  } catch (err) { ui.alert("That didn't work", errMsg(err)); } finally { busy(null); }
}

/** Server jobs that run in the background: the page shows their progress from a status endpoint, a snackbar the result. */
const jobs = { sync: false, mouseflow: false, link: false };

async function syncNow() {
  try {
    const r = await request("/api/sync/run?background=true", { method: "POST" });
    ui.snackbar("Syncing the latest data in the background…");
    watchSync(await r.json());
  } catch (err) { ui.alert("That didn't work", errMsg(err)); }
}

function showSync(st: any) {
  if (!store.data) return;
  store.data.sync = { ...(store.data.sync || {}), ...st };
  window.dispatchEvent(new CustomEvent("uxa:data", { detail: { ...store.data } }));
  afterRender(syncButton(!!st.running));
}

async function watchSync(st: any) {
  if (jobs.sync) return;
  jobs.sync = true;
  try {
    showSync(st);
    while (st.running) {
      await wait(3000);
      try { st = await (await fetch("/api/sync")).json(); showSync(st); } catch { /* server busy or redeploying: keep waiting */ }
    }
    await reload();
    const last = st.last;
    if (last && !last.ok) ui.snackbar(`Sync failed: ${last.error}`);
    else if (last) ui.snackbar("Sync finished");
  } finally { jobs.sync = false; }
}

async function mouseflowPull() {
  try {
    const r = await request("/api/connectors/mouseflow/sync", { method: "POST" });
    ui.snackbar("Pulling recordings from Mouseflow. Progress shows on the card.");
    watchMouseflow(await r.json());
  } catch (err) { ui.alert("That didn't work", errMsg(err)); }
}

function showMouseflow(st: any) {
  const c = store.data && (store.data.connectors || []).find((x: any) => x.id === "mouseflow");
  if (!c || !store.data) return;
  c.live = { ...c.live, ...st };
  window.dispatchEvent(new CustomEvent("uxa:data", { detail: { ...store.data } }));
}

async function watchMouseflow(st: any) {
  if (jobs.mouseflow) return;
  jobs.mouseflow = true;
  try {
    showMouseflow(st);
    while (st.running) {
      await wait(3000);
      try { st = await (await fetch("/api/connectors/mouseflow/status")).json(); showMouseflow(st); } catch { /* server busy or redeploying: keep waiting */ }
    }
    await reload();
    const last = st.last;
    if (last && !last.ok) ui.snackbar(`Mouseflow pull failed: ${last.error}`);
    else if (last) ui.snackbar(`Mouseflow: ${num(last.recordings || 0)} recordings pulled`);
  } finally { jobs.mouseflow = false; }
}

async function mouseflowTest() {
  busy("Checking the Mouseflow connection…");
  try {
    const j = await (await request("/api/connectors/mouseflow/test", { method: "POST" })).json();
    await reload();
    ui.snackbar(`Connected to Mouseflow: ${j.website.name || j.website.domain || j.website.id}`);
  } catch (err) { ui.alert("Mouseflow connection failed", errMsg(err)); } finally { busy(null); }
}

function downloadFile(content: string, type: string, name: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([content], { type })), download: name });
  a.click();
  URL.revokeObjectURL(a.href);
}

function downloadDraft(key: string) {
  const d = (persona(key) as any)?.draft;
  if (!d) return;
  const q = (v: unknown) => JSON.stringify(v ?? "");
  const yaml = [`  - id: ${d.alias.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, `    alias: ${d.alias}`, `    title: ${d.title}`,
    `    role: ${d.role || "research_scientist"}`, `    summary: ${q(d.summary)}`, `    tasks: []`,
    `    topics: {${Object.entries(d.topics || {}).map(([t, w]) => `${q(t)}: ${w}`).join(", ")}}`,
    `    rationale: ${q(d.rationale)}`, `    validate: ${q(d.validate)}`, ""].join("\n");
  downloadFile(yaml, "text/yaml", `persona-${d.alias.toLowerCase()}.yaml`);
}

async function toggleDemo(source: string, enabled: boolean) {
  const c = DATA().connectors.find((x: any) => x.demo_source === source);
  busy(`${enabled ? "Connecting" : "Disconnecting"} ${c ? c.name : source} (demo data). The whole analysis is rebuilt, which takes about 30 seconds.`);
  try {
    await request(`/api/connectors/${source}/demo`, jsonInit("POST", { enabled }));
    await reload("connectors");
    ui.snackbar(`${c ? c.name : source} ${enabled ? "connected with demo data" : "disconnected"}`,
      { action: "Undo", onAction: () => toggleDemo(source, !enabled) });
  } catch (err) { ui.alert("Could not change the connector", errMsg(err)); } finally { busy(null); }
}

async function uploadCards(file: File) {
  busy("Reading your sedcards and comparing them with the data…");
  try {
    const content = await file.text();
    await request("/api/persona-cards", jsonInit("POST", { content }));
    await reload();
    afterRender(() => document.getElementById("sedcards")?.scrollIntoView({ block: "start" }));
    const cr = DATA().cards;
    ui.snackbar(`${cr.uploaded} sedcard${cr.uploaded === 1 ? "" : "s"} checked: ${cr.matched.length} matched to the data`);
  } catch (err) {
    ui.alert(`Could not read “${file.name}”`, errMsg(err));
    const input = document.getElementById("cards-file") as HTMLInputElement | null;
    if (input) input.value = "";
  } finally { busy(null); }
}

const REPLACE_TEXT = "Your data replaces the demo data, so synthetic and real visitors never mix. You can go back to the demo data at any time.";

async function uploadExport(id: string, file: File, input: HTMLInputElement) {
  const c = DATA().connectors.find((x: any) => x.id === id);
  if (DATA().data_mode !== "uploaded" && UPLOAD_REPLACES.has(id) && !(await ui.confirm({ icon: "upload", title: `Replace the demo data with “${file.name}”?`,
      text: REPLACE_TEXT, confirm: "Upload" }))) {
    input.value = ""; return;
  }
  const mb = file.size / 1048576;
  busy(`Uploading ${file.name}${mb >= 1 ? ` (${mb.toFixed(0)} MB)` : ""} for ${c ? c.name : id} and rebuilding the analysis…`);
  try {
    await request(`/api/connectors/${encodeURIComponent(id)}/upload?filename=${encodeURIComponent(file.name)}`,
      { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: file }, serverError);
    await reload("connectors");
    afterRender(() => { const card = document.getElementById(`conn-${id}`); if (card) { card.scrollIntoView({ block: "center" }); card.classList.add("fresh"); } });
    const cc = DATA().connectors.find((x: any) => x.id === id), last = cc && (cc.uploads || [])[0];
    ui.snackbar(last ? `${file.name}: ${helpers().uploadSummary(id, last.summary)}` : `${file.name} uploaded`);
  } catch (err) { ui.alert(`Could not read “${file.name}”`, errMsg(err)); input.value = ""; } finally { busy(null); }
}

// Import from a Google Drive link: the server streams and samples the file in the background; the
// card shows the progress from the status endpoint and a snackbar the result.
async function importLink(id: string, form: HTMLElement) {
  const field = form.querySelector<HTMLInputElement>("[data-link-input]");
  const url = (field && field.value || "").trim();
  if (!url) { ui.alert("Paste a link first", "Use Share → Copy link in Google Drive, with access set to “Anyone with the link”."); return; }
  if (DATA().data_mode !== "uploaded" && UPLOAD_REPLACES.has(id) && !(await ui.confirm({ icon: "upload", title: "Replace the demo data with this file?",
      text: REPLACE_TEXT, confirm: "Import" }))) return;
  try {
    const r = await request(`/api/connectors/${encodeURIComponent(id)}/import-link`, jsonInit("POST", { url }), serverError);
    ui.snackbar("Importing from Google Drive. Progress shows on the card.");
    watchLink({ ...(await r.json()), connector: id });
  } catch (err) { ui.alert("Could not start the import", errMsg(err)); }
}

function showLink(st: any) {
  if (!store.data) return;
  const id = st.connector || "ga4";
  const page: any = document.querySelector("uxa-connectors");
  for (const d of [store.data, page?.data]) {   // the open page holds its own copy
    const c = d && (d.connectors || []).find((x: any) => x.id === id);
    if (c) c.link_import = st;
  }
  page?.requestUpdate();
}

async function watchLink(st: any) {
  if (jobs.link) return;
  jobs.link = true;
  try {
    showLink(st);
    while (st.running) {
      await wait(3000);
      try { st = await (await fetch("/api/connectors/import-link/status")).json(); showLink(st); } catch { /* server busy: keep waiting */ }
    }
    if (st.ok) {
      await reload("connectors");
      const s = st.summary || {};
      ui.snackbar(`${st.file || "Google Drive file"}: ${helpers().uploadSummary("ga4", s)}${s.sampled_share ? ` (a ${Math.round(s.sampled_share * 100)} % sample of visitors)` : ""}`);
    } else if (st.error) ui.snackbar(`Import failed: ${st.error}`);
  } finally { jobs.link = false; }
}

/** a change the server may refuse: tells the person why and returns false (never a success message) */
async function accepted(url: string, init: RequestInit): Promise<Response | null> {
  try { return await request(url, init, (s) => (s === 403 ? "Your role can't do this. Ask an admin." : `The server answered ${s}. Try again in a moment.`)); } catch (err) {
    ui.alert("That didn't work", errMsg(err));
    return null;
  }
}

async function removeHypothesis(id: string) {
  if (!(await ui.confirm({ icon: "delete", title: "Remove this accepted draft?", text: "The hypothesis is no longer tested against the data. You can draft it again at any time.", confirm: "Remove" }))) return;
  if (!(await accepted(`/api/hypotheses/${encodeURIComponent(id)}`, { method: "DELETE" }))) return;
  await reload(); ui.snackbar("Hypothesis removed");
}

async function backToDemo() {
  if (!(await ui.confirm({ icon: "database", title: "Go back to the demo data?", text: "Everything you uploaded is removed. This can't be undone.", confirm: "Remove uploads" }))) return;
  busy("Removing your uploads and rebuilding the demo data. This takes about 30 seconds.");
  try {
    if (!(await accepted("/api/uploads", { method: "DELETE" }))) return;
    await reload("connectors"); window.scrollTo(0, 0); ui.snackbar("Back to the demo data");
  } finally { busy(null); }
}

async function removeCards() {
  if (!(await ui.confirm({ icon: "id-card", title: "Remove the uploaded sedcards?", text: "The personas go back to the names the analysis gave them. You can upload the cards again at any time.", confirm: "Remove" }))) return;
  busy("Removing the uploaded sedcards…");
  try {
    if (!(await accepted("/api/persona-cards", { method: "DELETE" }))) return;
    await reload(); afterRender(() => document.getElementById("sedcards")?.scrollIntoView({ block: "start" })); ui.snackbar("Sedcards removed");
  } finally { busy(null); }
}

async function downloadTemplate() {
  const r = await accepted("/api/persona-cards/template", {});
  if (!r) return;
  downloadFile(JSON.stringify(await r.json(), null, 2), "application/json", "persona-sedcards-template.json");
}

// ---------------------------------------------------------------- the data-* hooks the views render
function onClick(e: MouseEvent) {
  const t = e.target as Element;
  const s = t.closest<HTMLElement>("[data-scope]");
  if (s) { setScope(s.dataset.scope!); return; }
  const l = t.closest<HTMLElement>("[data-tab-link]");
  if (l) {
    e.preventDefault();
    (async () => {
      if (!(await mayLeave(l.dataset.tabLink!, l.dataset.item || ""))) return;
      store.item = l.dataset.item || ""; render(l.dataset.tabLink);
      afterRender(() => { const a = l.dataset.anchor && document.getElementById(l.dataset.anchor);
        if (a) a.scrollIntoView({ block: "start" }); else window.scrollTo(0, 0); });
    })();
    return;
  }
  const dm = t.closest<HTMLElement>("[data-demo]");
  if (dm) { toggleDemo(dm.dataset.demo!, dm.dataset.enable === "true"); return; }
  const bm = t.closest<HTMLElement>("[data-bars-more]");
  if (bm) { const open = bm.getAttribute("aria-expanded") !== "true"; bm.setAttribute("aria-expanded", String(open)); bm.previousElementSibling?.classList.toggle("expanded", open); return; }
  if (t.closest("[data-reset-demo]")) { backToDemo(); return; }
  if (t.closest("[data-download-template]")) { downloadTemplate(); return; }
  if (t.closest("[data-mf-test]")) { mouseflowTest(); return; }
  if (t.closest("[data-mf-sync]")) { mouseflowPull(); return; }
  if (t.closest("[data-sync-now]")) { syncNow(); return; }
  const ad = t.closest<HTMLElement>("[data-accept-draft]");
  if (ad) { const k = ad.dataset.acceptDraft!; post(`/api/drafts/${k}/accept`, null, "Adding the draft to your hypotheses and testing it against the data…", "Added to your hypotheses").then(() => setScope(k)); return; }
  const rd = t.closest<HTMLElement>("[data-redraft]");
  if (rd) { post(`/api/drafts/${rd.dataset.redraft}/redraft`, null, "Drafting again…", "New draft ready"); return; }
  const dd = t.closest<HTMLElement>("[data-download-draft]");
  if (dd) { downloadDraft(dd.dataset.downloadDraft!); return; }
  const rh = t.closest<HTMLElement>("[data-remove-hyp]");
  if (rh) { removeHypothesis(rh.dataset.removeHyp!); return; }
  if (t.closest("[data-remove-cards]")) removeCards();
}

// ---------------------------------------------------------------- start
function install() {
  const bridge: LegacyBridge = {
    data: () => store.data,
    /** the signed-in account ({enabled, user: {name, email, role}}); without accounts the app is open */
    me: () => store.data?.me || { enabled: false, user: { role: "admin" } },
    can,
    state: () => ({ tab: store.tab, scope: store.scope, item: store.item, period: store.period }),
    periodQuery: () => periodQuery(),
    navigate,
    slug: (id) => { if (String(id).startsWith("group:")) return id; const p = persona(id) || dormantPersona(id); return p ? personaSlug(p) : id; },
    scoped,
    avatar: (p, size, opts) => helpers().avatar(p, size, opts),
    /** reload the analysis after a change on the server (e.g. a saved setting) and draw the section again */
    async refresh(text) { busy(text); try { await reload(); } finally { busy(null); } },
    // building blocks the Lit views reuse (charts and evidence markers stay one implementation)
    h: { ...helpers(), persona, dormantPersona },
  };
  window.uxa = bridge;
  document.addEventListener("click", onClick);
  document.addEventListener("submit", (e) => {
    const f = (e.target as Element).closest?.<HTMLElement>("[data-link-form]");
    if (f) { e.preventDefault(); importLink(f.dataset.linkForm!, f); }
  });
  document.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === "cards-file" && t.files?.[0]) uploadCards(t.files[0]);
    if (t.dataset.uploadConnector && t.files?.[0]) uploadExport(t.dataset.uploadConnector, t.files[0], t);
  });
}
install();

/** Begin from the address (/trends?persona=charlie, /personas/charlie, /admin/jtbd), load the analysis and draw it.
 *  Called once the views are registered (main.ts). */
export function start() {
  const s = parse();
  store.tab = s.tab; store.scope = s.scope; store.item = s.item || ""; store.period = s.period || "";
  const go = () => load().then(() => render(store.tab)).catch((err) => {
    const app = $app();
    app.innerHTML = `<div class="warnbox" role="alert"><p><strong>The analysis didn't load.</strong> <span id="load-err"></span>.</p>
      <p><button type="button" class="btn" id="retry-load">Try again</button></p></div>`;
    (document.getElementById("load-err") as HTMLElement).textContent = errMsg(err);
    document.getElementById("retry-load")?.addEventListener("click", () => {
      app.innerHTML = `<p class="muted">Loading the analysis…</p>`; go();
    });
  });
  go();
}
