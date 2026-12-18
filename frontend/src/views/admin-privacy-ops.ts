// Studio › GDPR operations & audit (admins): the data-subject rights and the audit trail that the privacy
// page only describes. Look up what is held about one visitor id (export) or erase it, each answer in the
// page, and search the audit log of everything changed or looked up. Both use the existing
// /api/dsar/export, /api/dsar/erase and /api/privacy/audit endpoints; an erase asks first and is logged.
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import { LightView, cardHead, h, icon, pageHeader, statRow, type Data } from "./ui";
import { legacy } from "../state";
import { failed, getJson, guard, send, val } from "./settings-ui";

const PAGE = 25;
const ACTION_LABEL: Record<string, string> = {
  dsar_export: "Data export (DSAR)", dsar_erase: "Erasure (DSAR)", share_link_created: "Share link made", share_link_revoked: "Share link revoked",
  draft_created: "Hypothesis drafted", draft_accepted: "Hypothesis accepted", connector: "Connector changed",
};
const label = (a: string) => ACTION_LABEL[a] || a.replace(/_/g, " ");

export class UxaAdminPrivacyOps extends LightView {
  static properties = { ...LightView.properties, entries: { state: true }, filter: { state: true }, query: { state: true }, page: { state: true },
    source: { state: true }, visitor: { state: true }, result: { state: true }, busy: { state: true }, error: { state: true } };
  entries: Data[] | null = null;
  filter = "";
  query = "";
  page = 0;
  source = "ga4";
  visitor = "";
  /** the answer of the last export or erase */
  result: { kind: "export" | "erase"; id: string; body: Data } | null = null;
  busy = false;
  error = "";
  private release?: () => void;

  /** a typed visitor id that was not looked up yet */
  get hasChanges() { return !!this.visitor.trim() && !this.result; }
  connectedCallback() { super.connectedCallback(); this.release = guard(this); this.load(); }
  disconnectedCallback() { super.disconnectedCallback(); this.release?.(); }

