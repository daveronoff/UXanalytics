// The parts of the global context that every Insights page shares, besides the persona and period chips:
//   <uxa-evidence-button>  "Evidence" in the top app bar at every window size: what Measured, Derived and
//                          Assumed mean, in a small popover (it replaces the legend that hid below 1200px)
//   <uxa-scope-badge>      "Site-wide" where the persona chip would be, on pages whose numbers don't change
//                          with the persona, so the focus doesn't seem to vanish
// Both render into light DOM, so the evidence markers keep the dashboard's own styles (uxa/web/app.css).
import { LitElement, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { legacy } from "../legacy";

/* eslint-disable @typescript-eslint/no-explicit-any */
const BASES: [string, string, string][] = [
  ["measured", "Measured", "Counted directly in the connected data. Numbers without a marker are measured."],
  ["derived", "Derived", "Calculated from measured data by a fixed rule."],
  ["assumption", "Assumed", "Our interpretation of the data. Check it before acting on it."],
];

let seq = 0;

export class UxaEvidenceButton extends LitElement {
  static properties = { open: { state: true } };
  open = false;
  private popId = `ev-pop-${++seq}`;
  private onDoc = (e: Event) => { if (this.open && !this.contains(e.target as Node)) this.open = false; };
  private onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && this.open) { this.open = false; this.querySelector<HTMLElement>("button")?.focus(); }
  };
  createRenderRoot() { return this; }
  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.onDoc);
    document.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this.onDoc);
    document.removeEventListener("keydown", this.onKey);
  }
  render() {
    const ev = (legacy() as any)?.h?.ev as ((c: any) => string) | undefined;
    return html`<button type="button" class="ev-btn" aria-expanded=${String(this.open)} aria-controls=${this.popId}
        title="What the evidence markers mean" @click=${() => { this.open = !this.open; }}>
        ${unsafeHTML(ICON("info", "sm"))}<span class="ev-btn-label">Evidence</span></button>
      ${this.open ? html`<div class="ev-pop" id=${this.popId} role="dialog" aria-label="Evidence markers">
        <p class="ev-pop-title">How sure is a number?</p>
        <ul>${BASES.map(([b, label, help]) => html`<li>
          <span class="ev-pop-mark">${ev ? unsafeHTML(ev({ basis: b }).replace(/ tabindex="0"/, "")) : label}</span>
          <span><strong>${label}.</strong> ${help}</span></li>`)}</ul>
        <p class="ev-pop-note">Assumed markers show their confidence as 1 to 3 bars. Hover or focus a marker on a card for its reasoning.</p>
      </div>` : nothing}`;
  }
}
customElements.define("uxa-evidence-button", UxaEvidenceButton);

export class UxaScopeBadge extends LitElement {
  static properties = { scope: {} };
  scope = "all";
  createRenderRoot() { return this; }
  render() {
    const p = this.scope && this.scope !== "all" ? (legacy() as any)?.h?.persona?.(this.scope) : null;
    const tip = p ? `These numbers are for all visitors. Your focus on ${p.alias} comes back on pages that use it.`
      : "These numbers are for all visitors: this page doesn't change with the persona.";
    return html`<span class="m3-scope-badge" title=${tip}>${unsafeHTML(ICON("globe", "sm"))}<span>Scope: Site-wide</span>
      <span class="sr-only">. ${tip}</span></span>`;
  }
}
customElements.define("uxa-scope-badge", UxaScopeBadge);
