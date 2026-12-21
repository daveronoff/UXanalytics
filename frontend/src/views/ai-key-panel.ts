// The status panel of "AI drafting with Claude" in Connectors: admins paste a Claude API key, test it and
// remove it. The key goes to the server once and never comes back: the panel only ever shows its last 4
// characters. Other roles see whether drafting is on, without the key details.
import { LitElement, html, nothing } from "lit";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/textfield/outlined-text-field.js";
import type { MdOutlinedTextField } from "@material/web/textfield/outlined-text-field.js";
import { h, icon, type Data } from "./ui";
import { getJson, send } from "../api";
import { legacy } from "../state";

const URL = "/api/admin/ai-key";

export class UxaAiKeyPanel extends LitElement {
  static properties = { on: { type: Boolean }, st: { state: true }, busy: { state: true }, note: { state: true }, editing: { state: true } };
  /** is drafting with Claude on (from the connector list)? */
  on = false;
  st: Data | null = null;
  busy = "";
  note: { ok: boolean; text: string } | null = null;
  editing = false;
  private asked = false;

  createRenderRoot() { return this; }   // light DOM: the app's M3 styles apply

  connectedCallback() {
    super.connectedCallback();
    if (!this.asked && legacy()?.can("admin")) { this.asked = true; this.load(); }
  }

  private async load() {
    try { this.st = await getJson(URL); } catch { this.st = null; }
  }

  private get field() { return this.querySelector<MdOutlinedTextField>("md-outlined-text-field[data-ai-key]"); }

  private async saveKey(e: Event) {
    e.preventDefault();
    const key = (this.field?.value || "").trim();
    if (!key) { this.note = { ok: false, text: "Paste the key first." }; return; }
    this.busy = "save"; this.note = null;
    try {
      const r = await send("PUT", URL, { key });
      if (this.field) this.field.value = "";
      this.st = r; this.editing = false;
      this.note = r.test?.ok ? { ok: true, text: "Saved and checked with Anthropic. Drafting with Claude is on." }
        : { ok: false, text: `Saved, but not checked: ${r.test?.error || "Anthropic could not be reached"}. Test it again later.` };
      await legacy()?.refresh("Switching on drafting with Claude…");
    } catch (err) {
      this.note = { ok: false, text: err instanceof Error ? err.message : String(err) };
    } finally { this.busy = ""; }
  }

  private async testKey() {
    this.busy = "test"; this.note = null;
    try {
      const r = await send("POST", `${URL}/test`);
      this.note = { ok: true, text: r.note || `The key works${r.name ? ` (${r.name} is available)` : ""}.` };
    } catch (err) {
      this.note = { ok: false, text: err instanceof Error ? err.message : String(err) };
    } finally { this.busy = ""; }
  }

  private async removeKey() {
    const ok = await window.uxaUI?.confirm({ title: "Remove the Claude API key?", icon: "key",
      text: this.st?.env_fallback ? "The app then uses the key set on the server (ANTHROPIC_API_KEY)."
        : "Drafting with Claude switches off, and new drafts are written by rules. Drafts you already have stay.",
      confirm: "Remove" });
    if (!ok) return;
    this.busy = "remove"; this.note = null;
    try {
      this.st = await send("DELETE", URL);
      window.uxaUI?.snackbar("Claude API key removed");
      await legacy()?.refresh("Updating drafting…");
    } catch (err) {
      this.note = { ok: false, text: err instanceof Error ? err.message : String(err) };
    } finally { this.busy = ""; }
  }

  render() {
    const H = h(), st = this.st, admin = !!legacy()?.can("admin");
    const title = this.on ? "Drafting with Claude is on" : "Drafting with Claude is off";
    const source = !admin ? (this.on ? "Groups nothing explains yet get a drafted persona hypothesis" : "Drafts are written by rules from the same data. An admin can add a Claude API key.")
      : this.on ? "Groups nothing explains yet get a drafted persona hypothesis"
      : "Drafts are written by rules from the same data. Add a Claude API key to switch Claude on.";
    const facts: [string, unknown][] = [];
    if (admin && st) {
      facts.push(["API key", st.source === "admin" ? html`<code>sk-ant-…${st.last4}</code><div class="m3-hint">Saved in the app, encrypted</div>`
        : st.unreadable ? html`Can't be read<div class="m3-hint">The server's secret changed. Save the key again.</div>`
        : st.source === "env" ? html`From the server<div class="m3-hint">ANTHROPIC_API_KEY</div>` : "None"]);
      if (st.saved && st.set_at) facts.push(["Saved", html`${H.fmtDateTime(st.set_at)}${st.set_by ? html`<div class="m3-hint">by ${st.set_by}</div>` : nothing}`]);
      if (st.source === "admin" && st.env_fallback) facts.push(["Fallback", html`ANTHROPIC_API_KEY<div class="m3-hint">Used if you remove the key here</div>`]);
    }
    const hasKey = !!st && (st.source === "admin" || st.source === "env");
    const showForm = admin && st && (this.editing || st.source !== "admin");
    return html`<section class="m3-live" aria-label="AI drafting with Claude: status">
      <div class="m3-live-head"><div><h4 class="m3-live-title">${title}</h4><p class="m3-live-source">${source}</p></div></div>
      ${facts.length ? html`<dl class="m3-facts">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : nothing}
      ${showForm ? html`<form class="m3-link-import" @submit=${this.saveKey}>
          <div class="m3-link-row">
            <md-outlined-text-field data-ai-key label=${st.source === "admin" ? "New Claude API key" : "Claude API key"} type="password"
              autocomplete="off" spellcheck="false" placeholder="sk-ant-…" ?disabled=${!!this.busy}></md-outlined-text-field>
            <md-filled-tonal-button type="submit" ?disabled=${!!this.busy}><span slot="icon">${icon("key", "", false)}</span>${this.busy === "save" ? "Checking…" : "Save key"}</md-filled-tonal-button>
            ${this.editing ? html`<md-text-button type="button" @click=${() => { this.editing = false; }}>Cancel</md-text-button>` : nothing}
          </div>
          <p class="m3-note">Create a key in the Claude Console under API keys. The key is checked with Anthropic, then stored encrypted on the server.
            Nobody can see it again here, only its last 4 characters.</p>
        </form>` : nothing}
      ${admin && hasKey && !this.editing ? html`<div class="m3-actions">
          <md-outlined-button @click=${this.testKey} ?disabled=${!!this.busy}><span slot="icon">${icon("circle-check", "", false)}</span>${this.busy === "test" ? "Testing…" : "Test key"}</md-outlined-button>
          ${st.source === "admin" ? html`
            <md-text-button @click=${() => { this.editing = true; this.note = null; }} ?disabled=${!!this.busy}>Replace key</md-text-button>
            <md-text-button @click=${this.removeKey} ?disabled=${!!this.busy}>Remove key</md-text-button>` : nothing}
        </div>` : nothing}
      ${this.note ? html`<p class="m3-note m3-inline-note" role="status">${icon(this.note.ok ? "circle-check" : "triangle-alert", "sm")}<span>${this.note.text}</span></p>` : nothing}
    </section>`;
  }
}
customElements.define("uxa-ai-key-panel", UxaAiKeyPanel);
