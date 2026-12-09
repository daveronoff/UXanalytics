// Shared building blocks for the Material 3 views. Views render into light DOM so the evidence
// tooltips, persona links ([data-scope]) and charts of the plain-JS dashboard keep working inside them.
import { LitElement, html, nothing, type TemplateResult } from "lit";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { legacy } from "../legacy";
import { pillarFor } from "../nav";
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

const OVERLAY_TABS = new Set(["overview", "pains", "pages", "connectors"]);

/** Page header: big editorial typographic view switcher (replaces duplicate H1 for pillar views),
 *  followed by the filter row and supporting text. */
export function pageHeader(title: string, supporting?: TemplateResult | string, trailing?: TemplateResult | string, filters?: unknown) {
  const b = legacy();
  const st = b?.state?.();
  const tab = st?.tab || "";
  const data = b?.data?.() as Data;
  const hasOrgs = !!data?.available?.organizations;
  const pillar = !st?.item ? pillarFor(tab, hasOrgs) : undefined;
  const showSwitcher = !!(pillar && pillar.items.length > 1 && pillar.items.some((i) => i.id === tab));
  const heading = showSwitcher && pillar
    ? html`<nav class="m3-head-switcher" aria-label=${`${pillar.label} views`}>${pillar.items.map((item) => item.id === tab
        ? html`<h1 class="m3-headline m3-head-active">${title}</h1>`
        : html`<a href=${item.id === "overview" ? "/" : `/${item.id}`} class="m3-head-sibling"
            @click=${(e: MouseEvent) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              b?.navigate(item.id, b.state().scope, "");
              window.scrollTo(0, 0);
            }}>${item.label}</a>`)}</nav>`
    : html`<h1 class="m3-headline">${title}</h1>`;
  const share = data?.sampling?.sampled_share;
  const sampleNote = share && share < 1 ? ` · Based on a ${Math.round(share * 100)}% sample of visitors.` : "";
  const showMfOverlay = data?.available?.unlinked_mouseflow_mode === "overlay" && OVERLAY_TABS.has(tab);
  return html`<header class="m3-page-head">
    <div class="m3-page-title">${heading}${trailing ? html`<div class="m3-page-trailing">${trailing}</div>` : nothing}</div>
    ${filters ?? nothing}
    ${supporting ? html`<p class="m3-supporting">${supporting}${sampleNote}</p>` : nothing}
  </header>${showMfOverlay ? html`<section class="m3-card m3-banner" data-uxa-notice="mf-overlay">
    ${icon("info")}<p><strong>Mouseflow page-level overlay active</strong> (${h().num(data.available.unlinked_mouseflow_sessions || 0)} recordings). Click friction (rage clicks, dead clicks, form errors) is shown per page without mixing into GA4 visitor counts or conversion rates. Optional: link via <code>ga_client_id</code> for per-persona friction and conversion-loss estimates.</p>
    ${tab !== "connectors" && b?.can?.("admin") ? html`<md-text-button data-tab-link="connectors" data-anchor="conn-mouseflow">Linking details</md-text-button>` : nothing}
  </section>` : nothing}`;
}

/** The filter row under the headline: persona scope pills first, then period and view-specific controls without dangling dividers. */
export function filterRow(v: LightView, tab: string, extra?: unknown) {
  return html`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${v.data} .scope=${v.scope} tab=${tab}></uxa-persona-filter>
    <div class="m3-filter-controls">
      <uxa-period-filter .data=${v.data} period=${legacy()?.state().period || ""} tab=${tab}></uxa-period-filter>
      ${extra ?? nothing}
    </div>
  </div>`;
}

/** The filter row with only the period, for pages that choose the persona another way (Personas). */
export function periodRow(v: LightView, tab: string) {
  return html`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-period-filter .data=${v.data} period=${legacy()?.state().period || ""} tab=${tab}></uxa-period-filter></div>`;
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
export function exportMenu(v: LightView, section: string, printLabel = "Print or save as PDF") {
  const id = `export-${section}`;
  const csv = () => {
    const b = legacy() as Data, qs = new URLSearchParams(b?.periodQuery?.() || "");
    if (v.scope && v.scope !== "all") qs.set("persona", v.scope);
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
