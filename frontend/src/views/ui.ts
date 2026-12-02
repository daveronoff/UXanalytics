// Shared building blocks for the Material 3 views. Views render into light DOM so the evidence
// tooltips, persona links ([data-scope]) and charts of the plain-JS dashboard keep working inside them.
import { LitElement, html, nothing, type TemplateResult } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { legacy } from "../legacy";
import { containerTransform } from "../motion";
import "../components/persona-filter";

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
  /** go to a section, optionally changing the persona focus; `from` morphs into the persona's detail */
  go(tab: string, scope?: string, from?: Element | null, item = "") {
    containerTransform(from, () => { legacy()?.navigate(tab, scope, item); window.scrollTo(0, 0); }, ".m3-detail .m3-hero");
  }
}

/** Page header: headline, then the filter row right under it (as in Google's apps), then supporting text. */
export function pageHeader(title: string, supporting?: TemplateResult | string, trailing?: TemplateResult | string, filters?: unknown) {
  return html`<header class="m3-page-head">
    <div class="m3-page-title"><h1 class="m3-headline">${title}</h1>${trailing ? html`<div class="m3-page-trailing">${trailing}</div>` : nothing}</div>
    ${filters ?? nothing}
    ${supporting ? html`<p class="m3-supporting">${supporting}</p>` : nothing}
  </header>`;
}

/** The filter row under the headline: the persona focus first, then the section's own filters. */
export function filterRow(v: LightView, tab: string, extra?: unknown) {
  return html`<div class="m3-filter-row" role="group" aria-label="Filters">
    <uxa-persona-filter .data=${v.data} .scope=${v.scope} tab=${tab}></uxa-persona-filter>
    ${extra ? html`<span class="m3-filter-divider" aria-hidden="true"></span>${extra}` : nothing}
  </div>`;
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
