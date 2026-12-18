// Shared building blocks for the Material 3 views. Views render into light DOM so the evidence
// tooltips, persona links ([data-scope]) and charts of the plain-JS dashboard keep working inside them.
import { LitElement, html, nothing, type TemplateResult } from "lit";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { legacy } from "../state";
import { ADMIN_TABS, STUDIO_FOR, groupFor } from "../nav";
import { pathFor } from "../router";
import "../components/context-bar";
import { containerTransform } from "../motion";
import "../components/persona-filter";
import "../components/period-filter";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Data = any;

/** The plain-JS helpers (evidence markers, bars, charts) exposed on window.uxa.h. */
export const h = (): any => (legacy() as any).h;
export const raw = (s: string | undefined | null) => (s ? unsafeHTML(s) : nothing);
export const icon = (name: string, cls = "", filled = false) => unsafeHTML(ICON(name, cls, filled));

export class LightView extends LitElement {
  static properties = { data: { attribute: false }, scope: {}, item: {} };
  data: Data = null;
  scope = "all";
  /** something inside the section, such as the task id on /jobs/<task id> */
  item = "";
  createRenderRoot() { return this; }
  /** every page gets the same vertical rhythm from one class (views.css .m3-view) */
  connectedCallback() { super.connectedCallback(); this.classList.add("m3-view"); }
  /** go to a section, optionally changing the persona focus; `from` morphs into the persona's detail */
  go(tab: string, scope?: string, from?: Element | null, item = "") {
    containerTransform(from, () => { legacy()?.navigate(tab, scope, item); window.scrollTo(0, 0); }, ".m3-detail .m3-hero");
  }
}

export interface Crumb { label: string; tab: string; item?: string }
export interface HeaderOptions {
  /** where this page sits, for detail pages: Jobs to be done › Order through procurement */
  crumbs?: Crumb[];
  /** "Edit in Studio" for editors and admins: the admin view that changes what this page shows */
  studio?: { tab: string; item?: string; label?: string } | null;
}

/** a link that navigates inside the app (a modified click still opens a new tab) */
export function appLink(tab: string, item = "", keepScope = true) {
  return (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const b = legacy();
    b?.navigate(tab, keepScope ? b.state().scope : "all", item);
    window.scrollTo(0, 0);
  };
}

/** The views bundled under one rail destination, as M3 secondary tabs under the headline: visible,
 *  with an active indicator, and real links (each view keeps its own URL). */
function tabGroup(tab: string) {
  const data = legacy()?.data?.() as Data;
  const group = groupFor(tab, !!data?.available?.organizations);
  return group?.tabs && group.tabs.length > 1 && group.tabs.some((t) => t.id === tab) ? group : undefined;
}

export function subTabs(tab: string) {
  const group = tabGroup(tab);
  if (!group?.tabs) return nothing;
  return html`<nav class="m3-subtabs m3-no-print" aria-label=${`${group.label} views`}>${group.tabs.map((t) => html`<a
      href=${pathFor(t.id)} class="m3-subtab" aria-current=${t.id === tab ? "page" : nothing} @click=${appLink(t.id)}>
      ${icon(t.icon, "sm", t.id === tab)}<span>${t.label}</span></a>`)}</nav>`;
}

/** Jobs to be done › Order through procurement: where a detail page sits, each step a link back */
export function breadcrumb(crumbs: Crumb[], current: string) {
  return html`<nav class="m3-breadcrumb m3-no-print" aria-label="Breadcrumb"><ol>
    ${crumbs.map((c) => html`<li><a href=${pathFor(c.tab, c.item)} @click=${appLink(c.tab, c.item || "")}>${c.label}</a><span class="m3-crumb-sep" aria-hidden="true">›</span></li>`)}
    <li aria-current="page">${current}</li></ol></nav>`;
}

/** "Edit in Studio": a quiet header action into the admin area, for editors and admins only */
function studioAction(tab: string, opts?: HeaderOptions) {
  const b = legacy();
  if (ADMIN_TABS.has(tab) || !b?.can?.("editor")) return nothing;
  const s = opts?.studio === undefined ? STUDIO_FOR[tab] : opts.studio;
  if (!s) return nothing;
  const label = s.label || "Edit in Studio";
  return html`<a class="m3-studio-link m3-no-print" href=${pathFor(s.tab, s.item)} @click=${appLink(s.tab, s.item || "", false)}
    title=${`${label} (Studio & Admin)`}>${icon("pencil", "sm")}<span>${label}</span>${icon("open-in-new", "sm")}</a>`;
}

/** Page header: breadcrumb (detail pages), headline with its actions, the bundled views as tabs, the
 *  filter row (persona, period, evidence) and supporting text. Setup notices don't belong here: they
 *  are collected on the admin area's Setup health page. */
export function pageHeader(title: string, supporting?: TemplateResult | string, trailing?: TemplateResult | string, filters?: unknown, opts?: HeaderOptions) {
  const b = legacy();
  const st = b?.state?.();
  const tab = st?.tab || "";
  const data = b?.data?.() as Data;
  const share = data?.sampling?.sampled_share;
  const sampleNote = share && share < 1 ? ` · Based on a ${Math.round(share * 100)}% sample of visitors.` : "";
  const studio = studioAction(tab, opts);
  // a destination that bundles views keeps its own name as the headline; the tabs say which view is open
  const group = !st?.item && !opts?.crumbs?.length ? tabGroup(tab) : undefined;
  const actions = trailing || studio !== nothing ? html`<div class="m3-page-trailing">${studio}${trailing ?? nothing}</div>` : nothing;
  return html`<header class="m3-page-head">
    ${opts?.crumbs?.length ? breadcrumb(opts.crumbs, title) : nothing}
    <div class="m3-page-title"><h1 class="m3-headline">${group ? group.label : title}</h1>${actions}</div>
    ${group ? subTabs(tab) : nothing}
    ${filters ?? nothing}
    ${supporting ? html`<p class="m3-supporting">${supporting}${sampleNote}</p>` : nothing}
  </header>`;
}

