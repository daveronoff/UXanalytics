// Pains and needs: filter chips by signal over cards of pains, then what people need and can't find.
import { html, nothing } from "lit";
import "@material/web/chips/chip-set.js";
import "@material/web/chips/filter-chip.js";
import "@material/web/button/text-button.js";
import { LightView, cardHead, focusLine, h, icon, pageHeader, raw, type Data } from "./ui";

let signalFilter = "all";   // kept across re-renders (changing the persona focus redraws the view)

export class UxaPains extends LightView {
  static properties = { ...LightView.properties, filter: { state: true } };
  filter = signalFilter;

  private setFilter(f: string) { this.filter = signalFilter = f; }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), n = d.needs;
    const bySignal: Record<string, Data[]> = {};
    d.pains.forEach((p: Data) => { (bySignal[p.signal] = bySignal[p.signal] || []).push(p); });
    if (this.filter !== "all" && !bySignal[this.filter]) this.filter = "all";
    const trend = Object.fromEntries(d.trends.pains.map((p: Data) => [p.signal + p.where, p]));
    const shown = Object.entries(bySignal).filter(([s]) => this.filter === "all" || s === this.filter);
    return html`
      ${pageHeader("Pains and needs", html`${focusLine(d)} · severity = share of visitors affected × signal weight`)}
      ${!d.available.click_signals ? html`<section class="m3-card m3-banner">${icon("info")}<p>Only Google Analytics is connected, so frustration is read from behaviour:
        going straight back, forms started but not sent or started twice, reworded searches, 404 pages and very short visits. Rage clicks, dead clicks and errors need a session analytics tool.</p>
        <md-text-button @click=${() => this.go("connectors")}>See connectors</md-text-button></section>` : nothing}
      ${Object.keys(bySignal).length > 1 ? html`<md-chip-set class="m3-filters" aria-label="Filter by signal">
        <md-filter-chip label="All signals" ?selected=${this.filter === "all"} @click=${() => this.setFilter("all")}></md-filter-chip>
        ${Object.entries(bySignal).map(([s, rows]) => html`<md-filter-chip label=${`${H.short(rows[0].signal_label)} (${rows.length})`} ?selected=${this.filter === s}
          @click=${() => this.setFilter(this.filter === s ? "all" : s)}></md-filter-chip>`)}
      </md-chip-set>` : nothing}
      <div class="m3-grid-2">${shown.map(([sig, rows]) => html`<section class="m3-card">
        ${cardHead(H.SIGNAL_ICON[sig] || "triangle-alert", H.short(rows[0].signal_label), raw(H.ev(rows[0].claims.signal)))}
        <ul class="m3-list divided">${rows.map((p: Data) => { const tr = trend[p.signal + p.where]; return html`<li class="m3-list-item">
          <span class="m3-lead tone-negative">${icon("triangle-alert")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${p.statement} ${raw(H.ev(p.claims.cause, { compact: true }))}</div>
            <div class="m3-list-supporting">${H.num(p.visitors)} visitors (${H.pct(p.share, 1)}) ${tr ? raw(H.delta(tr.change, false, { note: "vs previous 30 days" })) : nothing}</div></div>
          <span class="m3-metric strong" title="Severity">${p.severity}</span></li>`; })}</ul></section>`)}</div>
      <h2 class="m3-section-title">Needs</h2>
      <div class="m3-grid-3">
        <section class="m3-card">${cardHead("book-open", "What people read up on", raw(H.ev({ basis: "assumption", confidence: "medium", why: "Needs are attached to pages in taxonomy.yaml; reading a page suggests the need." })))}${raw(H.bars(n.content_needs, { icon: () => "book-open" }))}</section>
        <section class="m3-card">${cardHead("search-x", "Searches that don't find anything", raw(H.ev(n.claim)))}${raw(H.bars(n.content_gaps, { label: "query", icon: () => "search-x", color: "var(--bad)",
          tip: (r: Data) => `${r.query}: ${H.num(r.visitors)} visitors${r.struggle_rate ? `, ${H.pct(r.struggle_rate)} of those who searched it reworded or left` : ""}` }))}</section>
        <section class="m3-card">${cardHead("search", "Top search terms")}${raw(H.bars(n.search_terms, { label: "term", icon: () => "search" }))}</section>
      </div>`;
  }
}
customElements.define("uxa-pains", UxaPains);
