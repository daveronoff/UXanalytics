// The app shell: adaptive navigation, top app bar, persona filter and theme settings, with the
// current view slotted in. Layout follows the M3 window size classes:
//   compact  < 600   top app bar with a menu button, modal navigation rail
//   medium   600-839 and expanded 840-1199: collapsed navigation rail (96dp)
//   large    >= 1200 expanded navigation rail (256dp), which the person can collapse
import { LitElement, css, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import "@material/web/divider/divider.js";
import "@material/web/ripple/ripple.js";
import "@material/web/focus/md-focus-ring.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import "./nav-rail";
import type { RailMode } from "./nav-rail";
import { legacy, type AnalysisData, type Persona, type ViewState } from "../legacy";
import { sections } from "../nav";
import { format, parse } from "../router";
import { theme, type Contrast, type ThemeMode } from "../theme";
import { iconStyles } from "../styles";

type SizeClass = "compact" | "medium" | "expanded" | "large";
const QUERIES: [SizeClass, string][] = [["large", "(min-width: 1200px)"], ["expanded", "(min-width: 840px)"], ["medium", "(min-width: 600px)"]];
const store = { get: (k: string, d: string) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } } };

export class UxaAppShell extends LitElement {
  static properties = {
    size: { state: true }, view: { state: true }, data: { state: true }, navOpen: { state: true },
    railExpanded: { state: true }, scrolled: { state: true }, themeMode: { state: true }, contrast: { state: true },
  };
  size: SizeClass = "large";
  view: ViewState = parse();
  data: AnalysisData | null = null;
  navOpen = false;
  railExpanded = store.get("uxa-rail", "expanded") === "expanded";
  scrolled = false;
  themeMode: ThemeMode = theme.mode();
  contrast: Contrast = theme.contrast();
  private firstRender = true;
  private popping = false;

  connectedCallback() {
    super.connectedCallback();
    const measure = () => { this.size = QUERIES.find(([, q]) => matchMedia(q).matches)?.[0] ?? "compact"; if (this.size !== "compact") this.navOpen = false; };
    QUERIES.forEach(([, q]) => matchMedia(q).addEventListener("change", measure));
    measure();
    window.addEventListener("uxa:data", (e) => { this.data = e.detail; });
    window.addEventListener("uxa:render", (e) => this.onRender(e.detail));
    window.addEventListener("popstate", () => { const s = parse(); this.popping = true; legacy()?.navigate(s.tab, s.scope); this.popping = false; });
    window.addEventListener("scroll", () => { this.scrolled = window.scrollY > 4; }, { passive: true });
    // the views may have rendered before this module loaded
    const b = legacy(); if (b?.data()) { this.data = b.data(); this.onRender(b.state()); }
  }

  private onRender(v: ViewState) {
    this.view = v;
    const b = legacy();
    const url = format({ tab: v.tab, scope: v.scope === "all" || !b ? v.scope : b.slug(v.scope) }), here = location.pathname + location.search;
    if (url !== here) {
      if (this.firstRender || this.popping) history.replaceState(null, "", url); else history.pushState(null, "", url);
    }
    this.firstRender = false;
    const d = sections(!!this.data?.available.organizations).flatMap((s) => s.items).find((x) => x.id === v.tab);
    document.title = `${d ? d.label : "UX Analytics"} · UX Analytics`;
  }

  private get railMode(): RailMode {
    if (this.size === "compact") return "modal";
    return this.size === "large" && this.railExpanded ? "expanded" : "collapsed";
  }

  private navigate(tab: string, scope = this.view.scope) {
    this.navOpen = false;
    legacy()?.navigate(tab, scope);
    window.scrollTo(0, 0);
  }

  private toggleRail() {
    if (this.size !== "large") return;
    this.railExpanded = !this.railExpanded;
    store.set("uxa-rail", this.railExpanded ? "expanded" : "collapsed");
  }

  private openMenu(id: string) {
    const m = this.renderRoot.querySelector<MdMenu>(`#${id}`);
    if (m) m.open = !m.open;
  }

  private personaFilter() {
    const b = legacy(), d = this.data;
    if (!b || !d || !b.scoped(this.view.tab)) return nothing;
    const p = d.personas.find((x) => x.id === this.view.scope);
    const pick = (id: string) => this.navigate(this.view.tab, id);
    const item = (x: Persona) => html`<md-menu-item ?selected=${x.id === this.view.scope} @click=${() => pick(x.id)}>
        <span slot="start" class="av">${unsafeHTML(b.avatar(x, 32))}</span>
        <div slot="headline">${x.alias}</div><div slot="supporting-text">${x.title}, ${Math.round(100 * x.share)}%</div>
      </md-menu-item>`;
    return html`<span class="anchor">
      <button id="persona-anchor" class="filter ${p ? "selected" : ""}" style=${p ? `--gc: var(--g${p.group.color})` : ""}
          aria-haspopup="menu" aria-label=${`Focus: ${p ? `${p.alias}, ${p.title}` : "All visitors"}. Change focus`} @click=${() => this.openMenu("persona-menu")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${p ? html`<span class="av">${unsafeHTML(b.avatar(p, 24))}</span>` : unsafeHTML(ICON("users"))}
        <span class="filter-label">${p ? p.alias : "All visitors"}</span>${unsafeHTML(ICON("arrow-drop-down"))}
      </button>
      <md-menu id="persona-menu" anchor="persona-anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.view.scope === "all"} @click=${() => pick("all")}>
          <span slot="start" class="av">${unsafeHTML(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">Every tab shows the whole audience</div></md-menu-item>
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${d.personas.map(item)}
      </md-menu></span>`;
  }