  private async load() {
    try { this.entries = await getJson("/api/privacy/audit?limit=1000"); this.error = ""; }
    catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  // ---------------------------------------------------------------- DSAR
  private async run(kind: "export" | "erase") {
    const id = this.visitor.trim(), source = this.source.trim();
    if (!id || !source) return;
    if (kind === "erase" && !(await window.uxaUI?.confirm({ icon: "delete", title: "Erase this visitor's data?",
      text: `Every stored visit of the id “${id}” from ${source} is deleted, and the analysis is rebuilt without it. This can't be undone. The erasure is written to the audit log (without the id).`,
      confirm: "Erase" }))) return;
    this.busy = true;
    try {
      const body = await send("POST", `/api/dsar/${kind}`, { source, visitor_id: id });
      this.result = { kind, id, body };
      if (kind === "erase") await legacy()?.refresh("Rebuilding the analysis without that visitor…");
      await this.load();
      window.uxaUI?.snackbar(kind === "erase" ? `${body.sessions_deleted} visits erased` : `${body.sessions.length} visits found`);
    } catch (e) { failed(kind === "erase" ? "Could not erase the data" : "Could not look up the data", e); }
    finally { this.busy = false; }
  }

  private download() {
    const r = this.result;
    if (!r || r.kind !== "export") return;
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([JSON.stringify(r.body, null, 2)], { type: "application/json" })), download: "dsar-export.json" });
    a.click(); URL.revokeObjectURL(a.href);
  }

  private dsar(d: Data) {
    const ids = [...new Set<string>(["ga4", "mouseflow", ...((d.connectors as Data[]) || []).filter((c) => c.status === "connected").map((c) => c.id as string)])];
    const r = this.result;
    return html`<section class="m3-card" id="dsar">
      ${cardHead("id-card", "Data-subject requests")}
      <p class="m3-body">Someone asks what the site holds about them, or asks to be erased. Enter the id as their source knows it (for Google Analytics the client id,
        the value of the <code>_ga</code> cookie). The app finds the matching pseudonyms and works only on those. The id is not stored.</p>
      <form class="m3-event-form" @submit=${(e: Event) => { e.preventDefault(); this.run("export"); }}>
        <label class="m3-field"><span>Source</span><input list="dsar-sources" .value=${this.source} required @input=${(e: Event) => { this.source = val(e); }}>
          <datalist id="dsar-sources">${ids.map((i) => html`<option value=${i}></option>`)}</datalist></label>
        <label class="m3-field grow"><span>Visitor id</span><input .value=${this.visitor} required autocomplete="off" spellcheck="false" placeholder="1234567890.1700000000"
          @input=${(e: Event) => { this.visitor = val(e); this.result = null; }}></label>
        <div class="m3-actions">
          <md-filled-tonal-button type="submit" ?disabled=${this.busy || !this.visitor.trim()}><span slot="icon">${icon("download", "", false)}</span>Look up (export)</md-filled-tonal-button>
          <md-outlined-button type="button" ?disabled=${this.busy || !this.visitor.trim()} @click=${() => this.run("erase")}><span slot="icon">${icon("delete", "", false)}</span>Erase</md-outlined-button>
        </div>
      </form>
      ${r ? html`<div class="m3-banner ${r.kind === "erase" ? "tonal" : ""}" role="status">${icon(r.kind === "erase" ? "circle-check" : "info")}
        <p>${r.kind === "erase" ? html`<strong>${r.body.sessions_deleted} stored visits erased</strong> for that id.`
          : html`<strong>${r.body.sessions.length} stored visits</strong> found for that id. ${r.body.note}`}</p>
        ${r.kind === "export" && r.body.sessions.length ? html`<md-text-button @click=${() => this.download()}>Download as JSON</md-text-button>` : nothing}</div>` : nothing}
    </section>`;
  }

  // ---------------------------------------------------------------- audit log
  private detail(x: Data) {
    return Object.entries((x.detail || {}) as Record<string, unknown>).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`).join(" · ");
  }

  private audit() {
    const H = h(), all = this.entries;
    if (this.error) return html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p><md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
    if (!all) return html`<section class="m3-card"><p class="m3-supporting">Loading the audit log…</p></section>`;
    const actions = [...new Set(all.map((x) => x.action as string))].sort();
    const q = this.query.trim().toLowerCase();
    const rows = all.filter((x) => (!this.filter || x.action === this.filter) && (!q || `${label(x.action)} ${this.detail(x)}`.toLowerCase().includes(q)));
    const pages = Math.max(1, Math.ceil(rows.length / PAGE)), page = Math.min(this.page, pages - 1);
    const shown = rows.slice(page * PAGE, (page + 1) * PAGE);
    return html`<section class="m3-card" id="audit">
      ${cardHead("history", "Audit log", html`<span class="m3-hint">${rows.length} of ${all.length}${all.length >= 1000 ? " (the newest 1,000)" : ""}</span>`)}
      <div class="m3-event-form">
        <label class="m3-field"><span>Kind</span><select .value=${this.filter} @change=${(e: Event) => { this.filter = val(e); this.page = 0; }}>
          <option value="" ?selected=${!this.filter}>Everything</option>${actions.map((a) => html`<option value=${a} ?selected=${this.filter === a}>${label(a)}</option>`)}</select></label>
        <label class="m3-field grow"><span>Search</span><input type="search" .value=${this.query} placeholder="A name, a connector, an e-mail" @input=${(e: Event) => { this.query = val(e); this.page = 0; }}></label>
      </div>
      ${rows.length ? html`<div class="m3-table-wrap" tabindex="0" role="region" aria-label="Audit log"><table class="m3-table m3-card-table">
        <thead><tr><th scope="col">When</th><th scope="col">What</th><th scope="col">Details</th></tr></thead>
        <tbody>${shown.map((x) => html`<tr><td data-label="When">${H.fmtDateTime(x.ts)}</td><th scope="row">${label(x.action)}</th><td data-label="Details">${this.detail(x) || "–"}</td></tr>`)}</tbody></table></div>
        <div class="m3-actions">
          <span class="m3-hint" role="status">Page ${page + 1} of ${pages}</span>
          <md-text-button ?disabled=${page === 0} @click=${() => { this.page = page - 1; }}>Newer</md-text-button>
          <md-text-button ?disabled=${page >= pages - 1} @click=${() => { this.page = page + 1; }}>Older</md-text-button></div>`
        : html`<p class="m3-supporting">No entry matches.</p>`}
    </section>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), p = d.privacy;
    return html`
      ${pageHeader("GDPR operations & audit", "Answer data-subject requests and see who changed or looked up what. How data is filtered and pseudonymised is described under Trust & GDPR.")}
      ${statRow([
        { icon: "calendar", label: "Retention", value: `${p.retention_days} days` },
        { icon: "lock", label: "Pseudonyms rotate", value: String(p.pseudonym_rotation) },
        { icon: "users", label: "k-anonymity", value: `k = ${p.k_anonymity}` },
        { icon: "eye", label: "Breakdown cells hidden", value: H.num(p.cells_suppressed) },
      ])}
      ${p.using_dev_secret ? html`<section class="m3-card m3-banner error">${icon("triangle-alert")}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data; with the development secret, pseudonyms can be reproduced by anyone.</p></section>` : nothing}
      ${this.dsar(d)}
      ${this.audit()}`;
  }
}
customElements.define("uxa-admin-privacy-ops", UxaAdminPrivacyOps);
