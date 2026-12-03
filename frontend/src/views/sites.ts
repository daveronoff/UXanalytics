// Setup › Sites (admins only): every website this app analyses. Each site has its own data, its own
// setup (connectors, goals, page mapping, tasks, personas) and its own access; the switcher in the top
// app bar changes which one the app shows. Here admins also set which live sources belong to the site.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import { legacy, type SiteRef } from "../legacy";
import { LightView, cardHead, icon, pageHeader, type Data } from "./ui";
import { failed, getJson, val } from "./settings-ui";

export function openSite(id: string, tab = "overview") {
  document.cookie = `uxa_site=${encodeURIComponent(id)}; path=/; max-age=${400 * 86400}; samesite=lax`;
  location.assign(`/${tab === "overview" ? "" : tab}`);
}

export class UxaSites extends LightView {
  static properties = { ...LightView.properties, live: { state: true }, draft: { state: true }, error: { state: true } };
  live: Data = null;
  draft: Data = null;
  error = "";

  connectedCallback() { super.connectedCallback(); this.load(); }
  protected async load() {
    try { this.live = await getJson("/api/sites/live"); this.draft = { ...this.live.ids }; this.error = ""; }
    catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  protected get sites(): SiteRef[] { return legacy()?.me()?.sites || []; }

  protected siteRow(s: SiteRef) {
    const what = s.status !== "active" ? "setup not finished" : s.demo ? "demo data" : "own data";
    return html`<li class="m3-list-item">
      <span class="m3-lead">${icon("web")}</span>
      <div class="m3-list-text"><div class="m3-list-headline">${s.name}${s.current ? ", shown now" : ""}</div>
        <div class="m3-list-supporting">${[s.domain, what, s.builtin ? "ships with the app" : ""].filter(Boolean).join(" · ")}</div></div>
      <span class="m3-row-actions">${this.rowActions(s)}</span>
    </li>`;
  }

  /** what can be done with one site (PR 2 adds the setup file) */
  protected rowActions(s: SiteRef) {
    return s.current || s.status !== "active" ? nothing : html`<md-text-button @click=${() => openSite(s.id, "sites")}>Open</md-text-button>`;
  }

  protected listCard() {
    return html`<section class="m3-card">${cardHead("web", "Sites")}
      <ul class="m3-list divided">${this.sites.map((s) => this.siteRow(s))}</ul>
      <p class="m3-note">Each site keeps its own visits, goals, page mapping, tasks, personas and audit log. Accounts are shared:
        under Users you can limit an account to some sites, with a role per site.</p></section>`;
  }

  private liveCard() {
    const cur = this.sites.find((s) => s.current);
    if (this.error) return html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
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
      const r = await fetch("/api/sites/live", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(this.draft) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.detail || `Something went wrong on the server (${r.status}). Try again`);
      this.live = d; this.draft = { ...d.ids };
      window.uxaUI?.snackbar("Saved. The next sync uses these sources.");
    } catch (e) { failed("Could not save the live sources", e); }
  }

  protected extra(): unknown { return nothing; }
  protected headerAction(): unknown { return nothing; }

  render() {
    return html`${pageHeader("Sites", "Every website this app analyses. Switch between them with the site name in the top bar.", this.headerAction() as never)}
      ${this.extra()}
      ${this.listCard()}
      ${this.liveCard()}`;
  }
}
customElements.define("uxa-sites", UxaSites);
