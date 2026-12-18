// Needs & search gaps (/pains/needs): what people read up on, the searches that find nothing, and the top search terms.
import { html, nothing } from "lit";
import { LightView, cardHead, exportMenu, filterRow, h, pageHeader, periodLine, raw, type Data } from "./ui";

export class UxaNeeds extends LightView {
  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), n = d.needs;
    return html`
      ${pageHeader("Needs and search gaps", `${periodLine(d, false)}. What people read up on and what they search for but can't find.`,
        exportMenu(this, "pains"), filterRow(this, "needs"))}
      <div class="m3-grid-3">
        <section class="m3-card">${cardHead("book-open", "What people read up on", raw(H.ev({ basis: "assumption", confidence: "medium", why: "Needs are attached to pages in taxonomy.yaml; reading a page suggests the need." })))}${raw(H.bars(n.content_needs, { icon: () => "book-open" }))}</section>
        <section class="m3-card">${cardHead("search-x", n.content_gaps_basis === "measured" ? "Searches that find nothing" : "Searches people struggle with", raw(H.ev(n.claim)))}${raw(H.bars(n.content_gaps, { label: "label", icon: () => "search-x", color: "var(--bad)",
          tip: (r: Data) => `${r.query}: ${H.num(r.visitors)} visitors${r.struggle_rate ? `, ${H.pct(r.struggle_rate)} of those who searched it reworded or left` : ""}` }))}</section>
        <section class="m3-card">${cardHead("search", "Top search terms")}${raw(H.bars(n.search_terms, { label: "label", icon: () => "search" }))}</section>
      </div>`;
  }
}
customElements.define("uxa-needs", UxaNeeds);
