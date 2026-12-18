// Assumptions: everything the dashboard interprets rather than counts. A confidence summary, filter chips
// for topic and confidence, then one card per topic with each assumption as a list item: claim, why,
// how to check it, and assist chips for the connectors that would make it more certain.
import { html, nothing } from "lit";
import "@material/web/chips/chip-set.js";
import "../components/select-chip";
import "@material/web/chips/filter-chip.js";
import "@material/web/button/text-button.js";
import { legacy } from "../state";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, raw, type Data } from "./ui";

const filter = { area: "all", confidence: "all" };   // kept across re-renders
const LEVELS = ["low", "medium", "high"];

export class UxaAssumptions extends LightView {
  static properties = { ...LightView.properties, area: { state: true }, confidence: { state: true }, allOpen: { state: true } };
  area = filter.area;
  confidence = filter.confidence;
  allOpen = false;

  private set(k: "area" | "confidence", v: string) {
    const next = this[k] === v ? "all" : v;
    this[k] = filter[k] = next;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), u = legacy()!, admin = !!u.can("admin");
    const persona = (id: string) => d.personas.find((p: Data) => p.id === id);
    let rows: Data[] = d.assumptions;
    if (d._persona) rows = rows.filter((a) => a.persona === d._persona.id);
    else if (d._group) rows = rows.filter((a) => (d._group.personas || []).includes(a.persona));   // a persona group: its members only
    const counts: Record<string, number> = { low: 0, medium: 0, high: 0 };
    rows.forEach((a) => { if (counts[a.confidence] != null) counts[a.confidence] += 1; });
    const total = rows.length || 1;
    const areas = [...new Set(rows.map((a) => a.area as string))];
    if (this.area !== "all" && !areas.includes(this.area)) this.area = "all";
    const shown = rows.filter((a) => (this.area === "all" || a.area === this.area) && (this.confidence === "all" || a.confidence === this.confidence));
    const groups: Record<string, Data[]> = {};
    shown.forEach((a) => { (groups[a.area] = groups[a.area] || []).push(a); });
    const areaName = (a: string) => H.AREA_LABEL[a] || H.cap(a);
    const entries = Object.entries(groups);
    const filtered = this.area !== "all" || this.confidence !== "all";
    return html`
      ${pageHeader("Assumptions", "Everything interpreted rather than counted, least certain first", exportMenu(this, "assumptions"), filterRow(this, "assumptions", html`
        <uxa-select-chip label="Topic" icon="tag" .value=${this.area}
          .options=${areas.map((a) => ({ value: a, label: areaName(a), count: rows.filter((r) => r.area === a).length }))}
          @change=${(e: CustomEvent<string>) => { this.area = filter.area = e.detail; }}></uxa-select-chip>
        <md-chip-set class="m3-filters" aria-label="Filter by confidence">
          ${LEVELS.map((c) => html`<md-filter-chip label=${`${H.cap(c)} confidence`} ?selected=${this.confidence === c} ?disabled=${!counts[c]}
            @click=${() => this.set("confidence", c)}></md-filter-chip>`)}
        </md-chip-set>`))}
      <section class="m3-card">
        ${cardHead("lightbulb", `${rows.length} assumptions`, html`<span class="m3-hint">${counts.low} low, ${counts.medium} medium, ${counts.high} high confidence</span>
          ${entries.length > 1 ? html`<button type="button" class="m3-btn-sec sm" @click=${() => { this.allOpen = !this.allOpen; }}>${this.allOpen ? "Collapse groups" : `Expand all ${entries.length} groups`}</button>` : nothing}`)}
        <div class="m3-conf-bar" role="img" aria-label=${`${counts.low} low, ${counts.medium} medium, ${counts.high} high confidence`}>
          ${LEVELS.map((c) => counts[c] ? html`<span class="c-${c}" style="flex-grow:${counts[c] / total}"></span>` : nothing)}</div>
        <p class="m3-note">Each group explains why we believe it, how to verify it with real people, and which connector makes it more certain.</p>
      </section>
      ${entries.length ? entries.map(([area, list], idx) => {
        const vals = [...new Set(list.map((a) => a.validate).filter(Boolean))];
        const sharedCheck = list.length > 1 && vals.length === 1 ? vals[0] : "";
        const lowCount = list.filter((a) => a.confidence === "low").length;
        return html`<details class="m3-card m3-acc" ?open=${idx === 0 || filtered || this.allOpen}>
          <summary class="m3-acc-head">
            <span class="m3-icon-box">${icon(H.AREA_ICON?.[area] || "lightbulb")}</span>
            <h2>${areaName(area)}</h2>
            <span class="m3-hint">${list.length} assumption${list.length > 1 ? "s" : ""}${lowCount ? `, ${lowCount} low confidence` : ""}</span>
            <span class="m3-acc-chev" aria-hidden="true">${icon("chevron-down", "sm")}</span>
          </summary>
          ${sharedCheck ? html`<div class="m3-check shared">${icon("flask-conical", "sm")}<span><strong>How to check this group:</strong> ${sharedCheck}</span></div>` : nothing}
          <ul class="m3-list divided">${list.map((a) => { const p = a.persona && persona(a.persona); return html`<li class="m3-list-item m3-assumption">
            <span class="m3-lead conf-${a.confidence}" title=${`${H.cap(a.confidence)} confidence`}>${icon(a.confidence === "high" ? "circle-check" : a.confidence === "medium" ? "circle-dot" : "circle-dashed")}</span>
            <div class="m3-list-text">
              <div class="m3-list-headline wrap">${a.claim} ${raw(H.ev(a, { compact: true }))}</div>
              ${a.why ? html`<div class="m3-list-supporting">${a.why}</div>` : nothing}
              ${a.validate && !sharedCheck ? html`<div class="m3-check">${icon("flask-conical", "sm")}<span><strong>How to check:</strong> ${a.validate}</span></div>` : nothing}
              <div class="m3-chips-inline">
                ${p ? html`<button class="m3-assist" data-scope=${p.id} style="--gc:${H.gc(p.group)}">${raw(u.avatar(p, 20))}${p.alias}</button>`
                  : a.subject ? html`<span class="m3-assist plain">${icon("tag", "sm")}${a.subject}</span>` : nothing}
                ${(a.improve_with || []).map((id: string) => admin
                  ? html`<a class="m3-assist" href="/admin/connectors" data-tab-link="connectors" title="More certain with this source: open Connectors">${icon("link", "sm")}${H.connectorName(id)}</a>`
                  : html`<span class="m3-assist plain" title="More certain with this source">${icon("link", "sm")}${H.connectorName(id)}</span>`)}
              </div>
            </div>
            <span class="m3-trailing m3-conf-label conf-${a.confidence}">${H.cap(a.confidence)}</span>
          </li>`; })}</ul></details>`;
      })
        : html`<section class="m3-card m3-empty">${icon("filter-x")}<p>No assumptions match these filters.</p>
          <md-text-button @click=${() => { this.area = filter.area = "all"; this.confidence = filter.confidence = "all"; }}>Show all</md-text-button></section>`}`;
  }
}
customElements.define("uxa-assumptions", UxaAssumptions);
