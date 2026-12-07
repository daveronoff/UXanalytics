// Pains and needs: filter chips by signal and status over cards of pains, then what people need and
// can't find. Each pain shows the conversions it likely costs, the team's status (editors change it),
// and "Why?", which looks up Mouseflow recordings of it live.
import { html, nothing } from "lit";
import "../components/select-chip";
import "@material/web/button/text-button.js";
import "@material/web/select/outlined-select.js";
import "@material/web/select/select-option.js";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, raw, type Data } from "./ui";
import { failed, getJson, val } from "./settings-ui";

let signalFilter = "all", statusFilter = "all";   // kept across re-renders (changing the persona focus redraws the view)

export const STATUS: Record<string, { label: string; icon: string }> = {
  open: { label: "Open", icon: "circle" }, in_progress: { label: "In progress", icon: "construction" },
  fixed: { label: "Fixed", icon: "build" }, verified: { label: "Verified", icon: "task-alt" },
};

export class UxaPains extends LightView {
  static properties = { ...LightView.properties, filter: { state: true }, status: { state: true }, why: { state: true }, statuses: { state: true } };
  filter = signalFilter;
  status = statusFilter;
  /** recordings looked up per pain id: "loading", an answer, or an error */
  why: Record<string, Data> = {};
  /** statuses changed on this page since the data loaded */
  statuses: Record<string, Data> | null = null;

  private setFilter(f: string) { this.filter = signalFilter = f; }
  private setStatus(f: string) { this.status = statusFilter = f; }
  private statusOf(id: string): Data { return (this.statuses || this.data.pain_status || {})[id] || { status: "open" }; }

  private async changeStatus(p: Data, status: string) {
    try {
      const r = await fetch(`/api/pains/${p.id}/status`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.detail || `Something went wrong on the server (${r.status}). Try again`);
      this.statuses = body.pain_status;
      this.data.pain_status = body.pain_status;
      window.uxaUI?.snackbar(`Marked as ${STATUS[status].label.toLowerCase()}`);
    } catch (e) { failed("Could not change the status", e); }
  }

  private async lookWhy(p: Data) {
    if (this.why[p.id] && this.why[p.id] !== "loading") { const { [p.id]: _, ...rest } = this.why; this.why = rest; return; }
    this.why = { ...this.why, [p.id]: "loading" };
    try {
      const q = legacy()?.periodQuery() || "";
      this.why = { ...this.why, [p.id]: await getJson(`/api/pains/${p.id}/recordings${q ? `?${q}` : ""}`) };
    } catch (e) { this.why = { ...this.why, [p.id]: { error: e instanceof Error ? e.message : String(e) } }; }
  }

  /** the Mouseflow recordings found for one pain, under its row */
  private whyPanel(p: Data) {
    const w = this.why[p.id], H = h();
    if (!w) return nothing;
    if (w === "loading") return html`<div class="m3-why" aria-live="polite"><p class="m3-supporting">Looking for recordings in Mouseflow…</p></div>`;
    if (w.error) return html`<div class="m3-why"><p class="m3-supporting">${w.error}</p></div>`;
    if (!w.configured) return html`<div class="m3-why"><p class="m3-supporting">Connect Mouseflow's live API to watch recordings of this pain.
      <a href="/connectors" data-tab-link="connectors">See connectors</a></p></div>`;
    if (w.note) return html`<div class="m3-why"><p class="m3-supporting">${w.note}</p></div>`;
    const recs: Data[] = w.recordings || [];
    return html`<div class="m3-why">
      <p class="m3-supporting">${recs.length ? html`Recordings from the last days that show this on <code>${w.path}</code>. They open in Mouseflow.`
        : html`No recording of the last days shows this on <code>${w.path}</code>. Mouseflow records a sample of visits, so try again later or look in Mouseflow.`}</p>
      ${recs.length ? html`<ul class="m3-why-list">${recs.map((r) => html`<li><a href=${r.url} target="_blank" rel="noopener">${icon("play", "sm")}
        <span>${H.fmtDate(r.day)}${r.seconds ? `, ${Math.max(1, Math.round(r.seconds / 60))} min` : ""}${r.pages ? `, ${r.pages} pages` : ""}${r.device ? `, ${r.device}` : ""}</span></a></li>`)}</ul>` : nothing}
      ${w.list ? html`<a class="m3-link-out" href=${w.list} target="_blank" rel="noopener">All recordings in Mouseflow ${icon("open-in-new", "sm")}</a>` : nothing}
    </div>`;
  }

