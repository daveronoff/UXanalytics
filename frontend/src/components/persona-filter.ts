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
    :host { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .anchor { position: relative; display: inline-flex; align-items: center; }
    /* Instrument control chip: 32px high, crisp 8px radius so utility controls stay distinct from colored persona pills */
    .chip { position: relative; display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px; margin: 0;
      border: 1px solid var(--lumina-border, var(--md-sys-color-outline)); border-radius: 8px; background: var(--card, transparent);
      color: var(--ink, var(--md-sys-color-on-surface)); cursor: pointer; outline: none; --md-focus-ring-shape: 8px;
      font: 500 13px / 1 var(--md-ref-typeface-plain); letter-spacing: 0.005em; }
    .chip::after { content: ""; position: absolute; inset: -8px 0; }   /* 48dp touch target */
    .chip .ico { width: 17px; height: 17px; color: var(--ink-2, var(--md-sys-color-on-surface-variant)); }
    .chip.selected { background: color-mix(in srgb, var(--gc, var(--md-sys-color-secondary-container)) 18%, var(--card, #fff));
      color: var(--md-sys-color-on-surface); border-color: var(--gc, var(--md-sys-color-primary));
      padding: 0 10px 0 8px; border-radius: 8px 0 0 8px; }
    .label { max-width: 40ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (max-width: 599px) { .title { display: none; } }
    .clear { position: relative; display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 1px solid var(--gc, var(--md-sys-color-primary));
      border-left: 0; cursor: pointer; outline: none;
      background: color-mix(in srgb, var(--gc, var(--md-sys-color-secondary-container)) 18%, var(--card, #fff));
      color: var(--md-sys-color-on-surface); margin-left: 0;
      border-radius: 0 8px 8px 0; --md-focus-ring-shape: 8px; }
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
    .scope-strip { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .gpill { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border-radius: 999px;
      border: 1px solid color-mix(in srgb, var(--gc) 45%, var(--md-sys-color-outline-variant));
      background: var(--card, transparent); color: var(--md-sys-color-on-surface); cursor: pointer;
      font: 600 12px / 1 var(--md-ref-typeface-plain); transition: background-color 150ms ease, border-color 150ms ease; }
    .gpill:hover { background: color-mix(in srgb, var(--gc) 12%, var(--card, transparent)); }
    .gpill[aria-pressed="true"] { background: color-mix(in srgb, var(--gc) 22%, var(--card, transparent));
      border-color: var(--gc); font-weight: 700; }
    .gpill .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--gc); flex: none; }
    .gpill .pct { opacity: .72; font-variant-numeric: tabular-nums; font-weight: 500; }
    .sub-sep { width: 1px; height: 18px; background: var(--md-sys-color-outline-variant); margin: 0 2px; }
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
    const groups: any[] = d.groups || [];
    const shapes: Record<number, string> = { 1: "cookie-9", 2: "clover-4", 3: "triangle", 4: "pentagon" };
    const isGroup = String(this.scope || "").startsWith("group:");
    const gSel = isGroup ? groups.find((x: any) => `group:${x.id}` === this.scope) : null;
    const p = !isGroup ? d.personas.find((x: any) => x.id === this.scope) : null;
    const dormant: any[] = d.dormant_personas || [];
    const dp = !isGroup && !p ? dormant.find((x: any) => x.id === this.scope) : null;
    const activeGroup = gSel || (p ? groups.find((x: any) => x.id === p.group?.id || x.personas?.includes(p.id)) : null);
    const col = gSel ? gSel.color : p ? p.group?.color : null;
    const item = (x: any) => html`<md-menu-item ?selected=${x.id === this.scope} @click=${() => this.pick(x.id)}>
        <span slot="start" class="av">${unsafeHTML(b.avatar(x, 32))}</span>
        <div slot="headline">${x.alias}</div><div slot="supporting-text">${x.title}, ${Math.round(100 * x.share)}%</div>
      </md-menu-item>`;
    return html`<span class="anchor">
      <button id="anchor" class="chip ${p || gSel || dp ? "selected" : ""}" style=${col ? `--gc: var(--g${col})` : ""} aria-haspopup="menu"
          aria-label=${p ? `Persona: ${p.alias}, ${p.title}. Change` : gSel ? `Persona group: ${gSel.label}. Change` : dp ? `Dormant persona: ${dp.alias}, ${dp.title}. Change` : "Persona: all visitors. Choose a persona"}
          @click=${() => { const m = this.renderRoot.querySelector<MdMenu>("md-menu"); if (m) m.open = !m.open; }}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>
        ${p ? html`<span class="av">${unsafeHTML(b.avatar(p, 24))}</span>`
          : dp ? html`<span class="av">${unsafeHTML(b.avatar(dp, 24, { dormant: true }))}</span>`
          : gSel ? html`<span class="gav" style="--gc:var(--g${gSel.color});--gs:var(--md-shape-${shapes[gSel.color] || "circle"})">${unsafeHTML(ICON(gSel.icon))}</span>`
          : unsafeHTML(ICON("users"))}
        <span class="label">${p ? html`${p.alias}<span class="title">, ${p.title}</span>` : dp ? html`${dp.alias}<span class="title"> (${dp.status_label})</span>` : gSel ? html`${gSel.label}<span class="title"> (group)</span>` : "Persona"}</span>
        ${p || gSel || dp ? nothing : unsafeHTML(ICON("arrow-drop-down"))}
      </button>
      ${p || gSel || dp ? html`<button class="clear" style=${col ? `--gc: var(--g${col})` : ""} aria-label="Show all visitors" @click=${() => this.pick("all")}>
        <md-focus-ring></md-focus-ring><md-ripple></md-ripple>${unsafeHTML(ICON("close"))}</button>` : nothing}
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope === "all"} @click=${() => this.pick("all")}>
          <span slot="start" class="av">${unsafeHTML(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${groups.length ? groups.map((g: any) => html`<md-divider role="separator" tabindex="-1"></md-divider>
            <md-menu-item ?selected=${this.scope === `group:${g.id}`} @click=${() => this.pick(`group:${g.id}`)}>
              <span slot="start" class="gav" style="--gc:var(--g${g.color});--gs:var(--md-shape-${shapes[g.color] || "circle"})">${unsafeHTML(ICON(g.icon))}</span>
              <div slot="headline">${g.label} (group)</div>
              <div slot="supporting-text">${Math.round(100 * g.share)}% of engaged visitors · ${g.personas.length} persona${g.personas.length === 1 ? "" : "s"}</div>
            </md-menu-item>
            ${g.personas.map((id: string) => d.personas.find((x: any) => x.id === id)).filter(Boolean).map(item)}`)
          : d.personas.map(item)}
        ${dormant.length ? html`<md-divider role="separator" tabindex="-1"></md-divider>
          <div class="group">${unsafeHTML(ICON("history"))}<span>Dormant &amp; low-volume</span><span class="share">${dormant.length}</span></div>
          ${dormant.map((x: any) => html`<md-menu-item ?selected=${x.id === this.scope} @click=${() => b.navigate("personas", x.id)}>
            <span slot="start" class="av">${unsafeHTML(b.avatar(x, 32, { dormant: true }))}</span>
            <div slot="headline">${x.alias}</div><div slot="supporting-text">${x.title} · ${x.status_label}</div>
          </md-menu-item>`)}` : nothing}
      </md-menu></span>
      ${groups.length ? html`<span class="scope-strip" role="group" aria-label="Persona group quick filter">
        ${groups.map((g: any) => {
          const on = activeGroup?.id === g.id;
          return html`<button type="button" class="gpill" style="--gc:var(--g${g.color})" aria-pressed=${on ? "true" : "false"}
            @click=${() => this.pick(this.scope === `group:${g.id}` ? "all" : `group:${g.id}`)}>
            <span class="dot" aria-hidden="true"></span><span>${g.label}</span><span class="pct">${Math.round(100 * g.share)}%</span></button>`;
        })}
        ${activeGroup && activeGroup.personas.length > 1 ? html`<span class="sub-sep" aria-hidden="true"></span>
          ${activeGroup.personas.map((id: string) => d.personas.find((x: any) => x.id === id)).filter(Boolean).map((x: any) => html`
            <button type="button" class="gpill" style="--gc:var(--g${activeGroup.color})" aria-pressed=${this.scope === x.id ? "true" : "false"}
              @click=${() => this.pick(this.scope === x.id ? `group:${activeGroup.id}` : x.id)}>
              <span>${x.alias}</span><span class="pct">${Math.round(100 * x.share)}%</span></button>`)}` : nothing}
      </span>` : nothing}`;
  }

  static styles = [iconStyles, chipStyles];
}
customElements.define("uxa-persona-filter", UxaPersonaFilter);
