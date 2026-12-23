// A page's own filter or sort order: the same button and menu as Audience and Period, for a list of options.
// Fires "change" with the chosen value. A filter has an "All" entry on top ("all" clears it) and reads
// "Device" until something is chosen; with `sort` one option always applies and there is no "All".
import { LitElement, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import { iconStyles } from "../styles";
import { filterStyles, pressStates, toggleMenu } from "./filter-styles";

export interface ChipOption { value: string; label: string; count?: number; icon?: string }

export class UxaSelectChip extends LitElement {
  static properties = { label: {}, icon: {}, value: {}, options: { attribute: false }, sort: { type: Boolean } };
  label = "";
  icon = "";
  value = "all";
  options: ChipOption[] = [];
  sort = false;

  private choose(value: string) {
    this.value = value;
    this.dispatchEvent(new CustomEvent("change", { detail: value, bubbles: true, composed: true }));
  }

  render() {
    const sel = this.options.find((o) => o.value === this.value);
    return html`<span class="anchor">
      <button id="anchor" class="filter" aria-haspopup="menu"
          aria-label=${`${this.label}: ${sel ? sel.label : "all"}. Change`} @click=${toggleMenu}>
        ${pressStates}${this.icon ? unsafeHTML(ICON(this.icon)) : nothing}
        <span class="label">${sel ? `${this.label}: ${sel.label}` : this.label}</span>${unsafeHTML(ICON("arrow-drop-down"))}
      </button>
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        ${this.sort ? nothing : html`<md-menu-item ?selected=${!sel} @click=${() => this.choose("all")}><div slot="headline">All</div></md-menu-item>`}
        ${this.options.map((o) => html`<md-menu-item ?selected=${o.value === this.value} @click=${() => this.choose(o.value)}>
          ${o.icon ? html`<span slot="start">${unsafeHTML(ICON(o.icon))}</span>` : nothing}
          <div slot="headline">${o.label}</div>${o.count != null ? html`<span slot="end" class="count">${o.count}</span>` : nothing}</md-menu-item>`)}
      </md-menu></span>`;
  }

  static styles = [iconStyles, filterStyles];
}
customElements.define("uxa-select-chip", UxaSelectChip);
