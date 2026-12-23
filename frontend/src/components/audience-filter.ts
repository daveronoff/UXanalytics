// The Audience filter: one button that shows whose numbers are on the page ("All visitors", "Researchers",
// "Researchers · Charlie") and opens the grouped menu of persona groups and personas with their shares.
// It is the only control for the persona focus; the filter bar shows a removable chip next to it when set.
import { LitElement, css, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/menu/menu.js";
import "@material/web/menu/menu-item.js";
import "@material/web/divider/divider.js";
import { legacy } from "../state";
import { iconStyles } from "../styles";
import { filterStyles, pressStates, toggleMenu } from "./filter-styles";

/* eslint-disable @typescript-eslint/no-explicit-any */
const SHAPES: Record<number, string> = { 1: "cookie-9", 2: "clover-4", 3: "triangle", 4: "pentagon" };

export interface Audience { group?: any; persona?: any; dormant?: any; /** the short name: "Charlie", "Researchers" */ name: string }

/** Who a scope ("all", "group:<id>" or a persona id) stands for; null for all visitors. */
export function audienceOf(data: any, scope: string): Audience | null {
  if (!data || !scope || scope === "all") return null;
  const groups: any[] = data.groups || [];
  const group = groups.find((g) => `group:${g.id}` === scope);
  if (group) return { group, name: group.label };
  const persona = (data.personas || []).find((p: any) => p.id === scope);
  if (persona) return { persona, group: groups.find((g) => g.id === persona.group?.id || g.personas?.includes(persona.id)), name: persona.alias };
  const dormant = (data.dormant_personas || []).find((p: any) => p.id === scope);
  return dormant ? { dormant, name: dormant.alias } : null;
}

export class UxaAudienceFilter extends LitElement {
  static properties = { data: { attribute: false }, scope: {}, tab: {} };
  data: any = null;
  scope = "all";
  tab = "overview";

  private pick(id: string) {
    legacy()?.navigate(this.tab, id, legacy()?.state().item);   // keep an open item, such as a task
  }

  private groupIcon(g: any, slot = "") {
    return html`<span slot=${slot || nothing} class="gav" style="--gc:var(--g${g.color});--gs:var(--md-shape-${SHAPES[g.color] || "circle"})">${unsafeHTML(ICON(g.icon))}</span>`;
  }

  render() {
    const b = legacy(), d = this.data;
    if (!b || !d) return nothing;
    const groups: any[] = d.groups || [], dormant: any[] = d.dormant_personas || [];
    const a = audienceOf(d, this.scope), p = a?.persona, dp = a?.dormant;
    const spoken = p ? `${a?.group ? `${a.group.label}, ` : ""}${p.alias}, ${p.title}` : dp ? `${dp.alias}, ${dp.status_label}` : a ? a.name : "all visitors";
    const persona = (x: any) => html`<md-menu-item ?selected=${x.id === this.scope} @click=${() => this.pick(x.id)}>
        <span slot="start" class="av">${unsafeHTML(b.avatar(x, 32))}</span>
        <div slot="headline">${x.alias}</div><div slot="supporting-text">${x.title}, ${Math.round(100 * x.share)}%</div>
      </md-menu-item>`;
    return html`<span class="anchor">
      <button id="anchor" class="filter" aria-haspopup="menu" aria-label=${`Audience: ${spoken}. Change`} @click=${toggleMenu}>
        ${pressStates}
        ${p || dp ? html`<span class="av">${unsafeHTML(b.avatar(p || dp, 24, dp ? { dormant: true } : undefined))}</span>`
          : a ? this.groupIcon(a.group) : unsafeHTML(ICON("users"))}
        <span class="label">${p ? html`${a?.group ? html`<span class="of">${a.group.label} · </span>` : nothing}${p.alias}`
          : dp ? `${dp.alias} (${dp.status_label})` : a ? a.name : "All visitors"}</span>
        ${unsafeHTML(ICON("arrow-drop-down"))}
      </button>
      <md-menu anchor="anchor" positioning="popover" anchor-corner="end-start" menu-corner="start-start">
        <md-menu-item ?selected=${this.scope === "all"} @click=${() => this.pick("all")}>
          <span slot="start" class="av">${unsafeHTML(ICON("users"))}</span><div slot="headline">All visitors</div>
          <div slot="supporting-text">The whole audience</div></md-menu-item>
        ${groups.length ? groups.map((g: any) => html`<md-divider role="separator" tabindex="-1"></md-divider>
            <md-menu-item ?selected=${this.scope === `group:${g.id}`} @click=${() => this.pick(`group:${g.id}`)}>
              ${this.groupIcon(g, "start")}
              <div slot="headline">${g.label} (group)</div>
              <div slot="supporting-text">${Math.round(100 * g.share)}% of engaged visitors · ${g.personas.length} persona${g.personas.length === 1 ? "" : "s"}</div>
            </md-menu-item>
            ${g.personas.map((id: string) => d.personas.find((x: any) => x.id === id)).filter(Boolean).map(persona)}`)
          : d.personas.map(persona)}
        ${dormant.length ? html`<md-divider role="separator" tabindex="-1"></md-divider>
          <div class="group">${unsafeHTML(ICON("history"))}<span>Dormant &amp; low-volume</span><span class="share">${dormant.length}</span></div>
          ${dormant.map((x: any) => html`<md-menu-item ?selected=${x.id === this.scope} @click=${() => b.navigate("personas", x.id)}>
            <span slot="start" class="av">${unsafeHTML(b.avatar(x, 32, { dormant: true }))}</span>
            <div slot="headline">${x.alias}</div><div slot="supporting-text">${x.title} · ${x.status_label}</div>
          </md-menu-item>`)}` : nothing}
      </md-menu></span>`;
  }

  static styles = [iconStyles, filterStyles, css`
    .group { display: flex; align-items: center; gap: 8px; padding: 12px 16px 6px; font-size: var(--md-sys-typescale-label-medium-size);
      font-weight: var(--md-sys-typescale-emphasized-label-medium-weight); letter-spacing: var(--md-sys-typescale-label-medium-tracking); color: var(--md-sys-color-on-surface); }
    .group .share { color: var(--md-sys-color-on-surface-variant); font-weight: 400; }
    .gav { width: 20px; height: 20px; flex: none; display: grid; place-items: center; color: #fff; background: var(--gc);
      -webkit-mask: var(--gs) center / contain no-repeat; mask: var(--gs) center / contain no-repeat; }
    .gav .ico, .filter .gav .ico { width: 12px; height: 12px; }
  `];
}
customElements.define("uxa-audience-filter", UxaAudienceFilter);
