// The persona focus as a filter chip with a menu, the way Google apps put filters directly under the page
// headline (Drive's "People", Play's device chips). It sits in the filter row of every section the focus
// applies to; the Personas page chooses through its own list instead.
// Unselected: an outlined chip "Persona" with a drop-down arrow. Selected: a tonal chip with the persona's
// avatar and name, and a trailing button that clears the focus.
import { LitElement, css, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import "@material/web/divider/divider.js";
import "@material/web/focus/md-focus-ring.js";
import "@material/web/ripple/ripple.js";
import type { MdMenu } from "@material/web/menu/menu.js";
import { legacy } from "../legacy";
import { iconStyles } from "../styles";

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Filter chip with a menu (shared with uxa-select-chip). */
export const chipStyles = css`
    :host { display: inline-flex; }
    .anchor { position: relative; display: inline-flex; align-items: center; }
    /* M3 filter chip: 32dp high (48dp touch target from the row's padding), small corners, outlined */
    .chip { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px; margin: 0;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-small); background: transparent;
      color: var(--md-sys-color-on-surface-variant); cursor: pointer; outline: none; --md-focus-ring-shape: var(--md-sys-shape-corner-small);
      font: var(--md-sys-typescale-label-large-weight) var(--md-sys-typescale-label-large-size) / var(--md-sys-typescale-label-large-line-height) var(--md-ref-typeface-plain);
      letter-spacing: var(--md-sys-typescale-label-large-tracking); }
    .chip::after { content: ""; position: absolute; inset: -8px 0; }   /* 48dp touch target */
    .chip .ico { width: 18px; height: 18px; }
    .chip.selected { background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); border-color: transparent;
      padding: 0 12px 0 4px; border-radius: var(--md-sys-shape-corner-small) 0 0 var(--md-sys-shape-corner-small); }
    .label { max-width: 40ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (max-width: 599px) { .title { display: none; } }
    .clear { position: relative; display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; cursor: pointer; outline: none;
      background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); margin-left: 1px;
      border-radius: 0 var(--md-sys-shape-corner-small) var(--md-sys-shape-corner-small) 0; --md-focus-ring-shape: var(--md-sys-shape-corner-small); }
    .clear::after { content: ""; position: absolute; inset: -8px -4px; }
    .clear .ico { width: 18px; height: 18px; }
    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 280px; max-height: min(70vh, 640px); }
    md-menu-item .ico { width: 24px; height: 24px; }
    .group { display: flex; align-items: center; gap: 8px; padding: 12px 16px 6px; font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); color: var(--md-sys-color-on-surface); }
    .group .share { color: var(--md-sys-color-on-surface-variant); font-weight: 400; }
    .gav { width: 20px; height: 20px; flex: none; display: grid; place-items: center; color: #fff; background: var(--gc);
      -webkit-mask: var(--gs) center / contain no-repeat; mask: var(--gs) center / contain no-repeat; }
    .gav .ico { width: 12px; height: 12px; }
`;

export class UxaPersonaFilter extends LitElement {
  static properties = { data: { attribute: false }, scope: {}, tab: {} };
  data: any = null;
  scope = "all";
  tab = "overview";

  private pick(id: string) {
    legacy()?.navigate(this.tab, id, legacy()?.state().item);   // keep an open item, such as a task
  }

  render() {
    const b = legacy(), d = this.data;
    if (!b || !d) return nothing;
    const p = d.personas.find((x: any) => x.id === this.scope);
    const item = (x: any) => html`<md-menu-item ?selected=${x.id === this.scope} @click=${() => this.pick(x.id)}>
        <span slot="start" class="av">${unsafeHTML(b.avatar(x, 32))}</span>
        <div slot="headline">${x.alias}</div><div slot="supporting-text">${x.title}, ${Math.round(100 * x.share)}%</div>
      </md-menu-item>`;
    const groups: any[] = d.groups || [];
    return html`<span class="anchor">
      <button id="anchor" class="chip ${p ? "selected" : ""}" style=${p ? `--gc: var(--g${p.group.color})` : ""} aria-haspopup="menu"
          aria-label=${p ? `Persona: ${p.alias}, ${p.title}. Change` : "Persona: all visitors. Choose a persona"}
          @click=${() => { const m = this.renderRoot.querySelector<MdMenu>("md-menu"); if (m) m.open = !m.open; }}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${p ? html`<span class="av">${unsafeHTML(b.avatar(p, 24))}</span>` : unsafeHTML(ICON("users"))}
        <span class="label">${p ? html`${p.alias}<span class="title">, ${p.title}</span>` : "Persona"}</span>
        ${p ? nothing : unsafeHTML(ICON("arrow-drop-down"))}
      </button>
      ${p ? html`<button class="clear" aria-label="Show all visitors" @click=${() => this.pick("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${unsafeHTML(ICON("close"))}</button>` : nothing}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope === "all"} @click=${() => this.pick("all")}>
          <span slot="start" class="av">${unsafeHTML(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${groups.length ? groups.map((g: any) => html`<md-divider role="separator" tabindex="-1"></md-divider>
            <div class="group" role="presentation" style="--gc:var(--g${g.color});--gs:var(--md-shape-${({ 1: "cookie-9", 2: "clover-4", 3: "triangle", 4: "pentagon" } as Record<number, string>)[g.color] || "circle"})"><span class="gav">${unsafeHTML(ICON(g.icon))}</span>${g.label}
              <span class="share">· ${Math.round(100 * g.share)}% of engaged visitors</span></div>
            ${g.personas.map((id: string) => d.personas.find((x: any) => x.id === id)).filter(Boolean).map(item)}`)
          : d.personas.map(item)}
      </md-menu></span>`;
  }

  static styles = [iconStyles, chipStyles];
}
customElements.define("uxa-persona-filter", UxaPersonaFilter);