/** The filter row under the headline: the persona focus first (or "Site-wide" where a page doesn't
 *  change with the persona), then the period, view-specific controls. The evidence
 *  legend sits in the top app bar, at every window size. */
export function filterRow(v: LightView, tab: string, extra?: unknown) {
  return html`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${v.data} .scope=${v.scope} tab=${tab}></uxa-persona-filter>
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${v.data} period=${legacy()?.state().period || ""} tab=${tab}></uxa-period-filter>
      ${extra ?? nothing}
    </div>
  </div>`;
}

/** The filter row for pages whose numbers are the same for every persona: a "Site-wide" note where the
 *  persona chip would be, so the focus doesn't seem to vanish (it comes back on the next page that uses it). */
export function siteWideRow(v: LightView, tab: string, extra?: unknown, period = true) {
  return html`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-scope-badge .scope=${v.scope}></uxa-scope-badge>
    <div class="m3-filter-controls">
      ${period ? html`<uxa-period-filter .data=${v.data} period=${legacy()?.state().period || ""} tab=${tab}></uxa-period-filter>` : nothing}
      ${extra ?? nothing}
    </div>
  </div>`;
}

/** The filter row with only the period, for pages that choose the persona another way (Personas). */
export function periodRow(v: LightView, tab: string) {
  return html`<div class="m3-filter-row" role="group" aria-label="Filters">
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${v.data} period=${legacy()?.state().period || ""} tab=${tab}></uxa-period-filter>
    </div></div>`;
}

/** "Nov 3 to Dec 2, 2026, compared with Oct 4 to Nov 2, 2026": the line under every page headline that
 *  says which days the numbers on the page cover. */
export function periodLine(d: Data, compared = true): string {
  const p = d?.period;
  if (!p) return "";
  return compared ? `${p.label}, compared with ${p.previous.label}` : p.label;
}

/** Download the section's tables as CSV (for the chosen period and persona), or print the page /
 *  save it as PDF. Sits at the end of the page headline. */
export function exportMenu(v: LightView, section: string, printLabel = "Print or save as PDF", extra: Record<string, string> = {}) {
  const id = `export-${section}`;
  const csv = () => {
    const b = legacy() as Data, qs = new URLSearchParams(b?.periodQuery?.() || "");
    if (v.scope && v.scope !== "all") qs.set("persona", v.scope);
    Object.entries(extra).forEach(([k, x]) => { if (x && x !== "all") qs.set(k, x); });   // a page's own filters, such as the segment on Pages
    if ((navigator.language || "").toLowerCase().startsWith("de")) qs.set("sep", ";");   // German spreadsheets split on ;
    const q = qs.toString();
    location.assign(`/api/export/${section}.csv${q ? `?${q}` : ""}`);
  };
  return html`<span class="m3-anchor m3-no-print">
    <md-icon-button id=${id} aria-label="Download or print" aria-haspopup="menu" title="Download or print"
      @click=${(e: Event) => { const m = (e.currentTarget as HTMLElement).parentElement!.querySelector<MdMenu>("md-menu"); if (m) m.open = !m.open; }}>${icon("download")}</md-icon-button>
    <md-menu anchor=${id} positioning="popover" anchor-corner="end-end" menu-corner="start-end">
      <md-menu-item @click=${csv}><span slot="start">${icon("table")}</span><div slot="headline">Download as CSV</div>
        <div slot="supporting-text">The tables on this page, for this period</div></md-menu-item>
      <md-menu-item @click=${() => setTimeout(() => window.print(), 50)}><span slot="start">${icon("printer")}</span><div slot="headline">${printLabel}</div>
        <div slot="supporting-text">This page as it looks, without the navigation</div></md-menu-item>
    </md-menu></span>`;
}

/** Card header: tonal icon container, title, optional trailing content. */
export function cardHead(name: string, title: string, trailing?: unknown) {
  return html`<div class="m3-card-head"><span class="m3-icon-box">${icon(name)}</span><h2>${title}</h2>${trailing ?? nothing}</div>`;
}

export interface Stat { icon: string; label: string; value: string | number; delta?: string; open?: () => void; hint?: string }
/** A row of stat cards (KPIs). A stat with `open` is a button that leads to its explanation. */
export function statRow(stats: Stat[], cls = "") {
  return html`<div class="m3-stats ${cls}">${stats.map((s) => {
    const inner = html`<div class="m3-stat-label">${icon(s.icon)}<span>${s.label}</span>${s.open ? icon("arrow-right", "sm m3-stat-go") : nothing}</div>
      <div class="m3-stat-value">${s.value}</div>${raw(s.delta)}`;
    return s.open ? html`<button class="m3-stat interactive" @click=${s.open} aria-label=${`${s.label}: ${s.value}. ${s.hint || "Show details"}`}>${inner}</button>`
      : html`<div class="m3-stat">${inner}</div>`;
  })}</div>`;
}
