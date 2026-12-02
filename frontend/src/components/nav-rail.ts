// M3 Expressive navigation rail, in its three forms:
//   collapsed  96dp, icon in a pill-shaped active indicator with the label below (medium and expanded windows)
//   expanded   256dp, icon and label side by side, grouped under section headers (large windows)
//   modal      the expanded rail over a scrim, opened from the top app bar (compact windows)
// Material Web has no navigation rail, so this is built on its ripple and focus ring and the M3 tokens.
import { LitElement, css, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/ripple/ripple.js";
import "@material/web/focus/md-focus-ring.js";
import "@material/web/iconbutton/icon-button.js";
import type { Section } from "../nav";
import { SHORT } from "../nav";
import { iconStyles } from "../styles";

export type RailMode = "collapsed" | "expanded" | "modal";

export class UxaNavRail extends LitElement {
  static properties = {
    sections: { attribute: false },
    active: {},
    mode: { reflect: true },
    open: { type: Boolean, reflect: true },
    canExpand: { type: Boolean, attribute: "can-expand" },
    brand: {},
    back: {},
  };
  sections: Section[] = [];
  active = "";
  mode: RailMode = "expanded";
  open = false;
  canExpand = false;
  /** the rail's title, e.g. "Setup" in the setup area */
  brand = "UX Analytics";
  /** when set, a first item that leaves the area (e.g. "Back to insights") */
  back = "";

  private go(e: MouseEvent, id: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;   // let the browser open a new tab
    e.preventDefault();
    this.dispatchEvent(new CustomEvent("navigate", { detail: id, bubbles: true, composed: true }));
  }
  private leave(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    this.dispatchEvent(new CustomEvent("back", { bubbles: true, composed: true }));
  }
  private toggle() { this.dispatchEvent(new CustomEvent("toggle", { bubbles: true, composed: true })); }
  private close() { this.dispatchEvent(new CustomEvent("close", { bubbles: true, composed: true })); }

  updated(changed: Map<string, unknown>) {
    // the modal rail takes focus when it opens, so keyboard users land in it
    if (changed.has("open") && this.open && this.mode === "modal")
      (this.renderRoot.querySelector("[aria-current='page'], a") as HTMLElement | null)?.focus();
  }

  render() {
    const expanded = this.mode !== "collapsed";
    const header = html`<div class="header">
      ${this.mode === "modal" || this.canExpand ? html`<md-icon-button @click=${this.mode === "modal" ? this.close : this.toggle}
          aria-label=${this.mode === "collapsed" ? "Expand navigation" : this.mode === "modal" ? "Close navigation" : "Collapse navigation"}>
          ${unsafeHTML(ICON(this.mode === "collapsed" ? "menu" : "menu-open"))}</md-icon-button>` : nothing}
      ${expanded ? html`<span class="brand">${this.brand}</span>` : nothing}
    </div>`;
    const list = this.sections.map((s, si) => html`
      ${expanded ? html`<h2 class="section">${s.label}</h2>` : si ? html`<div class="gap"></div>` : nothing}
      ${s.items.map((d) => {
        const on = d.id === this.active;
        return html`<a href=${d.id === "overview" ? "/" : `/${d.id}`} class="item" aria-current=${on ? "page" : nothing}
            @click=${(e: MouseEvent) => this.go(e, d.id)}>
          <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
            ${unsafeHTML(ICON(d.icon, "", on))}${expanded ? html`<span class="label">${d.label}</span>` : nothing}</span>
          ${expanded ? nothing : html`<span class="label">${SHORT[d.id] || d.label}</span>`}
        </a>`;
      })}`);
    const back = this.back ? html`<a href="/" class="item back" @click=${(e: MouseEvent) => this.leave(e)}>
        <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
          ${unsafeHTML(ICON("arrow-back"))}${expanded ? html`<span class="label">${this.back}</span>` : nothing}</span>
        ${expanded ? nothing : html`<span class="label">Back</span>`}</a>` : nothing;
    const rail = html`<nav class="rail" aria-label=${this.back ? "Setup sections" : "Sections"}>${header}<div class="items">${back}${list}</div></nav>`;
    return this.mode === "modal"
      ? html`<div class="scrim" @click=${this.close}></div>
          <div class="modal" role="dialog" aria-modal="true" aria-label="Navigation" @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this.close()}>${rail}</div>`
      : rail;
  }

  static styles = [iconStyles, css`
    :host { display: block; }
    .rail { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; padding: 12px 0 24px; overflow-y: auto; scrollbar-width: thin; }
    .header { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 20px; margin-bottom: 8px; }
    :host([mode="collapsed"]) .header { justify-content: center; padding: 0; }
    .brand { font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand);
      font-weight: var(--md-sys-typescale-emphasized-title-large-weight); font-stretch: 95%; color: var(--md-sys-color-on-surface); white-space: nowrap; }
    .items { display: flex; flex-direction: column; }
    .section { margin: 16px 0 4px; padding: 0 36px; color: var(--md-sys-color-on-surface-variant);
      font: var(--md-sys-typescale-title-small-weight) var(--md-sys-typescale-title-small-size) / var(--md-sys-typescale-title-small-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-title-small-tracking); }
    .section:first-of-type { margin-top: 0; }
    .gap { height: 12px; }
    .back { margin-bottom: 8px; }
    a { text-decoration: none; color: var(--md-sys-color-on-surface-variant); outline: none; -webkit-tap-highlight-color: transparent; }
    .indicator { position: relative; display: flex; align-items: center; justify-content: center; border-radius: var(--md-sys-shape-corner-full);
      --md-focus-ring-shape: var(--md-sys-shape-corner-full);
      transition: background-color var(--md-sys-motion-spring-effects-fast-duration) var(--md-sys-motion-spring-effects-fast); }
    .ico { width: 24px; height: 24px; }
    .label { font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    [aria-current="page"] { color: var(--md-sys-color-on-surface); }
    [aria-current="page"] .indicator { background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); }
    [aria-current="page"] .label { font-weight: var(--md-sys-typescale-emphasized-label-large-weight); }

    /* collapsed: 56x32 indicator, label-medium underneath, 4dp between them */
    :host([mode="collapsed"]) .item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 0; }
    :host([mode="collapsed"]) .indicator { width: 56px; height: 32px; }
    :host([mode="collapsed"]) .label { font-size: var(--md-sys-typescale-label-medium-size); line-height: var(--md-sys-typescale-label-medium-line-height);
      letter-spacing: var(--md-sys-typescale-label-medium-tracking); text-align: center; max-width: 88px; }
    :host([mode="collapsed"]) [aria-current="page"] .indicator { animation: grow var(--md-sys-motion-spring-spatial-fast-duration) var(--md-sys-motion-spring-spatial-fast); }
    @keyframes grow { from { transform: scaleX(.5); } }

    /* expanded: full-width 56dp indicator holding icon and label */
    :host(:not([mode="collapsed"])) .item { display: block; padding: 0 20px; }
    :host(:not([mode="collapsed"])) .indicator { justify-content: flex-start; gap: 12px; height: 56px; padding: 0 16px; }

    /* modal: expanded rail over a scrim */
    :host([mode="modal"]) { position: fixed; inset: 0; z-index: 40; pointer-events: none; }
    :host([mode="modal"][open]) { pointer-events: auto; }
    .scrim { position: absolute; inset: 0; background: var(--md-sys-color-scrim); opacity: 0;
      transition: opacity var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    :host([open]) .scrim { opacity: .32; }
    .modal { position: absolute; inset: 0 auto 0 0; width: min(320px, 85vw); background: var(--md-sys-color-surface-container);
      border-radius: 0 var(--md-sys-shape-corner-large) var(--md-sys-shape-corner-large) 0; box-shadow: var(--md-sys-elevation-level1);
      transform: translateX(-105%); transition: transform var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    :host([open]) .modal { transform: none; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  `];
}
customElements.define("uxa-nav-rail", UxaNavRail);

declare global { interface HTMLElementTagNameMap { "uxa-nav-rail": UxaNavRail } }
