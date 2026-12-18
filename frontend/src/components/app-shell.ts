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
import "@material/web/dialog/dialog.js";
import "@material/web/button/text-button.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import "./nav-rail";
import type { RailMode } from "./nav-rail";
import { legacy, type AnalysisData, type Persona, type SiteRef, type ViewState } from "../legacy";
import { SETUP_TABS, allDestinations, pillarFor, sections, setupSections } from "../nav";
import { format, parse } from "../router";
import { theme, THEMES, type Contrast, type ThemeMode } from "../theme";
import { iconStyles } from "../styles";

type SizeClass = "compact" | "medium" | "expanded" | "large";
const QUERIES: [SizeClass, string][] = [["large", "(min-width: 1200px)"], ["expanded", "(min-width: 840px)"], ["medium", "(min-width: 600px)"]];
const store = { get: (k: string, d: string) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } } };

export class UxaAppShell extends LitElement {
  static properties = {
    size: { state: true }, view: { state: true }, data: { state: true }, navOpen: { state: true },
    railExpanded: { state: true }, scrolled: { state: true }, themeMode: { state: true }, contrast: { state: true }, palette: { state: true },
    pwError: { state: true },
  };
  pwError = "";
  size: SizeClass = "large";
  view: ViewState = parse();
  data: AnalysisData | null = null;
  navOpen = false;
  railExpanded = store.get("uxa-rail", "expanded") === "expanded";
  scrolled = false;
  themeMode: ThemeMode = theme.mode();
  contrast: Contrast = theme.contrast();
  palette: string = theme.palette();
  private firstRender = true;
  private lastInsight = "overview";
  private lastScope = "all";
  private lastSetup = "connectors";
  private lastItem = "";
  private popping = false;

  connectedCallback() {
    super.connectedCallback();
    const measure = () => { this.size = QUERIES.find(([, q]) => matchMedia(q).matches)?.[0] ?? "compact"; if (this.size !== "compact") this.navOpen = false; };
    QUERIES.forEach(([, q]) => matchMedia(q).addEventListener("change", measure));
    measure();
    document.documentElement.dataset.area = SETUP_TABS.has(this.view.tab) ? "setup" : "insights";
    window.addEventListener("uxa:data", (e) => { this.data = e.detail; });
    window.addEventListener("uxa:render", (e) => this.onRender(e.detail));
    window.addEventListener("popstate", () => { const s = parse(); this.popping = true; legacy()?.navigate(s.tab, s.scope, s.item, s.period || ""); this.popping = false; });
    window.addEventListener("scroll", () => { this.scrolled = window.scrollY > 4; }, { passive: true });
    // the views may have rendered before this module loaded
    const b = legacy(); if (b?.data()) { this.data = b.data(); this.onRender(b.state()); }
  }

  private onRender(v: ViewState) {
    this.view = v;
    document.documentElement.dataset.area = SETUP_TABS.has(v.tab) ? "setup" : "insights";
    // remember where each area was left, so the setup button and "Back to insights" return there
    if (SETUP_TABS.has(v.tab)) this.lastSetup = v.tab;
    else { this.lastInsight = v.tab; this.lastScope = v.scope; this.lastItem = v.item || ""; }
    const b = legacy();
    const url = format({ tab: v.tab, item: v.item, period: SETUP_TABS.has(v.tab) ? "" : v.period,
      scope: v.scope === "all" || !b ? v.scope : b.slug(v.scope) }), here = location.pathname + location.search;
    if (url !== here) {
      if (this.firstRender || this.popping) history.replaceState(null, "", url); else history.pushState(null, "", url);
    }
    this.firstRender = false;
    const d = [...allDestinations(!!this.data?.available.organizations), ...setupSections().flatMap((s) => s.items)].find((x) => x.id === v.tab);
    const title = v.tab === "conversions" ? "Key conversions" : d ? d.label : "Lumina";
    document.title = `${title} · Lumina`;
  }

  /** where the setup button opens: the last setup page, if this role may still open it */
  private firstSetup(): string {
    const ids = setupSections(this.accountRole).flatMap((s) => s.items.map((d) => d.id));
    return ids.includes(this.lastSetup) ? this.lastSetup : ids[0];
  }

  private get railMode(): RailMode {
    if (this.size === "compact") return "modal";
    return this.size === "large" && this.railExpanded ? "expanded" : "collapsed";
  }