  private themeMenu() {
    const modes: [ThemeMode, string, string][] = [["system", "System default", "theme-auto"], ["light", "Light", "light-mode"], ["dark", "Dark", "dark-mode"]];
    const contrasts: [Contrast, string][] = [["standard", "Standard contrast"], ["medium", "Medium contrast"], ["high", "High contrast"]];
    const check = (on: boolean) => html`<span slot="start" class="check">${on ? unsafeHTML(ICON("check")) : nothing}</span>`;
    const icon = modes.find(([m]) => m === this.themeMode)![2];
    return html`<span class="anchor">
      <md-icon-button id="theme-anchor" aria-label="Theme and contrast" aria-haspopup="menu" @click=${() => this.openMenu("theme-menu")}>${unsafeHTML(ICON(icon))}</md-icon-button>
      <md-menu id="theme-menu" anchor="theme-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        ${modes.map(([m, label]) => html`<md-menu-item ?selected=${m === this.themeMode} @click=${() => { theme.setMode(m); this.themeMode = m; }}>
          ${check(m === this.themeMode)}<div slot="headline">${label}</div></md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${contrasts.map(([c, label]) => html`<md-menu-item ?selected=${c === this.contrast} @click=${() => { theme.setContrast(c); this.contrast = c; }}>
          ${check(c === this.contrast)}<div slot="headline">${label}</div></md-menu-item>`)}
      </md-menu></span>`;
  }

  render() {
    const mode = this.railMode;
    const site = this.data?.site.name;
    return html`
      <uxa-nav-rail class="nav" .sections=${sections(!!this.data?.available.organizations)} .active=${this.view.tab} .mode=${mode}
        ?open=${this.navOpen} ?can-expand=${this.size === "large"}
        @navigate=${(e: CustomEvent<string>) => this.navigate(e.detail)} @toggle=${this.toggleRail} @close=${() => { this.navOpen = false; }}></uxa-nav-rail>
      <div class="body" data-rail=${mode}>
        <header class="bar ${this.scrolled ? "scrolled" : ""}">
          ${mode === "modal" ? html`<md-icon-button aria-label="Open navigation" @click=${() => { this.navOpen = true; }}>${unsafeHTML(ICON("menu"))}</md-icon-button>` : nothing}
          <div class="title">${mode === "modal" ? "UX Analytics" : site || "UX Analytics"}</div>
          <slot name="legend" class=${this.size === "large" ? "" : "hide"}></slot>
          ${this.personaFilter()}
          ${this.themeMenu()}
        </header>
        <slot name="content"></slot>
      </div>`;
  }

  static styles = [iconStyles, css`
    :host { display: block; min-height: 100vh; }
    .nav { position: fixed; inset: 0 auto 0 0; z-index: 7; width: 256px;
      transition: width var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .nav[mode="collapsed"] { width: 96px; }
    .nav[mode="modal"] { right: 0; width: auto; z-index: 40; }
    .body { margin-left: 256px; transition: margin-left var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .body[data-rail="collapsed"] { margin-left: 96px; }
    .body[data-rail="modal"] { margin-left: 0; }

    /* small top app bar: 64dp, surface; takes surface-container-high once content scrolls under it */
    .bar { position: sticky; top: 0; z-index: 6; display: flex; align-items: center; gap: 8px; height: 64px; padding: 0 16px 0 24px;
      background: var(--page, var(--md-sys-color-surface)); color: var(--md-sys-color-on-surface);
      transition: background-color var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    .body[data-rail="modal"] .bar { padding: 0 8px 0 4px; }
    .bar.scrolled { background: var(--md-sys-color-surface-container-high); }
    .title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand); }
    .body:not([data-rail="modal"]) .title { font-size: var(--md-sys-typescale-title-medium-size); line-height: var(--md-sys-typescale-title-medium-line-height);
      font-weight: var(--md-sys-typescale-title-medium-weight); letter-spacing: var(--md-sys-typescale-title-medium-tracking); color: var(--md-sys-color-on-surface-variant); }
    slot.hide { display: none !important; }
    slot[name="legend"] { display: contents; }
    .anchor { position: relative; display: inline-flex; }

    /* persona focus: a filter chip with a menu (M3 filter chip, selected = secondary container) */
    .filter { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 8px 0 8px; margin: 0 4px;
      border: 1px solid var(--md-sys-color-outline-variant); border-radius: var(--md-sys-shape-corner-small); background: transparent; color: var(--md-sys-color-on-surface-variant);
      cursor: pointer; outline: none; font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); --md-focus-ring-shape: var(--md-sys-shape-corner-small);
      transition: border-radius var(--md-sys-motion-spring-spatial-fast-duration) var(--md-sys-motion-spring-spatial-fast); }
    .filter .ico { width: 18px; height: 18px; }
    .filter.selected { background: color-mix(in srgb, var(--gc) 16%, var(--md-sys-color-secondary-container)); color: var(--md-sys-color-on-secondary-container);
      border-color: transparent; border-radius: var(--md-sys-shape-corner-full); --md-focus-ring-shape: var(--md-sys-shape-corner-full); padding-left: 4px; }
    .filter-label { max-width: 22ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 240px; }
    md-menu-item .ico { width: 24px; height: 24px; }
    .check { width: 24px; display: inline-flex; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  `];
}
customElements.define("uxa-app-shell", UxaAppShell);
