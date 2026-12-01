// Shared building blocks for the Material 3 views. Views render into light DOM so the evidence
// tooltips, persona links ([data-scope]) and charts of the plain-JS dashboard keep working inside them.
import { LitElement, html, nothing, type TemplateResult } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { legacy } from "../legacy";
import { containerTransform } from "../motion";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Data = any;

/** The plain-JS helpers (evidence markers, bars, charts) exposed on window.uxa.h. */
export const h = (): any => (legacy() as any).h;
export const raw = (s: string | undefined | null) => (s ? unsafeHTML(s) : nothing);
export const icon = (name: string, cls = "", filled = false) => unsafeHTML(ICON(name, cls, filled));

export class LightView extends LitElement {
  static properties = { data: { attribute: false }, scope: {} };
  data: Data = null;
  scope = "all";
  createRenderRoot() { return this; }
  /** go to a section, optionally changing the persona focus; `from` morphs into the persona's detail */
  go(tab: string, scope?: string, from?: Element | null) {
    containerTransform(from, () => { legacy()?.navigate(tab, scope); window.scrollTo(0, 0); }, ".m3-detail .m3-hero");
  }
}

/** Page header: headline, supporting text, and the persona focus line. */
export function pageHeader(title: string, supporting?: TemplateResult | string, trailing?: TemplateResult | string) {
  return html`<header class="m3-page-head">
    <div><h1 class="m3-headline">${title}</h1>${supporting ? html`<p class="m3-supporting">${supporting}</p>` : nothing}</div>
    ${trailing ? html`<div class="m3-page-trailing">${trailing}</div>` : nothing}
  </header>`;
}

/** Card header: tonal icon container, title, optional trailing content. */
export function cardHead(name: string, title: string, trailing?: unknown) {
  return html`<div class="m3-card-head"><span class="m3-icon-box">${icon(name)}</span><h2>${title}</h2>${trailing ?? nothing}</div>`;
}

export interface Stat { icon: string; label: string; value: string | number; delta?: string }
/** A row of stat cards (KPIs). */
export function statRow(stats: Stat[], cls = "") {
  return html`<div class="m3-stats ${cls}">${stats.map((s) => html`<div class="m3-stat">
    <div class="m3-stat-label">${icon(s.icon)}<span>${s.label}</span></div>
    <div class="m3-stat-value">${s.value}</div>${raw(s.delta)}</div>`)}</div>`;
}

/** Visible persona focus, as on every scoped page. */
export function focusLine(d: Data) {
  const p = d._persona;
  return p ? html`Focused on <strong>${p.alias}, ${p.title}</strong> ${raw(h().ev(p.claims.identity))}` : html`All visitors`;
}
