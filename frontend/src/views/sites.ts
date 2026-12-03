// Setup › Sites (admins only): every website this app analyses. Each site has its own data, its own
// setup (connectors, goals, page mapping, tasks, personas) and its own access; the switcher in the top
// app bar changes which one the app shows.
//
//   /sites          the list, and which live sources belong to the site shown now
//   /sites/new      add a site: name, domain and sitemap
//   /sites/<id>     a site's setup file: page list, the prompt for any AI assistant, upload and check the
//                   answer, versions, and a follow-up prompt for pages no rule covers
//
// The app makes no AI calls here: the prompt is copied into Claude, Gemini or ChatGPT by hand.
import { html, nothing, type TemplateResult } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import { legacy, type SiteRef } from "../legacy";
import { LightView, cardHead, h, icon, pageHeader, type Data } from "./ui";
import { failed, getJson, val } from "./settings-ui";

export function openSite(id: string, tab = "overview") {
  document.cookie = `uxa_site=${encodeURIComponent(id)}; path=/; max-age=${400 * 86400}; samesite=lax`;
  location.assign(`/${tab === "overview" ? "" : tab}`);
}

async function send(method: string, url: string, body?: Data): Promise<Data> {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(typeof d.detail === "string" ? d.detail : d.detail?.message || `Something went wrong on the server (${r.status}). Try again`);
    (e as Data).check = d.detail?.check;
    throw e;
  }
  return d;
}