  private impactLine(p: Data) {
    const i = p.impact, H = h();
    if (p.overlay_only) return html`<span class="m3-impact none" title="Measured from Mouseflow recordings as a page-level overlay (not linked to GA4 conversions).">Page-level Mouseflow signal</span>`;
    if (!i) return html`<span class="m3-impact none" title="Fewer than ${this.data.k_anonymity} visitors on one side, so the conversions it costs can't be estimated.">Too few visitors to estimate the cost</span>`;
    return i.lost_conversions > 0
      ? html`<span class="m3-impact" title=${`Of the ${H.num(i.exposed)} visitors who were there, ${H.pct(i.rate_with)} of those with this pain reached a key conversion, ${H.pct(i.rate_without)} of those without. An estimate, not proof.`}>
          ≈ ${H.num(i.lost_conversions)} conversion${i.lost_conversions === 1 ? "" : "s"} lost</span>`
      : html`<span class="m3-impact none" title=${`Of the ${H.num(i.exposed)} visitors who were there, ${H.pct(i.rate_with)} of those with this pain reached a key conversion, ${H.pct(i.rate_without)} of those without.`}>No conversion loss seen</span>`;
  }

  private statusControl(p: Data) {
    const st = this.statusOf(p.id), H = h(), can = legacy()?.can("editor");
    const since = st.since ? `since ${H.fmtDate(st.since)}${st.by ? `, ${st.by}` : ""}` : "";
    if (!can) return st.status === "open" ? nothing : html`<span class="m3-pain-status ${st.status}" title=${since}>${icon(STATUS[st.status].icon, "sm")}${STATUS[st.status].label}</span>`;
    return html`<md-outlined-select class="m3-status-pick" aria-label="Status" title=${since} .value=${st.status}
        @change=${(e: Event) => { const v = val(e); if (v !== st.status) this.changeStatus(p, v); }}>
        ${Object.entries(STATUS).map(([k, v]) => html`<md-select-option value=${k} ?selected=${st.status === k}>
          <span slot="start">${icon(v.icon, "sm")}</span><div slot="headline">${v.label}</div></md-select-option>`)}</md-outlined-select>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), n = d.needs;
    const bySignal: Record<string, Data[]> = {};
    d.pains.forEach((p: Data) => { (bySignal[p.signal] = bySignal[p.signal] || []).push(p); });
    if (this.filter !== "all" && !bySignal[this.filter]) this.filter = "all";
    const trend = Object.fromEntries(d.trends.pains.map((p: Data) => [p.signal + p.where, p]));
    const shown = Object.entries(bySignal).filter(([s]) => this.filter === "all" || s === this.filter);
    const byStatus = (p: Data) => this.status === "all" || this.statusOf(p.id).status === this.status;
    const visible = shown.map(([sig, rows]) => [sig, rows.filter(byStatus)] as [string, Data[]]).filter(([, rows]) => rows.length);
    const lost = d.pains.reduce((a: number, p: Data) => a + (p.impact?.lost_conversions || 0), 0);
    const mfLive = !!(d.connectors || []).find((c: Data) => c.id === "mouseflow")?.live?.configured;
    const counts: Record<string, number> = {};
    d.pains.forEach((p: Data) => { const s = this.statusOf(p.id).status; counts[s] = (counts[s] || 0) + 1; });
    return html`
      ${pageHeader("Pains and needs", `${periodLine(d, false)}. Severity = share of visitors affected × signal weight.${lost ? " Per-pain conversion gaps are shown individually (not summed, since one visitor can hit multiple pains)." : ""}`,
        exportMenu(this, "pains"), filterRow(this, "pains", html`
        ${Object.keys(bySignal).length > 1 ? html`<uxa-select-chip label="Signal" icon="triangle-alert" .value=${this.filter}
          .options=${Object.entries(bySignal).map(([s, rows]) => ({ value: s, label: H.short(rows[0].signal_label), count: rows.length, icon: H.SIGNAL_ICON[s] || "triangle-alert" }))}
          @change=${(e: CustomEvent<string>) => this.setFilter(e.detail)}></uxa-select-chip>` : nothing}
        <uxa-select-chip label="Status" icon="task-alt" .value=${this.status}
          .options=${Object.entries(STATUS).map(([k, v]) => ({ value: k, label: v.label, count: counts[k] || 0, icon: v.icon }))}
          @change=${(e: CustomEvent<string>) => this.setStatus(e.detail)}></uxa-select-chip>`))}
      ${!d.available.click_signals && d.available.unlinked_mouseflow_mode !== "overlay" ? html`<section class="m3-card m3-banner">${icon("info")}<p>Only Google Analytics is connected, so frustration is read from behaviour:
        going straight back, forms started but not sent or started twice, reworded searches, 404 pages and very short visits. Rage clicks, dead clicks and errors need a session analytics tool.</p>
        ${legacy()?.can("admin") ? html`<md-text-button @click=${() => this.go("connectors")}>See connectors</md-text-button>` : nothing}</section>` : nothing}
      ${visible.length ? nothing : html`<p class="m3-supporting">No pain has this status.</p>`}
      <div class="m3-grid-2">${visible.map(([sig, rows]) => html`<section class="m3-card">
        ${cardHead(H.SIGNAL_ICON[sig] || "triangle-alert", H.short(rows[0].signal_label), raw(H.ev(rows[0].claims.signal)))}
        <ul class="m3-list divided">${rows.map((p: Data) => { const tr = trend[p.signal + p.where]; return html`<li class="m3-list-item m3-pain-row">
          <span class="m3-lead tone-negative">${icon("triangle-alert")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${p.statement} ${raw(H.ev(p.claims.cause, { compact: true }))}</div>
            <div class="m3-list-supporting">${H.num(p.visitors)} visitors (${H.pct(p.share, 1)}) ${tr ? raw(H.delta(tr.change, false, { note: "vs the period before" })) : nothing}</div>
            <div class="m3-pain-meta">${this.impactLine(p)}${this.statusControl(p)}
              ${p.path && mfLive ? html`<md-text-button class="m3-why-btn" @click=${() => this.lookWhy(p)} aria-expanded=${this.why[p.id] ? "true" : "false"}>
                <span slot="icon">${icon("play")}</span>Why? See recordings</md-text-button>` : nothing}</div>
            ${this.whyPanel(p)}</div>
          <span class="m3-metric strong" title="Severity">${p.severity}</span></li>`; })}</ul></section>`)}</div>
      <h2 class="m3-section-title">Needs</h2>
      <div class="m3-grid-3">
        <section class="m3-card">${cardHead("book-open", "What people read up on", raw(H.ev({ basis: "assumption", confidence: "medium", why: "Needs are attached to pages in taxonomy.yaml; reading a page suggests the need." })))}${raw(H.bars(n.content_needs, { icon: () => "book-open" }))}</section>
        <section class="m3-card">${cardHead("search-x", n.content_gaps_basis === "measured" ? "Searches that find nothing" : "Searches people struggle with", raw(H.ev(n.claim)))}${raw(H.bars(n.content_gaps, { label: "label", icon: () => "search-x", color: "var(--bad)",
          tip: (r: Data) => `${r.query}: ${H.num(r.visitors)} visitors${r.struggle_rate ? `, ${H.pct(r.struggle_rate)} of those who searched it reworded or left` : ""}` }))}</section>
        <section class="m3-card">${cardHead("search", "Top search terms")}${raw(H.bars(n.search_terms, { label: "label", icon: () => "search" }))}</section>
      </div>`;
  }
}
customElements.define("uxa-pains", UxaPains);