  private navigate(tab: string, scope = this.view.scope, item = "") {
    this.navOpen = false;
    legacy()?.navigate(tab, scope, item);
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

  private get accountRole(): string { return this.data?.me?.user?.role || "admin"; }

  /** The site switcher in the top app bar: every site this account may open, each with its own data and
   *  setup. Choosing one keeps it in a cookie and reloads the app on the same page. Admins also get a
   *  way to the Sites page. With one site and no admin rights it is just the site's name. */
  private siteSwitcher(fallback: string) {
    const me = this.data?.me, list: SiteRef[] = me?.sites || [];
    const cur = list.find((s) => s.current) || list[0];
    const name = cur?.name || fallback;
    const admin = this.accountRole === "admin";
    if (!me || (list.length < 2 && !admin)) return html`<div class="title">${name}</div>`;
    return html`<span class="anchor title-anchor">
      <button id="site-anchor" class="site-btn" aria-haspopup="menu" aria-label=${`Site: ${name}. Switch site`} @click=${() => this.openMenu("site-menu")}>
        <md-ripple></md-ripple><md-focus-ring></md-focus-ring>
        ${unsafeHTML(ICON("web"))}<span class="site-name">${name}</span>${unsafeHTML(ICON("arrow-drop-down"))}</button>
      <md-menu id="site-menu" anchor="site-anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <div class="menu-label" role="presentation">Sites</div>
        ${list.map((s) => html`<md-menu-item aria-label=${s.name} ?selected=${s.current} ?disabled=${s.status !== "active"} @click=${() => this.switchSite(s)}>
          <div slot="headline">${s.name}</div><div slot="supporting-text">${s.status !== "active" ? "Setup not finished" : s.domain || s.id}</div>
          ${s.current ? html`<span slot="end" class="check">${unsafeHTML(ICON("check"))}</span>` : nothing}</md-menu-item>`)}
        ${admin ? html`<md-divider role="separator" tabindex="-1"></md-divider>
          <md-menu-item @click=${() => this.navigate("sites", "all")}><span slot="start">${unsafeHTML(ICON("settings"))}</span>
            <div slot="headline">Manage sites</div></md-menu-item>` : nothing}
      </md-menu></span>`;
  }

  private switchSite(s: SiteRef) {
    if (s.current || s.status !== "active") return;
    document.cookie = `uxa_site=${encodeURIComponent(s.id)}; path=/; max-age=${400 * 86400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    // the same section on the other site, without a persona or task of this one, which doesn't exist there
    const tab = this.view.tab;
    location.assign(`/${tab === "overview" ? "" : tab}`);
  }

  /** The signed-in account: who, which role, change the password, sign out. Only with accounts. */
  private accountMenu() {
    const me = this.data?.me;
    if (!me?.enabled || !me.user) return nothing;
    const u = me.user, label = { viewer: "Viewer", editor: "Editor", admin: "Admin" }[u.role] || u.role;
    const initial = (u.name || u.email || "?").trim()[0]?.toUpperCase() || "?";
    return html`<span class="anchor">
      <md-icon-button id="acct-anchor" aria-label=${`Account: ${u.name}, ${label}`} aria-haspopup="menu" @click=${() => this.openMenu("acct-menu")}>
        <span class="initial" aria-hidden="true">${initial}</span></md-icon-button>
      <md-menu id="acct-menu" anchor="acct-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        <div class="acct" role="presentation"><span class="initial big" aria-hidden="true">${initial}</span>
          <span class="who"><strong>${u.name}</strong><span>${u.email}</span><span class="role">${label}</span></span></div>
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${u.id !== "api-token" ? html`<md-menu-item @click=${() => this.openPassword()}><span slot="start">${unsafeHTML(ICON("key"))}</span>
          <div slot="headline">Change password</div></md-menu-item>` : nothing}
        <md-menu-item @click=${() => this.signOut()}><span slot="start">${unsafeHTML(ICON("log-out"))}</span><div slot="headline">Sign out</div></md-menu-item>
      </md-menu>
      <md-dialog id="pw-dialog" aria-label="Change your password">
        <div slot="headline">Change your password</div>
        <form slot="content" id="pw-form" method="dialog" @submit=${(e: Event) => this.savePassword(e)}>
          <label>Current password<input name="current" type="password" autocomplete="current-password" required></label>
          <label>New password, at least 10 characters<input name="new" type="password" autocomplete="new-password" minlength="10" required></label>
          <label>New password again<input name="again" type="password" autocomplete="new-password" required></label>
          ${this.pwError ? html`<p class="error" role="alert">${this.pwError}</p>` : nothing}
        </form>
        <div slot="actions">
          <md-text-button @click=${() => { this.renderRoot.querySelector<MdDialog>("#pw-dialog")!.open = false; }}>Cancel</md-text-button>
          <md-text-button form="pw-form" type="submit">Change password</md-text-button>
        </div>
      </md-dialog></span>`;
  }

  private openPassword() {
    this.pwError = "";
    const f = this.renderRoot.querySelector<HTMLFormElement>("#pw-form");
    f?.reset();
    this.renderRoot.querySelector<MdDialog>("#pw-dialog")!.open = true;
  }

  private async savePassword(e: Event) {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement);
    if (f.get("new") !== f.get("again")) { this.pwError = "The two new passwords are not the same."; return; }
    const r = await fetch("/api/auth/password", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current: f.get("current"), new: f.get("new") }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { this.pwError = d.detail || `Something went wrong on the server (${r.status}). Try again`; return; }
    this.renderRoot.querySelector<MdDialog>("#pw-dialog")!.open = false;
    location.assign("/login");      // the change signs this browser out too
  }

  private async signOut() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    location.assign("/login");
  }

  private themeMenu() {
    const modes: [ThemeMode, string, string][] = [["system", "System default", "theme-auto"], ["light", "Light", "light-mode"], ["dark", "Dark", "dark-mode"]];
    const contrasts: [Contrast, string][] = [["standard", "Standard contrast"], ["medium", "Medium contrast"], ["high", "High contrast"]];
    const check = (on: boolean) => (on ? html`<span slot="end" class="check">${unsafeHTML(ICON("check"))}</span>` : nothing);
    const icon = modes.find(([m]) => m === this.themeMode)![2];
    return html`<span class="anchor">
      <md-icon-button id="theme-anchor" aria-label="Theme and contrast" aria-haspopup="menu" @click=${() => this.openMenu("theme-menu")}>${unsafeHTML(ICON(icon))}</md-icon-button>
      <md-menu id="theme-menu" anchor="theme-anchor" positioning="popover" anchor-corner="end-end" menu-corner="start-end">
        ${THEMES.length > 1 ? html`<div class="menu-label" role="presentation">Design theme</div>
        ${THEMES.map((t) => html`<md-menu-item aria-label=${t.label} ?selected=${t.id === this.palette} @click=${() => { theme.setPalette(t.id); this.palette = t.id; }}>
          <span slot="start" class="swatch" style=${`--a:${t.colors[0]};--b:${t.colors[1] || t.colors[0]};--c:${t.colors[1] || t.colors[0]}`}></span>
          <div slot="headline">${t.label}</div>
          <div slot="supporting-text">${t.id === "wireframe" ? "Neutral grey for feature reviews" : "Brand colors around personas"}</div>
          ${t.id === this.palette ? html`<span slot="end" class="check">${unsafeHTML(ICON("check"))}</span>` : nothing}</md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>` : nothing}
        <div class="menu-label" role="presentation">Appearance</div>
        ${modes.map(([m, label]) => html`<md-menu-item aria-label=${label} ?selected=${m === this.themeMode} @click=${() => { theme.setMode(m); this.themeMode = m; }}>
          ${check(m === this.themeMode)}<div slot="headline">${label}</div></md-menu-item>`)}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${contrasts.map(([c, label]) => html`<md-menu-item aria-label=${label} ?selected=${c === this.contrast} @click=${() => { theme.setContrast(c); this.contrast = c; }}>
          ${check(c === this.contrast)}<div slot="headline">${label}</div></md-menu-item>`)}
      </md-menu></span>`;
  }

  render() {
    const mode = this.railMode;
    const site = this.data?.site.name;
    const setup = SETUP_TABS.has(this.view.tab);
    const hasOrgs = !!this.data?.available.organizations;
    const pillar = setup ? undefined : pillarFor(this.view.tab, hasOrgs);
    const activeTab = this.view.tab === "conversions" ? "overview" : this.view.tab;
    return html`
      <uxa-nav-rail class="nav" .sections=${setup ? setupSections(this.accountRole) : sections(hasOrgs)}
        .active=${setup ? this.view.tab : (pillar?.id || activeTab)} .mode=${mode}
        .brand=${setup ? "Setup" : "Lumina"} .back=${setup ? "Back to insights" : ""}
        ?open=${this.navOpen} ?can-expand=${this.size === "large"}
        @navigate=${(e: CustomEvent<string>) => this.navigate(e.detail)} @back=${() => this.navigate(this.lastInsight, this.lastScope, this.lastItem)}
        @toggle=${this.toggleRail} @close=${() => { this.navOpen = false; }}></uxa-nav-rail>
      <div class="body" data-rail=${mode}>
        <header class="bar ${this.scrolled ? "scrolled" : ""}">
          ${mode === "modal" ? html`<md-icon-button aria-label="Open navigation" @click=${() => { this.navOpen = true; }}>${unsafeHTML(ICON("menu"))}</md-icon-button>` : nothing}
          ${mode === "modal" && setup ? html`<div class="title">Setup</div>` : this.siteSwitcher(site || "Lumina")}
          <slot name="legend" class=${this.size === "large" && !setup ? "" : "hide"}></slot>
          ${setup ? html`<span class="setup-pill">${unsafeHTML(ICON("settings", "sm"))}<span>Setup &amp; Admin</span></span>` : nothing}
          ${this.palette === "wireframe" ? html`<button class="wf-pill" title="Wireframe mode is active — click to switch back to Lumina"
            @click=${() => { theme.setPalette("brand"); this.palette = "brand"; }}>Wireframe</button>` : nothing}
          ${setupSections(this.accountRole).length ? html`<md-icon-button toggle ?selected=${setup} aria-label=${setup ? "Close setup" : "Setup: data sources, measurement and access"}
            title=${setup ? "Close setup" : "Setup"} @click=${() => (setup ? this.navigate(this.lastInsight, this.lastScope, this.lastItem) : this.navigate(this.firstSetup(), "all"))}>
            ${unsafeHTML(ICON("settings"))}<span slot="selected">${unsafeHTML(ICON("close"))}</span></md-icon-button>` : nothing}
          ${this.themeMenu()}
          ${this.accountMenu()}
        </header>
        <slot name="content"></slot>
      </div>`;
  }

  static styles = [iconStyles, css`
    :host { display: block; min-height: 100vh; }
    .nav { position: fixed; inset: 0 auto 0 0; z-index: 7; width: 248px;
      transition: width var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .nav[mode="collapsed"] { width: 80px; }
    .nav[mode="modal"] { right: 0; width: auto; z-index: 40; }
    .body { margin-left: 248px; transition: margin-left var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default); }
    .body[data-rail="collapsed"] { margin-left: 80px; }
    .body[data-rail="modal"] { margin-left: 0; }

    /* small top app bar: 64dp utility bar */
    .bar { position: sticky; top: 0; z-index: 6; display: flex; align-items: center; gap: 8px; height: 64px; padding: 0 16px 0 24px;
      background: var(--page, var(--md-sys-color-surface)); color: var(--md-sys-color-on-surface);
      border-bottom: 1px solid var(--lumina-bar-border, transparent);
      transition: background-color var(--md-sys-motion-spring-effects-default-duration) var(--md-sys-motion-spring-effects-default); }
    .body[data-rail="modal"] .bar { padding: 0 8px 0 4px; }
    .bar.scrolled { background: var(--lumina-bar-scrolled, var(--md-sys-color-surface-container-high)); }
    .wf-pill { height: 28px; padding: 0 10px; border-radius: 999px; border: 1px dashed var(--md-sys-color-outline);
      background: var(--card); color: var(--md-sys-color-on-surface); font: 600 12px / 1 var(--md-ref-typeface-plain);
      cursor: pointer; white-space: nowrap; }
    .wf-pill:hover { background: var(--md-sys-color-surface-container-high); }
    .setup-pill { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 6px;
      background: var(--inset, var(--md-sys-color-surface-container-high)); border: 1px solid var(--lumina-border, var(--md-sys-color-outline-variant));
      color: var(--ink-2, var(--md-sys-color-on-surface-variant)); font: 600 12px / 1 var(--md-ref-typeface-plain); white-space: nowrap; }
    .setup-pill .ico { width: 14px; height: 14px; }
    @media print { .nav, .bar { display: none !important; } .body { margin-left: 0 !important; } }
    .title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font: var(--md-sys-typescale-title-large-weight) var(--md-sys-typescale-title-large-size) / var(--md-sys-typescale-title-large-line-height) var(--md-ref-typeface-brand); }
    .body:not([data-rail="modal"]) .title { font-size: var(--md-sys-typescale-title-medium-size); line-height: var(--md-sys-typescale-title-medium-line-height);
      font-weight: var(--md-sys-typescale-title-medium-weight); letter-spacing: var(--md-sys-typescale-title-medium-tracking); color: var(--md-sys-color-on-surface-variant); }
    /* the site switcher: the site's name as a text button (clickable, so in the primary color) */
    .title-anchor { flex: 1; min-width: 0; }
    .site-btn { position: relative; display: inline-flex; align-items: center; gap: 8px; max-width: 100%; height: 40px; padding: 0 8px 0 12px;
      margin-left: -12px; border: 0; border-radius: var(--md-sys-shape-corner-full); background: none; cursor: pointer; outline: none;
      color: var(--md-sys-color-primary); font: var(--md-sys-typescale-title-medium-weight) var(--md-sys-typescale-title-medium-size) / var(--md-sys-typescale-title-medium-line-height) var(--md-ref-typeface-brand);
      letter-spacing: var(--md-sys-typescale-title-medium-tracking); --md-focus-ring-shape: var(--md-sys-shape-corner-full); }
    .site-btn .ico { width: 20px; height: 20px; flex: none; }
    .site-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .body[data-rail="modal"] .site-btn { margin-left: 0; }
    slot.hide { display: none !important; }
    slot[name="legend"] { display: contents; }
    .anchor { position: relative; display: inline-flex; }

    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: 12px; --md-menu-container-color: var(--card, var(--md-sys-color-surface-container));
      --md-menu-item-one-line-container-height: 40px; --md-menu-item-two-line-container-height: 54px;
      --md-menu-item-top-space: 6px; --md-menu-item-bottom-space: 6px; min-width: 260px; max-height: 85vh; }
    md-menu-item .ico { width: 24px; height: 24px; }
    .check { width: 24px; display: inline-flex; }
    .menu-label { padding: 12px 16px 4px; color: var(--md-sys-color-on-surface-variant); font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); }
    /* the theme in one round swatch: the violet for what you click, the accent color for decoration */
    .swatch { width: 24px; height: 24px; border-radius: 50%; flex: none; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .12);
      background: conic-gradient(from -90deg, var(--a) 0 50%, var(--b) 0 75%, var(--c) 0); }
    /* account: the initial in a round tonal container, as Google apps show the signed-in account */
    .initial { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; font-weight: 500;
      background: var(--md-sys-color-surface-container-highest); color: var(--md-sys-color-on-surface); font-size: 14px; }
    .initial.big { width: 40px; height: 40px; font-size: 18px; flex: none; }
    .acct { display: flex; gap: 12px; align-items: center; padding: 12px 16px; }
    .who { display: grid; gap: 2px; min-width: 0; font-size: var(--md-sys-typescale-body-medium-size); color: var(--md-sys-color-on-surface-variant); }
    .who strong { color: var(--md-sys-color-on-surface); font-weight: 500; }
    .who span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .role { font-size: var(--md-sys-typescale-label-medium-size); }
    md-dialog { max-width: min(440px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog label { display: grid; gap: 4px; margin-bottom: 16px; font-size: var(--md-sys-typescale-body-small-size); color: var(--md-sys-color-on-surface-variant); }
    md-dialog input { font: inherit; font-size: var(--md-sys-typescale-body-large-size); color: var(--md-sys-color-on-surface); background: transparent;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-extra-small); padding: 12px; min-height: 48px; box-sizing: border-box; }
    md-dialog input:focus { outline: 2px solid var(--md-sys-color-primary); outline-offset: -1px; border-color: transparent; }
    md-dialog .error { color: var(--md-sys-color-error); margin: 0; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  `];
}
customElements.define("uxa-app-shell", UxaAppShell);
