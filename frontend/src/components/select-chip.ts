// A filter chip that opens a menu of options, like Drive's "Type" or "Modified" chips. For filters with
// more options than fit as a row of chips. Fires "change" with the chosen value ("all" clears it).
import { LitElement, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import { iconStyles } from "../styles";
import { chipStyles } from "./persona-filter";

export interface ChipOption { value: string; label: string; count?: number; icon?: string }

export class UxaSelectChip extends LitElement {
  static properties = { label: {}, icon: {}, value: {}, options: { attribute: false } };
  label = "";
  icon = "";
  value = "all";
  options: ChipOption[] = [];

  private choose(value: string) {
    this.value = value;
    this.dispatchEvent(new CustomEvent("change", { detail: value, bubbles: true, composed: true }));
  }

  render() {
    const sel = this.options.find((o) => o.value === this.value);
    return html`<span class="anchor">
      <button id="anchor" class="chip ${sel ? "selected" : ""}" aria-haspopup="menu"
          aria-label=${`${this.label}: ${sel ? sel.label : "all"}. Change`}
          @click=${() => { const m = this.renderRoot.querySelector<MdMenu>("md-menu"); if (m) m.open = !m.open; }}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${sel && sel.icon ? unsafeHTML(ICON(sel.icon)) : this.icon ? unsafeHTML(ICON(this.icon)) : nothing}
        <span class="label">${sel ? sel.label : this.label}</span>${sel ? nothing : unsafeHTML(ICON("arrow-drop-down"))}
      </button>
      ${sel ? html`<button class="clear" aria-label=${`Clear the ${this.label.toLowerCase()} filter`} @click=${() => this.choose("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${unsafeHTML(ICON("close"))}</button>` : nothing}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${!sel} @click=${() => this.choose("all")}><div slot="headline">All</div></md-menu-item>
        ${this.options.map((o) => html`<md-menu-item ?selected=${o.value === this.value} @click=${() => this.choose(o.value)}>
          ${o.icon ? html`<span slot="start">${unsafeHTML(ICON(o.icon))}</span>` : nothing}
          <div slot="headline">${o.label}</div>${o.count != null ? html`<span slot="end" class="count">${o.count}</span>` : nothing}</md-menu-item>`)}
      </md-menu></span>`;
  }

  static styles = [iconStyles, chipStyles];
}
customElements.define("uxa-select-chip", UxaSelectChip);