function download(url: string) { const a = document.createElement("a"); a.href = url; a.download = ""; document.body.append(a); a.click(); a.remove(); }
function saveText(text: string, name: string) {
  const u = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(u);
}
async function copy(text: string, done: string) {
  try { await navigator.clipboard.writeText(text); window.uxaUI?.snackbar(done); }
  catch { window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Download the prompt as a file instead."); }
}
const pct = (x: number | null | undefined) => (x == null ? "–" : `${Math.round(x * 100)}%`);

/** a numbered step of the setup: done steps show a check, the current one is open */
function step(n: number, title: string, state: "done" | "open" | "later", body: unknown, summary?: unknown) {
  return html`<section class="m3-card m3-step ${state}" aria-label=${`Step ${n}: ${title}`}>
    <div class="m3-card-head"><span class="m3-step-num" aria-hidden="true">${state === "done" ? icon("check") : n}</span><h2>${title}</h2></div>
    ${state === "open" ? body : state === "done" && summary ? html`<div class="m3-step-summary">${summary}</div>` : nothing}
  </section>`;
}

export class UxaSites extends LightView {
  static properties = { ...LightView.properties, live: { state: true }, draft: { state: true }, error: { state: true },
    site: { state: true }, form: { state: true }, busy: { state: true }, answer: { state: true }, result: { state: true },
    pasting: { state: true }, followup: { state: true }, uploadOpen: { state: true } };
  live: Data = null;
  draft: Data = null;
  error = "";
  /** the site shown on /sites/<id> */
  site: Data = null;
  form: Data = { name: "", domain: "", sitemap: "", sitemapEdited: false };
  busy = "";
  answer = "";
  result: Data = null;
  pasting: false | "list" | "sitemap" = false;
  followup: Data = null;
  uploadOpen = false;
  private loadedFor = "";

  connectedCallback() { super.connectedCallback(); this.load(); }
  updated() { if ((this.item || "") !== this.loadedFor) this.load(); }

  protected async load() {
    this.loadedFor = this.item || "";
    this.error = ""; this.result = null; this.answer = ""; this.followup = null; this.uploadOpen = false;
    try {
      if (!this.item) { this.live = await getJson("/api/sites/live"); this.draft = { ...this.live.ids }; }
      else if (this.item !== "new") {
        this.site = await getJson(`/api/sites/${encodeURIComponent(this.item)}`);
        if (this.site.status === "active") this.followup = await getJson(`/api/sites/${encodeURIComponent(this.item)}/followup`).catch(() => null);
      }
    } catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  private get sites(): SiteRef[] { return legacy()?.me()?.sites || []; }

  // ------------------------------------------------------------------ the list

  private siteRow(s: SiteRef) {
    const what = s.status !== "active" ? "setup not finished" : s.demo ? "demo data" : "own data";
    return html`<li class="m3-list-item">
      <span class="m3-lead">${icon("web")}</span>
      <div class="m3-list-text"><div class="m3-list-headline">${s.name}${s.current ? ", shown now" : ""}</div>
        <div class="m3-list-supporting">${[s.domain, what, s.builtin ? "ships with the app" : ""].filter(Boolean).join(" · ")}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${() => this.go("sites", "all", null, s.id)}>${s.status === "active" ? "Setup file" : "Continue setup"}</md-text-button>
        ${s.current || s.status !== "active" ? nothing : html`<md-text-button @click=${() => openSite(s.id)}>Open</md-text-button>`}
      </span>
    </li>`;
  }

  private listPage() {
    return html`${pageHeader("Sites", "Every website this app analyses. Switch between them with the site name in the top bar.",
        html`<md-filled-button @click=${() => this.go("sites", "all", null, "new")}><span slot="icon">${icon("add")}</span>Add site</md-filled-button>`)}
      <section class="m3-card">${cardHead("web", "Sites")}
        <ul class="m3-list divided">${this.sites.map((s) => this.siteRow(s))}</ul>
        <p class="m3-note">Each site keeps its own visits, goals, page mapping, tasks, personas and audit log. Accounts are shared:
          under Users you can limit an account to some sites, with a role per site.</p></section>
      ${this.liveCard()}`;
  }

  private liveCard() {
    const cur = this.sites.find((s) => s.current);
    if (this.error) return this.errorCard();
    const l = this.live, d = this.draft;
    if (!l || !d) return html`<p class="m3-supporting">Loading…</p>`;
    const dirty = JSON.stringify(d) !== JSON.stringify(l.ids);
    const field = (k: string, label: string, server: string, hint: string) => html`<label class="m3-field"><span>${label}</span>
      <input .value=${d[k] || ""} placeholder=${server || ""} spellcheck="false" autocomplete="off" @input=${(e: Event) => { this.draft = { ...this.draft, [k]: val(e) }; }}>
      <span class="m3-field-hint">${server && !d[k] ? `From the server variables: ${server}` : hint}</span></label>`;
    const mf = l.mouseflow, ga = l.ga4;
    return html`<section class="m3-card">${cardHead("link", `Live sources for ${cur?.name || "this site"}`)}
      <p class="m3-body">Which Mouseflow website and which GA4 BigQuery export belong to this site. The accounts behind them (the Mouseflow e-mail
        and API key, the Google credentials) stay in the server variables and are shared by all sites.</p>
      <div class="m3-grid-3 m3-live-ids">
        ${field("mouseflow_website", "Mouseflow website (id or domain)", mf.from_server ? mf.website : "", "As listed in Mouseflow, such as www.example.com")}
        ${field("ga4_project", "GA4 BigQuery project", ga.project && !l.ids.ga4_project ? ga.project : "", "Leave empty to use GA4_BQ_PROJECT")}
        ${field("ga4_dataset", "GA4 BigQuery dataset", ga.from_server ? ga.dataset : "", "Such as analytics_123456789")}
      </div>
      <ul class="m3-list dense">
        <li class="m3-list-item"><span class="m3-lead ${mf.configured ? "tone-positive" : ""}">${icon(mf.configured ? "circle-check" : "info")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">Mouseflow ${mf.configured ? "is set up for this site" : "is not set up for this site"}</div>
          ${!mf.credentials ? html`<div class="m3-list-supporting">The server has no MOUSEFLOW_EMAIL and MOUSEFLOW_API_KEY yet.</div>` : nothing}</div></li>
        <li class="m3-list-item"><span class="m3-lead ${ga.configured ? "tone-positive" : ""}">${icon(ga.configured ? "circle-check" : "info")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">GA4 BigQuery ${ga.configured ? "is set up for this site" : "is not set up for this site"}</div></div></li>
      </ul>
      ${dirty ? html`<div class="m3-actions"><md-text-button @click=${() => { this.draft = { ...l.ids }; }}>Discard</md-text-button>
        <md-filled-button @click=${() => this.saveLive()}>Save</md-filled-button></div>` : nothing}
    </section>`;
  }

  private async saveLive() {
    try {
      const d = await send("PUT", "/api/sites/live", this.draft);
      this.live = d; this.draft = { ...d.ids };
      window.uxaUI?.snackbar("Saved. The next sync uses these sources.");
    } catch (e) { failed("Could not save the live sources", e); }
  }

  private errorCard() {
    return html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
  }

  // ------------------------------------------------------------------ add a site

  private newPage() {
    const f = this.form, set = (p: Data) => { this.form = { ...this.form, ...p }; };
    const domainChanged = (e: Event) => {
      const d = val(e).trim().replace(/^https?:\/\//, "").split("/")[0];
      set({ domain: val(e), ...(f.sitemapEdited ? {} : { sitemap: d ? `https://${d.startsWith("www.") || d.split(".").length > 2 ? d : `www.${d}`}/sitemap.xml` : "" }) });
    };
    const back = html`<md-text-button @click=${() => this.go("sites", "all")}><span slot="icon">${icon("arrow-back")}</span>All sites</md-text-button>`;
    return html`${pageHeader("Add a site", "The app reads the site's page list, then gives you a template and a prompt for any AI assistant to fill it in.", back)}
      ${step(1, "Name and address", "open", html`<form class="m3-site-form" @submit=${(e: Event) => { e.preventDefault(); this.create(); }}>
        <div class="m3-grid-3">
          <label class="m3-field"><span>Name, as the app shows it</span><input required maxlength="80" .value=${f.name} placeholder="Kids book shop"
            @input=${(e: Event) => set({ name: val(e) })}></label>
          <label class="m3-field"><span>Domain</span><input required .value=${f.domain} placeholder="shop.example.com" spellcheck="false" autocomplete="off"
            @input=${domainChanged}><span class="m3-field-hint">Without https:// and without a path</span></label>
          <label class="m3-field"><span>Sitemap address</span><input type="url" .value=${f.sitemap} placeholder="https://www.example.com/sitemap.xml" spellcheck="false"
            @input=${(e: Event) => set({ sitemap: val(e), sitemapEdited: true })}><span class="m3-field-hint">Usually listed in the site's robots.txt. A sitemap index works too.</span></label>
        </div>
        <div class="m3-actions"><md-filled-button type="submit" ?disabled=${!!this.busy}>${this.busy || "Create site and read its pages"}</md-filled-button></div>
      </form>`)}
      ${step(2, "Copy the prompt into an AI assistant", "later", nothing)}
      ${step(3, "Upload the answer and check it", "later", nothing)}`;
  }

  private async create() {
    this.busy = "Reading the sitemap…";
    try {
      const s = await send("POST", "/api/sites", { name: this.form.name, domain: this.form.domain, sitemap: this.form.sitemap });
      await legacy()?.refresh("");
      this.form = { name: "", domain: "", sitemap: "", sitemapEdited: false };
      this.go("sites", "all", null, s.id);
      if (s.sitemap_error) window.uxaUI?.alert("The site was added, but its sitemap could not be read", `${s.sitemap_error} You can paste the page list in the next step.`);
    } catch (e) { failed("Could not add the site", e); } finally { this.busy = ""; }
  }

  // ------------------------------------------------------------------ one site's setup file

  private pagesBody(s: Data) {
    const p = s.pages;
    return html`
      ${p.count ? html`<p class="m3-body"><strong>${p.count.toLocaleString("en")} pages</strong> from ${p.source === "pasted list" ? "a pasted list" : html`<code>${p.source}</code>`}.
          The prompt lists them by section, so the AI writes rules for the pages that really exist.</p>
        <div class="m3-chips-inline tight">${p.sections.slice(0, 10).map(([sec, n]: [string, number]) => html`<span class="m3-chip-static">${sec} <span class="m3-count-sm">${n}</span></span>`)}</div>`
        : html`<p class="m3-body">No page list yet. Without it the AI has to guess the site's addresses, and fewer pages get a topic.</p>`}
      ${this.pasting === "list" ? html`<form class="m3-paste" @submit=${(e: Event) => { e.preventDefault(); this.readPages((e.target as HTMLFormElement).querySelector("textarea")!.value, ""); }}>
          <label class="m3-field"><span>Paste the sitemap XML, or one page address per line</span><textarea rows="6" spellcheck="false"></textarea></label>
          <div class="m3-actions"><md-text-button type="button" @click=${() => { this.pasting = false; }}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Use this list</md-filled-tonal-button></div></form>`
        : this.pasting === "sitemap" ? html`<form class="m3-inline-form" @submit=${(e: Event) => { e.preventDefault(); this.readPages("", (e.target as HTMLFormElement).querySelector("input")!.value); }}>
          <label class="m3-field grow"><span>Sitemap address</span><input type="url" required spellcheck="false"
            .value=${p.source?.startsWith("http") ? p.source : `https://${s.domain}/sitemap.xml`}></label>
          <md-text-button type="button" @click=${() => { this.pasting = false; }}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}>${this.busy ? "Reading…" : "Read it"}</md-filled-tonal-button></form>`
        : html`<div class="m3-actions start">
          <md-text-button @click=${() => { this.pasting = "sitemap"; }}>Read ${p.count ? "another" : "a"} sitemap</md-text-button>
          <md-text-button @click=${() => { this.pasting = "list"; }}>Paste a page list</md-text-button></div>`}`;
  }

  private async readPages(text: string, sitemap: string) {
    this.busy = "Reading the pages…";
    try { this.site = await send("POST", `/api/sites/${this.site.id}/pages`, { pages: text, sitemap }); this.pasting = false; window.uxaUI?.snackbar(`${this.site.pages.count} pages read`); }
    catch (e) { failed("Could not read the page list", e); } finally { this.busy = ""; }
  }

  private promptBody(s: Data) {
    return html`<p class="m3-body">Copy the prompt and paste it into Claude, Gemini or ChatGPT (one that can browse the web gives better results).
        It holds the template and the site's page list. The AI answers with the filled-in file. Nothing is sent to an AI from here.</p>
      <div class="m3-actions start">
        <md-filled-button @click=${() => this.copyPrompt(s)}><span slot="icon">${icon("content-copy")}</span>Copy the prompt</md-filled-button>
        <md-outlined-button @click=${() => this.copyPrompt(s, true)}><span slot="icon">${icon("download")}</span>Download the prompt</md-outlined-button>
        <md-text-button @click=${() => download("/api/sites/template")}>Download the empty template</md-text-button>
      </div>
      <p class="m3-note">Tip: you can also fill in the template yourself, or change the AI's answer before you upload it.</p>`;
  }

  private async copyPrompt(s: Data, asFile = false) {
    try {
      const { prompt } = await getJson(`/api/sites/${s.id}/prompt`);
      if (asFile) saveText(prompt, `${s.id}-setup-prompt.txt`);
      else await copy(prompt, "Prompt copied. Paste it into your AI assistant.");
    } catch (e) { failed("Could not make the prompt", e); }
  }

  private uploadBody(s: Data) {
    const pick = (e: Event) => ((e.currentTarget as HTMLElement).parentElement!.querySelector("input[type=file]") as HTMLInputElement).click();
    return html`<p class="m3-body">Paste the AI's whole answer (the code block is found by itself) or upload the file. The app checks it first and
        explains any mistake; you can then ask the AI to fix them, or fix them here.</p>
      <label class="m3-field"><span>The filled-in setup file</span>
        <textarea class="m3-yaml" rows="12" spellcheck="false" .value=${this.answer} @input=${(e: Event) => { this.answer = val(e); this.result = null; }}
          placeholder="site:&#10;  name: …"></textarea></label>
      <div class="m3-actions start">
        <md-filled-tonal-button ?disabled=${!this.answer.trim() || !!this.busy} @click=${() => this.check()}>${this.busy === "check" ? "Checking…" : "Check the file"}</md-filled-tonal-button>
        <span class="m3-file"><md-text-button @click=${pick}><span slot="icon">${icon("upload")}</span>Upload a file</md-text-button>
          <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" accept=".yaml,.yml,.txt,.md,text/plain"
            @change=${async (e: Event) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) { this.answer = await f.text(); this.result = null; this.check(); } }}></span>
        ${this.result?.ok ? html`<md-filled-button ?disabled=${!!this.busy} @click=${() => this.activate()}>${this.busy === "use" ? "Saving…"
          : s.status === "active" ? "Use this version" : "Use it and start the site"}</md-filled-button>` : nothing}
      </div>
      ${this.result ? this.resultView(this.result) : nothing}`;
  }

  private async check() {
    this.busy = "check";
    try { this.result = await send("POST", `/api/sites/${this.site.id}/check`, { content: this.answer }); }
    catch (e) { failed("Could not check the file", e); } finally { this.busy = ""; }
  }

  private async activate() {
    this.busy = "use";
    try {
      const r = await send("POST", `/api/sites/${this.site.id}/setup`, { content: this.answer, note: this.site.status === "active" ? "Uploaded" : "First version" });
      const first = this.site.status !== "active";
      this.site = r.site; this.answer = ""; this.result = null; this.uploadOpen = false;
      await legacy()?.refresh("Rebuilding the analysis with the new setup…");
      this.followup = await getJson(`/api/sites/${this.site.id}/followup`).catch(() => null);
      window.uxaUI?.snackbar(first ? `${this.site.name} is ready. Switch to it in the top bar.` : `Version ${r.version.n} is in use`,
        first ? { action: "Open", onAction: () => openSite(this.site.id) } : undefined);
    } catch (e) {
      if ((e as Data).check) this.result = (e as Data).check;
      failed("The file was not used", e);
    } finally { this.busy = ""; }
  }

  private resultView(r: Data) {
    const st = r.stats || {};
    const max = Math.max(1, ...(r.topics || []).map((t: Data) => t.pages));
    return html`<div class="m3-check-result" aria-live="polite">
      ${r.errors.length ? html`<div class="m3-banner m3-card error">${icon("circle-alert")}<div><p><strong>${r.errors.length} ${r.errors.length === 1 ? "mistake" : "mistakes"} to fix before the file can be used</strong></p>
          <ul class="m3-msgs">${r.errors.map((m: string) => html`<li>${m}</li>`)}</ul>
          <md-text-button @click=${() => copy(`Please fix these problems in the setup file and answer with the complete corrected file only:\n- ${r.errors.join("\n- ")}`, "Copied. Paste it into the same AI chat.")}>Copy as a request to the AI</md-text-button></div></div>`
        : html`<div class="m3-banner m3-card">${icon("circle-check", "tone-positive")}<p><strong>The file can be used.</strong> ${st.roles} roles, ${st.topics} topics, ${st.tasks} tasks,
          ${st.personas} persona hypotheses${st.pages ? html`, and ${pct(st.covered)} of the ${st.pages.toLocaleString("en")} pages in the page list get a topic` : ""}.</p></div>`}
      ${r.warnings?.length ? html`<div class="m3-banner m3-card">${icon("info")}<div><p><strong>Worth a look</strong></p>
          <ul class="m3-msgs">${r.warnings.map((m: string) => html`<li>${m}</li>`)}</ul></div></div>` : nothing}
      ${r.topics?.length ? html`<h3 class="m3-subhead">Pages per topic</h3>
        <div class="m3-table-wrap"><table class="m3-table m3-topic-table"><thead><tr><th>Topic</th><th>Stage</th><th class="num">Pages</th><th>Example</th></tr></thead>
          <tbody>${r.topics.map((t: Data) => html`<tr class=${t.pages ? "" : "muted"}><td>${t.topic}</td><td>${t.stage}</td>
            <td class="num"><span class="m3-bar-cell"><span class="m3-mini-bar" style=${`width:${Math.round((t.pages / max) * 100)}%`}></span>${t.pages}</span></td>
            <td class="m3-path">${t.examples[0] || "–"}</td></tr>`)}
          ${r.unmatched?.count ? html`<tr class="m3-unmatched"><td><strong>No topic</strong></td><td>–</td><td class="num">${r.unmatched.count}</td>
            <td class="m3-path">${r.unmatched.examples.slice(0, 3).join(", ")}</td></tr>` : nothing}</tbody></table></div>` : nothing}
    </div>`;
  }

  private versionsCard(s: Data) {
    const H = h(), vs: Data[] = s.versions || [];
    if (!vs.length) return nothing;
    return html`<section class="m3-card">${cardHead("history", "Versions")}
      <ul class="m3-list divided">${vs.map((v, i) => html`<li class="m3-list-item">
        <span class="m3-lead">${i === 0 ? icon("circle-check", "tone-positive") : icon("history")}</span>
        <div class="m3-list-text"><div class="m3-list-headline">Version ${v.n}${i === 0 ? ", in use" : ""} · ${v.note}</div>
          <div class="m3-list-supporting">${H.fmtDateTime(v.at)} by ${v.by} · ${v.stats.topics} topics, ${v.stats.tasks} tasks, ${v.stats.personas} personas${v.stats.covered != null ? `, ${pct(v.stats.covered)} of pages covered` : ""}</div></div>
        <span class="m3-row-actions">
          <md-text-button @click=${() => download(`/api/sites/${s.id}/setup.yaml?v=${v.n}`)}>Download</md-text-button>
          ${i === 0 ? nothing : html`<md-text-button @click=${() => this.restore(v.n)}>Use again</md-text-button>`}</span>
      </li>`)}</ul></section>`;
  }

  private async restore(n: number) {
    if (!(await window.uxaUI?.confirm({ icon: "history", title: `Use version ${n} again?`, text: "It becomes a new version, and the analysis is rebuilt with it. Nothing is lost: the current version stays in the list.", confirm: "Use version " + n }))) return;
    try {
      const r = await send("POST", `/api/sites/${this.site.id}/versions/${n}/restore`);
      this.site = r.site;
      await legacy()?.refresh("Rebuilding the analysis…");
      window.uxaUI?.snackbar(`Version ${n} is in use again, as version ${r.version.n}`);
    } catch (e) { failed("Could not use that version", e); }
  }

  private followupCard(s: Data) {
    const f = this.followup;
    if (!f) return nothing;
    const none = !f.visited_count && !f.sitemap_count;
    return html`<section class="m3-card">${cardHead("search-x", "Pages without a topic")}
      ${none ? html`<p class="m3-body">${f.sitemap_pages ? "Every visited page and every page in the page list matches a rule." : "Every page visited in the last 30 days matches a rule."} Nothing to add.</p>`
        : html`<p class="m3-body">${f.visited_count ? html`<strong>${f.visited_count} visited ${f.visited_count === 1 ? "page" : "pages"}</strong> in the last 30 days` : ""}${f.visited_count && f.sitemap_count ? " and " : ""}${
          f.sitemap_count ? html`<strong>${f.sitemap_count} of ${f.sitemap_pages.toLocaleString("en")} pages</strong> in the page list` : ""} match no page rule,
          so the analysis can't tell what they are about. The follow-up prompt hands the current file and these pages to your AI assistant, which answers with an updated file to upload above.</p>
        <div class="m3-grid-2">
          ${f.visited.length ? html`<div><h3 class="m3-subhead">Most visited</h3><ul class="m3-path-list">${f.visited.slice(0, 8).map((x: Data) => html`<li><span class="m3-path">${x.path}</span><span class="m3-hint">${x.visits} visits</span></li>`)}</ul></div>` : nothing}
          ${f.sitemap_unmatched.length ? html`<div><h3 class="m3-subhead">From the page list</h3><ul class="m3-path-list">${f.sitemap_unmatched.slice(0, 8).map((p: string) => html`<li><span class="m3-path">${p}</span></li>`)}</ul></div>` : nothing}
        </div>
        <div class="m3-actions start"><md-filled-tonal-button @click=${() => copy(f.prompt, "Follow-up prompt copied. Paste it into your AI assistant.")}><span slot="icon">${icon("content-copy")}</span>Copy the follow-up prompt</md-filled-tonal-button>
          <md-text-button @click=${() => saveText(f.prompt, `${s.id}-followup-prompt.txt`)}>Download it</md-text-button></div>`}
    </section>`;
  }

  private async removeSite(s: Data) {
    if (!(await window.uxaUI?.confirm({ icon: "delete", title: `Remove ${s.name}?`, text: "The site disappears from the app for everyone. Its files and data are moved aside on the server, not deleted, so an admin can bring them back.", confirm: "Remove" }))) return;
    try { await send("DELETE", `/api/sites/${s.id}`); await legacy()?.refresh(""); window.uxaUI?.snackbar(`${s.name} removed`); this.go("sites", "all"); }
    catch (e) { failed("Could not remove the site", e); }
  }

  private sitePage() {
    const s = this.site;
    const back = html`<md-text-button @click=${() => this.go("sites", "all")}><span slot="icon">${icon("arrow-back")}</span>All sites</md-text-button>`;
    if (this.error) return html`${pageHeader("Site", undefined, back)}${this.errorCard()}`;
    if (!s || s.id !== this.item) return html`${pageHeader("Site", undefined, back)}<p class="m3-supporting">Loading…</p>`;
    const active = s.status === "active";
    const warn = !s.persistent ? html`<section class="m3-card m3-banner">${icon("circle-alert")}<p><strong>This server has no permanent storage.</strong>
      Sites added here and their setup files are lost at the next deploy. Attach a volume to the service to keep them.</p></section>` : nothing;
    if (!active) {
      const hasPages = s.pages.count > 0;
      return html`${pageHeader(`Set up ${s.name}`, `${s.domain} · the site starts once its setup file passes the check.`, back)}${warn}
        ${step(1, "Name and address", "done", nothing, html`<p class="m3-body">${s.name} · ${s.domain}</p>`)}
        ${step(2, "Page list", hasPages ? "done" : "open", this.pagesBody(s), this.pagesBody(s))}
        ${step(3, "Copy the prompt into an AI assistant", "open", this.promptBody(s))}
        ${step(4, "Upload the answer and check it", "open", this.uploadBody(s))}
        <div class="m3-actions start"><md-text-button @click=${() => this.removeSite(s)}>Remove this site</md-text-button></div>`;
    }
    return html`${pageHeader(s.name, html`${s.domain}${s.builtin ? " · ships with the app" : ""}${s.overridden ? ", setup changed here" : ""}`, back)}${warn}
      <section class="m3-card">${cardHead("file-text", "Setup file", html`<span class="m3-head-actions">
          <md-outlined-button @click=${() => download(`/api/sites/${s.id}/setup.yaml`)}><span slot="icon">${icon("download")}</span>Download</md-outlined-button>
          ${this.uploadOpen ? nothing : html`<md-filled-tonal-button @click=${() => { this.uploadOpen = true; }}><span slot="icon">${icon("upload")}</span>Upload a new version</md-filled-tonal-button>`}</span>`)}
        <p class="m3-body">The topics, roles, tasks, goals and persona hypotheses of this site, in one file. Download it, change it (by hand or with an AI
          assistant) and upload it again. Changes made under Goals, Page mapping and Tasks stay on top of it.</p>
        ${this.uploadOpen ? html`<div class="m3-upload-area">${this.uploadBody(s)}
          <div class="m3-actions start"><md-text-button @click=${() => { this.uploadOpen = false; this.answer = ""; this.result = null; }}>Cancel</md-text-button></div></div>` : nothing}
      </section>
      ${this.followupCard(s)}
      ${this.versionsCard(s)}
      <section class="m3-card">${cardHead("web", "Page list and first prompt")}
        ${this.pagesBody(s)}
        <div class="m3-actions start"><md-text-button @click=${() => this.copyPrompt(s)}>Copy the setup prompt again</md-text-button>
          <md-text-button @click=${() => download("/api/sites/template")}>Download the empty template</md-text-button></div>
      </section>
      ${!s.builtin ? html`<div class="m3-actions start"><md-text-button @click=${() => this.removeSite(s)}>Remove this site</md-text-button></div>` : nothing}`;
  }

  render(): TemplateResult {
    if (this.item === "new") return this.newPage();
    if (this.item) return this.sitePage();
    return this.listPage();
  }
}
customElements.define("uxa-sites", UxaSites);
