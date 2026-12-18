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
import { SHORT_SECTION } from "../nav";
import { pathFor } from "../router";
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
  brand = "Lumina";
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
    const logoMark = html`<span class="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none">
        <rect width="36" height="36" rx="10" fill="var(--rail-logo-bg, #2A0B6A)" stroke="var(--rail-logo-stroke, rgba(255,255,255,0.22))" stroke-width="1.2"/>
        <circle cx="14.5" cy="14.5" r="6.8" fill="var(--g1, #4A96D2)"/>
        <circle cx="22" cy="14.5" r="6.8" fill="var(--g2, #DB5197)"/>
        <circle cx="18.2" cy="21.5" r="6.8" fill="var(--g3, #4BBECF)"/>
        <circle cx="18.2" cy="16.8" r="2.6" fill="var(--rail-logo-core, #FFFBF6)"/>
      </svg>
    </span>`;
    const setupMark = html`<span class="setup-mark" aria-hidden="true">${unsafeHTML(ICON("settings"))}</span>`;
    const header = html`<div class="header">
      ${!expanded && !this.back ? html`<a href="/" class="brand-home" title="Lumina — Overview" aria-label="Lumina — Overview"
        @click=${(e: MouseEvent) => this.go(e, "overview")}>${logoMark}</a>` : !expanded && this.back ? setupMark : nothing}
      ${this.mode === "modal" || this.canExpand ? html`<md-icon-button class="rail-btn" @click=${this.mode === "modal" ? this.close : this.toggle}
          aria-label=${this.mode === "collapsed" ? "Expand navigation" : this.mode === "modal" ? "Close navigation" : "Collapse navigation"}>
          ${unsafeHTML(ICON(this.mode === "collapsed" ? "menu" : "menu-open"))}</md-icon-button>` : nothing}
      ${expanded ? html`<span class="brand-wrap">${this.back ? setupMark : logoMark}<span class="brand-text"><span class="brand">${this.brand}</span><span class="brand-sub">${this.back ? "Setup of this site" : "UX Insights"}</span></span></span>` : nothing}
    </div>`;
    // group names stay visible in every form: full in the expanded rail, a short word in the collapsed one
    // (the admin area), or just a gap (Insights, whose short labels already say enough)
    const item = (d: Section["items"][number]) => {
      const on = d.id === this.active;
      return html`<a href=${pathFor(d.id)} class="item" aria-current=${on ? "page" : nothing}
          aria-label=${!expanded && d.short ? d.label : nothing}
          @click=${(e: MouseEvent) => this.go(e, d.id)}>
        <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
          ${unsafeHTML(ICON(d.icon, "", on))}${expanded ? html`<span class="label">${d.label}</span>` : nothing}</span>
        ${expanded ? nothing : html`<span class="label">${d.short || d.label}</span>`}
      </a>`;
    };
    const head = (s: Section, si: number) => {
      if (expanded && this.sections.length > 1 && !s.footer) return html`<h2 class="section">${s.label}</h2>`;
      const short = SHORT_SECTION[s.label];
      if (!expanded && this.back && short) return html`<h2 class="section short" title=${s.label}>${short}</h2>`;
      return si && !s.footer ? html`<div class="gap"></div>` : nothing;
    };
    const main = this.sections.filter((s) => !s.footer), foot = this.sections.filter((s) => s.footer);
    const list = main.map((s, si) => html`${head(s, si)}${s.items.map(item)}`);
    const footer = foot.length ? html`<div class="footer">${foot.map((s) => s.items.map(item))}</div>` : nothing;
    // the top app bar has "Back to Insights" with its label; the modal rail on phones repeats it
    const back = this.back && this.mode === "modal" ? html`<a href="/" class="item back" @click=${(e: MouseEvent) => this.leave(e)}>
        <span class="indicator"><md-focus-ring part="focus-ring"></md-focus-ring><md-ripple></md-ripple>
          ${unsafeHTML(ICON("arrow-back"))}${expanded ? html`<span class="label">${this.back}</span>` : nothing}</span>
        ${expanded ? nothing : html`<span class="label">Back</span>`}</a>` : nothing;
    const rail = html`<nav class="rail ${this.back ? "is-setup" : ""}" aria-label=${this.back ? "Studio and admin sections" : "Sections"}>${header}<div class="items">${back}${list}</div>${footer}</nav>`;
    return this.mode === "modal"
      ? html`<div class="scrim" @click=${this.close}></div>
          <div class="modal" role="dialog" aria-modal="true" aria-label="Navigation" @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this.close()}>${rail}</div>`
      : rail;
  }

  static styles = [iconStyles, css`
    :host { display: block; }
    .rail { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; padding: 14px 0 24px; overflow-y: auto; scrollbar-width: thin;
      background: var(--lumina-rail-bg, var(--page)); color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      border-right: var(--lumina-rail-border, none); }
    .header { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 0 18px 12px; margin-bottom: 8px;
      border-bottom: 1px solid var(--lumina-rail-divider, transparent); }
    :host([mode="collapsed"]) .header { flex-direction: column; justify-content: center; gap: 6px; padding: 2px 0 12px; }
    .brand-home { display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; line-height: 0;
      transition: transform 150ms ease; }
    .brand-home .brand-mark, .brand-home .brand-mark svg { width: 38px; height: 38px; }
    .brand-home:hover { transform: scale(1.06); }
    .brand-home:focus-visible { outline: 2px solid var(--lumina-rail-ink, #fff); outline-offset: 3px; }
    .rail-btn { --md-icon-button-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface-variant));
      --md-icon-button-hover-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      --md-icon-button-focus-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      --md-icon-button-pressed-icon-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface));
      --md-icon-button-hover-state-layer-color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); }
    .brand-wrap { display: inline-flex; align-items: center; gap: 10px; min-width: 0; }
    .brand-mark { width: 32px; height: 32px; flex: none; display: inline-flex; line-height: 0; }
    .brand-mark svg { width: 32px; height: 32px; }
    .setup-mark { width: 32px; height: 32px; flex: none; display: inline-grid; place-items: center; border-radius: 8px;
      background: var(--lumina-rail-active-bg, var(--card)); border: 1px solid var(--lumina-rail-divider, var(--md-sys-color-outline-variant));
      color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); }
    .setup-mark .ico { width: 18px; height: 18px; }
    .brand-text { display: grid; gap: 1px; min-width: 0; }
    .brand { font-family: var(--font-display, var(--md-ref-typeface-brand)); font-size: 20px; line-height: 1.15;
      font-weight: 700; color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); white-space: nowrap; letter-spacing: -0.01em; }
    .brand-sub { font-size: 11px; line-height: 1.2; font-weight: 500; color: var(--lumina-rail-sub, var(--lumina-rail-muted, var(--md-sys-color-on-surface-variant)));
      letter-spacing: 0.02em; white-space: nowrap; }
    .items { display: flex; flex-direction: column; }
    .section { margin: 16px 0 6px; padding: 0 28px; color: var(--lumina-rail-muted, var(--md-sys-color-on-surface-variant));
      font: 600 12px / 16px var(--md-ref-typeface-plain); letter-spacing: 0.01em; }
    .section:first-of-type { margin-top: 4px; }
    .gap { height: 12px; }
    :host([mode="collapsed"]) .section.short { margin: 14px 0 4px; padding: 0; text-align: center; font-size: 10px; line-height: 14px;
      letter-spacing: 0.06em; text-transform: uppercase; }
    .footer { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--lumina-rail-divider, var(--md-sys-color-outline-variant)); }
    .back { margin-bottom: 8px; }
    a { text-decoration: none; color: var(--lumina-rail-link, var(--md-sys-color-on-surface-variant)); outline: none; -webkit-tap-highlight-color: transparent; }
    .indicator { position: relative; display: flex; align-items: center; justify-content: center; border-radius: var(--md-sys-shape-corner-full);
      --md-focus-ring-shape: var(--md-sys-shape-corner-full);
      --md-ripple-hover-color: var(--lumina-rail-ink, currentColor);
      --md-ripple-pressed-color: var(--lumina-rail-ink, currentColor);
      transition: background-color var(--md-sys-motion-spring-effects-fast-duration) var(--md-sys-motion-spring-effects-fast); }
    .ico { width: 22px; height: 22px; }
    .label { font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    [aria-current="page"] { color: var(--lumina-rail-ink, var(--md-sys-color-on-surface)); }
    [aria-current="page"] .indicator { background: var(--lumina-rail-active-bg, var(--md-sys-color-secondary-container));
      color: var(--lumina-rail-active-ink, var(--md-sys-color-on-secondary-container));
      box-shadow: var(--lumina-rail-active-shadow, none); }
    [aria-current="page"] .label { font-weight: 700; }

    /* Option B Setup rail: recessed light/graphite shell with crisp left accent bar on active row */
    .rail.is-setup .back { padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px solid var(--lumina-rail-divider, var(--md-sys-color-outline-variant)); }
    .rail.is-setup .back .indicator { height: 38px; border: 1px solid var(--lumina-rail-divider, var(--md-sys-color-outline-variant));
      background: color-mix(in srgb, var(--lumina-rail-active-bg, #fff) 65%, transparent); color: var(--lumina-rail-ink); }
    .rail.is-setup .back:hover .indicator { background: var(--lumina-rail-active-bg, #fff); }
    .rail.is-setup [aria-current="page"] .indicator { border: 1px solid var(--lumina-rail-divider, transparent); }
    :host(:not([mode="collapsed"])) .rail.is-setup .indicator { height: 40px; padding: 0 12px 0 14px; }
    :host(:not([mode="collapsed"])) .rail.is-setup [aria-current="page"] .indicator::before { content: ""; position: absolute; left: 0; top: 7px; bottom: 7px;
      width: 3px; border-radius: 0 3px 3px 0; background: var(--md-sys-color-primary); }

    /* collapsed: slim 80px rail with 48x32 active indicator, concise label underneath */
    :host([mode="collapsed"]) .item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 5px 0; }
    :host([mode="collapsed"]) .indicator { width: 48px; height: 32px; }
    :host([mode="collapsed"]) .label { font-size: 11px; line-height: 14px;
      letter-spacing: 0.01em; text-align: center; max-width: 74px; }
    :host([mode="collapsed"]) [aria-current="page"] .indicator { animation: grow var(--md-sys-motion-spring-spatial-fast-duration) var(--md-sys-motion-spring-spatial-fast); }
    @keyframes grow { from { transform: scaleX(.5); } }

    /* expanded: full-width 48dp indicator holding icon and label */
    :host(:not([mode="collapsed"])) .item { display: block; padding: 2px 16px; }
    :host(:not([mode="collapsed"])) .indicator { justify-content: flex-start; gap: 12px; height: 48px; padding: 0 16px; border-radius: var(--lumina-rail-item-radius, 14px); --md-focus-ring-shape: var(--lumina-rail-item-radius, 14px); }

    /* modal: expanded rail over a scrim */
    :host([mode="modal"]) { position: fixed; inset: 0; z-index: 40; pointer-events: none; }
    :host([mode="modal"][open]) { pointer-events: auto; }
    .scrim { position: absolute; inset: 0; background: var(--md-sys-color-scrim); opacity: 0;
      transition: opacity var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    :host([open]) .scrim { opacity: .32; }
    .modal { position: absolute; inset: 0 auto 0 0; width: min(320px, 85vw); background: var(--lumina-rail-bg, var(--md-sys-color-surface-container));
      border-radius: 0 var(--md-sys-shape-corner-large) var(--md-sys-shape-corner-large) 0; box-shadow: var(--md-sys-elevation-level1); overflow: hidden;
      transform: translateX(-105%); transition: transform var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    :host([open]) .modal { transform: none; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  `];
}
customElements.define("uxa-nav-rail", UxaNavRail);

declare global { interface HTMLElementTagNameMap { "uxa-nav-rail": UxaNavRail } }
