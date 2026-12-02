// The reporting period as a filter chip with a menu, next to the persona focus in every section's filter
// row. Every number on a page belongs to this period; changes compare it with the period of the same
// length right before it. Presets: the last 7, 30 or 90 days, this month, the last full months the data
// covers, and a custom range in a dialog. The default (last 30 days) shows as an outlined chip; any other
// period as a selected chip with a button that goes back to the default.
import { LitElement, css, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import "@material/web/divider/divider.js";
import "@material/web/dialog/dialog.js";
import "@material/web/button/text-button.js";
import "@material/web/focus/md-focus-ring.js";
import "@material/web/ripple/ripple.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import { legacy } from "../legacy";
import { iconStyles } from "../styles";
import { chipStyles } from "./persona-filter";

/* eslint-disable @typescript-eslint/no-explicit-any */
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The last full calendar months the stored data reaches into, newest first (at most four). */
export function monthOptions(dataFrom: string | null, today = new Date()): { token: string; label: string }[] {
  const out: { token: string; label: string }[] = [];
  const first = dataFrom ? new Date(`${dataFrom}T00:00:00`) : null;
  for (let i = 1; i <= 4; i++) {
    const m = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const end = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    if (first && end < first) break;
    out.push({ token: `month:${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`,
      label: m.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) });
  }
  return out;
}

export class UxaPeriodFilter extends LitElement {
  static properties = { data: { attribute: false }, period: {}, tab: {}, error: { state: true } };
  data: any = null;
  period = "";
  tab = "overview";
  error = "";

  private pick(token: string) {
    const s = legacy()?.state();
    legacy()?.navigate(this.tab, s?.scope, s?.item, token);
  }

  private openCustom() {
    const dlg = this.renderRoot.querySelector<MdDialog>("md-dialog");
    const p = this.data?.period;
    const [from, to] = this.renderRoot.querySelectorAll<HTMLInputElement>("input[type=date]");
    if (p && from && to) { from.value = p.from; to.value = p.to; }
    this.error = "";
    if (dlg) dlg.open = true;
  }

  private applyCustom(e: Event) {
    e.preventDefault();
    const [from, to] = this.renderRoot.querySelectorAll<HTMLInputElement>("input[type=date]");
    if (!from.value || !to.value) { this.error = "Choose both dates."; return; }
    if (from.value > to.value) { this.error = "The first day has to come before the last day."; return; }
    this.renderRoot.querySelector<MdDialog>("md-dialog")!.open = false;
    this.pick(`${from.value}_${to.value}`);
  }

  render() {
    const d = this.data, p = d?.period;
    if (!p) return nothing;
    const custom = !!this.period && !/^(\d+d|month(:\d{4}-\d{2})?)$/.test(this.period);
    const selected = !!this.period && this.period !== "30d";
    const presets: [string, string][] = [["7d", "Last 7 days"], ["", "Last 30 days"], ["90d", "Last 90 days"], ["month", "This month"]];
    const item = (token: string, label: string) => html`<md-menu-item ?selected=${(this.period || "") === token}
        @click=${() => this.pick(token)}><div slot="headline">${label}</div></md-menu-item>`;
    const today = iso(new Date());
    return html`<span class="anchor">
      <button id="anchor" class="chip ${selected ? "selected" : ""}" aria-haspopup="menu"
          aria-label=${`Period: ${p.name}, ${p.label}. Change`} title=${`${p.label}, compared with ${p.previous.label}`}
          @click=${() => { const m = this.renderRoot.querySelector<MdMenu>("md-menu"); if (m) m.open = !m.open; }}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${unsafeHTML(ICON("calendar"))}<span class="label">${p.name}</span>
        ${selected ? nothing : unsafeHTML(ICON("arrow-drop-down"))}
      </button>
      ${selected ? html`<button class="clear" aria-label="Back to the last 30 days" @click=${() => this.pick("")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${unsafeHTML(ICON("close"))}</button>` : nothing}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        ${presets.map(([t, l]) => item(t, l))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        ${monthOptions(p.data_from).map((m) => item(m.token, m.label))}
        <md-divider role="separator" tabindex="-1"></md-divider>
        <md-menu-item ?selected=${custom} @click=${() => this.openCustom()}><div slot="headline">Custom range…</div></md-menu-item>
      </md-menu>
      <md-dialog aria-label="Choose a period">
        <div slot="headline">Choose a period</div>
        <form slot="content" id="custom" method="dialog" @submit=${(e: Event) => this.applyCustom(e)}>
          <p>Numbers cover these days. Changes compare them with the same number of days right before.</p>
          <div class="dates">
            <label>First day<input type="date" min=${p.data_from || ""} max=${today} required></label>
            <label>Last day<input type="date" min=${p.data_from || ""} max=${today} required></label>
          </div>
          ${this.error ? html`<p class="error" role="alert">${this.error}</p>` : nothing}
          ${p.data_from ? html`<p class="note">Data is stored from ${p.data_from}.</p>` : nothing}
        </form>
        <div slot="actions">
          <md-text-button form="custom" value="cancel" @click=${(e: Event) => { e.preventDefault(); this.renderRoot.querySelector<MdDialog>("md-dialog")!.open = false; }}>Cancel</md-text-button>
          <md-text-button form="custom" type="submit">Apply</md-text-button>
        </div>
      </md-dialog></span>`;
  }

  static styles = [iconStyles, chipStyles, css`
    md-dialog { max-width: min(480px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog p { margin: 0 0 16px; color: var(--md-sys-color-on-surface-variant); }
    .dates { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 420px) { .dates { grid-template-columns: 1fr; } }
    label { display: grid; gap: 4px; font-size: var(--md-sys-typescale-body-small-size); color: var(--md-sys-color-on-surface-variant); }
    input { font: inherit; font-size: var(--md-sys-typescale-body-large-size); color: var(--md-sys-color-on-surface); background: transparent;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-extra-small); padding: 12px; min-height: 48px; box-sizing: border-box; }
    input:focus { outline: 2px solid var(--md-sys-color-primary); outline-offset: -1px; border-color: transparent; }
    .error { color: var(--md-sys-color-error); margin-top: 12px; }
    .note { margin-top: 12px; font-size: var(--md-sys-typescale-body-small-size); }
  `];
}
customElements.define("uxa-period-filter", UxaPeriodFilter);
