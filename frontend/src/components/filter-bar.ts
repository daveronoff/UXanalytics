// The filter bar under every page headline: the one place and the one pattern for filtering.
//   1. Audience   one button for the persona focus ("Site-wide" where a page doesn't change with it)
//   2. Period     one button for the days the numbers cover
//   3. the page's own filters and sort order, as the same kind of button
//   4. what is set right now, as removable chips; nothing shows while every filter is at its default
// Pages describe their filters as data (see filterRow in views/ui.ts), so none of them builds its own controls.
import { LitElement, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { legacy } from "../state";
import { audienceOf } from "./audience-filter";
import "./context-bar";
import "./period-filter";
import "./select-chip";
import type { ChipOption } from "./select-chip";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PageFilter {
  label: string; icon?: string; value: string; options: ChipOption[];
  change: (value: string) => void;
  /** a sort order: always has a value, so it never shows as an active filter */
  sort?: boolean;
}
interface Active { label: string; clear: () => void }

export class UxaFilterBar extends LitElement {
  static properties = { data: { attribute: false }, scope: {}, tab: {}, period: {}, audience: {}, showPeriod: { attribute: false }, filters: { attribute: false } };
  data: any = null;
  scope = "all";
  tab = "overview";
  period = "";
  /** "pick": the Audience button. "site": the Site-wide note. "none": the page chooses the persona itself (Personas) */
  audience: "pick" | "site" | "none" = "pick";
  showPeriod = true;
  filters: PageFilter[] = [];
  createRenderRoot() { return this; }

  private go(scope: string, period: string) {
    const b = legacy();
    b?.navigate(this.tab, scope, b.state().item, period);
  }

  private active(): Active[] {
    const out: Active[] = [];
    const a = this.audience === "pick" ? audienceOf(this.data, this.scope) : null;
    if (a) out.push({ label: a.name, clear: () => this.go("all", this.period) });
    if (this.showPeriod && this.period && this.period !== "30d" && this.data?.period)
      out.push({ label: this.data.period.name, clear: () => this.go(this.scope, "") });
    for (const f of this.filters) if (!f.sort && f.value !== "all")
      out.push({ label: `${f.label}: ${f.options.find((o) => o.value === f.value)?.label ?? f.value}`, clear: () => f.change("all") });
    return out;
  }

  /** the removed chip had the keyboard focus: hand it to the first control of the bar */
  private refocus() {
    const first = this.querySelector<HTMLElement>("uxa-audience-filter, uxa-period-filter, uxa-select-chip");
    first?.shadowRoot?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }

  private clearAll() {
    this.filters.forEach((f) => { if (!f.sort && f.value !== "all") f.change("all"); });
    if (this.period || (this.audience === "pick" && this.scope !== "all")) this.go(this.audience === "pick" ? "all" : this.scope, this.showPeriod ? "" : this.period);
    this.refocus();
  }

  render() {
    const active = this.active();
    return html`<div class="m3-filter-row" role="group" aria-label="Filters">
        ${this.audience === "pick" ? html`<uxa-audience-filter .data=${this.data} .scope=${this.scope} .tab=${this.tab}></uxa-audience-filter>`
          : this.audience === "site" ? html`<uxa-scope-badge .scope=${this.scope}></uxa-scope-badge>` : nothing}
        ${this.showPeriod ? html`<uxa-period-filter .data=${this.data} .period=${this.period} .tab=${this.tab}></uxa-period-filter>` : nothing}
        ${this.filters.map((f) => html`<uxa-select-chip .label=${f.label} .icon=${f.icon || ""} .value=${f.value} .options=${f.options} .sort=${!!f.sort}
          @change=${(e: CustomEvent<string>) => f.change(e.detail)}></uxa-select-chip>`)}
      </div>
      ${active.length ? html`<div class="m3-active-filters" role="group" aria-label="Active filters">
        ${active.map((x) => html`<button type="button" class="m3-active-filter" aria-label=${`Remove filter: ${x.label}`}
          @click=${() => { x.clear(); this.refocus(); }}><span>${x.label}</span>${unsafeHTML(ICON("close", "sm"))}</button>`)}
        ${active.length > 1 ? html`<button type="button" class="m3-clear-filters" @click=${() => this.clearAll()}>Clear all</button>` : nothing}
      </div>` : nothing}`;
  }
}
customElements.define("uxa-filter-bar", UxaFilterBar);
