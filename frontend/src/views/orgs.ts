// Organisations: identifiable corporate networks as a list with metric columns, like the jobs list.
import { html, nothing } from "lit";
import { LightView, cardHead, exportMenu, h, icon, pageHeader, siteWideRow, type Data } from "./ui";

type OrgSort = "visitors" | "intent";

export class UxaOrgs extends LightView {
  static properties = { ...LightView.properties, sortBy: { state: true } };
  sortBy: OrgSort = "visitors";

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), o = d.organizations;
    const key = this.sortBy === "intent" ? "avg_intent" : "visitors";
    // the list always reads in the order the person picked; ties keep the other measure as the tie-break
    const rows: Data[] = [...o.organizations].sort((a: Data, b: Data) => b[key] - a[key] || b.visitors - a.visitors || b.avg_intent - a.avg_intent);
    return html`
      ${pageHeader("Organisations", `${H.pct(o.coverage)} of visitors on identifiable corporate networks`, exportMenu(this, "orgs"), siteWideRow(this, "orgs", undefined, false))}
      ${d.available?.organizations ? nothing : html`<section class="m3-card">${cardHead("building-2", "Organisations aren't resolved on this site")}
        <p class="m3-supporting">Organisation names come from looking up the network a visit comes from, and only for identifiable corporate networks.
          That lookup is not switched on here, so no organisation is listed. Home and mobile networks are never resolved, and nothing leaves your
          own collector: visits are not sent to a third party to find out who they are.</p></section>`}
      <section class="m3-card">${cardHead("building-2", this.sortBy === "intent" ? "Organisations, highest intent first" : "Organisations, most visitors first")}
        ${o.organizations.length > 1 ? html`<span class="m3-sort-group" role="group" aria-label="Sort organisations">
          ${([["visitors", "By visitors"], ["intent", "By intent"]] as const).map(([k, lbl]) => html`
            <button type="button" class="m3-sort-pill" aria-pressed=${this.sortBy === k ? "true" : "false"} @click=${() => { this.sortBy = k; }}>${lbl}</button>`)}
        </span>` : nothing}
        ${o.organizations.length ? html`
        <div class="m3-cols-head m3-org" aria-hidden="true"><span>Organisation</span><span>Visitors</span><span>Roles</span><span>Intent</span></div>
        <ul class="m3-list divided">${rows.map((r: Data) => html`<li class="m3-list-item m3-org">
          <span class="m3-lead">${icon("building-2")}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${r.name}${r.converted ? html`<span class="m3-status connected">${icon("circle-check", "sm")}Converted</span>` : nothing}</div>
            <div class="m3-list-supporting">${r.industry} · ${r.size_band}</div>
            <div class="m3-chips-inline">
              <span class="m3-assist">${icon(H.STAGE_ICON[r.furthest_stage] || "flag", "sm")}Furthest: ${H.cap(r.furthest_stage)}</span>
              ${r.top_topics.map((t: string) => html`<span class="m3-assist plain">${t}</span>`)}
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${H.num(r.visitors)}</span>
          <span class="m3-metric" data-label="Roles">${r.committee_breadth}</span>
          <span class="m3-metric strong" data-label="Intent">${r.avg_intent}</span>
        </li>`)}</ul>` : html`<p class="m3-supporting">No organisation has enough visitors to be listed.</p>`}
        <p class="m3-note">Only organisations with at least ${d.k_anonymity} visitors are listed. Home and mobile networks are never resolved,
          and per-role counts inside an organisation are never shown.</p></section>`;
  }
}
customElements.define("uxa-orgs", UxaOrgs);
