// Pains and needs: filter chips by signal over cards of pains, then what people need and
// can't find. Each pain shows the conversions it likely costs, its severity, and "Why?",
// which looks up Mouseflow recordings of it live.
import { html, nothing } from "lit";
import "../components/select-chip";
import "@material/web/button/text-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, raw, type Data } from "./ui";
import { getJson } from "./settings-ui";

let signalFilter = "all";   // kept across re-renders (changing the persona focus redraws the view)

/** Map a numeric severity score (% of visitors × signal weight, higher = worse) to a human tier. */
export function severityTier(score: number): { id: "critical" | "high" | "medium" | "low"; label: string } {
  if (score >= 10) return { id: "critical", label: "Critical" };
  if (score >= 5) return { id: "high", label: "High" };
  if (score >= 2) return { id: "medium", label: "Medium" };
  return { id: "low", label: "Low" };
}

/** Right-aligned severity score with a proportional micro-bar and accessible text tier. */
export function severityBadge(score: number, maxScore: number) {
  const n = Number(score) || 0;
  const tier = severityTier(n);
  const pct = Math.min(100, Math.max(8, Math.round((100 * n) / Math.max(maxScore, 1))));
  const tip = `Severity ${n.toFixed(1)} (${tier.label}) — % of visitors affected × signal weight. Higher is worse: Low < 2, Medium 2–5, High 5–10, Critical 10+.`;
  return html`<span class="m3-metric strong m3-pain-severity sev-${tier.id}" title=${tip} aria-label=${`Severity ${n.toFixed(1)}, ${tier.label} (higher is worse)`}>
    <strong>${n.toFixed(1)}</strong>
    <span class="m3-sev-bar" aria-hidden="true"><span style=${`width:${pct}%`}></span></span>
    <span class="m3-sev-tier">${tier.label}</span>
  </span>`;
}

const SIGNAL_DESC: Record<string, string> = {
  rage_click: "Repeated clicks on elements that didn't respond as expected",
  dead_click: "Clicks on elements that aren't interactive",
  u_turn: "Returned to the previous page within 10 seconds",
  form_abandon: "Started a form without completing it",
  form_error: "Validation errors interrupted form submissions",
  form_retry: "Started the same form more than once before sending",
  error: "Hit errors on the page",
  zero_results: "Searches that returned no results",
  search_refine: "Reworded a search within a minute",
  search_exit: "Left right after searching",
  filter_struggle: "Browsed filter groups without selecting or repeatedly cleared filters",
  filter_exit: "Used filters and left without opening a result",
  not_found: "Landed on a missing page (404)",
  quick_exit: "Landed on the page and left within 10 seconds",
  task_fail: "Started a task and exited before completing it",
};

/** Extract the scannable target name and optional context from a pain statement so rows inside a
 *  signal card don't repeat the same boilerplate sentence on every item. */
function painTarget(p: Data): { title: string; subtitle: string } {
  const s = String(p.statement || "");
  if (p.signal === "task_fail") {
    const m = s.match(/started “([^”]+)” and exited from “([^”]+)”(?: \((.+)\))?\.?$/);
    if (m) return { title: m[1], subtitle: `Exited at ${m[2]}${m[3] ? ` (${m[3]})` : ""}` };
  }
  if (p.signal === "zero_results" || p.signal === "search_refine" || p.signal === "search_exit") {
    const q = String(p.where || "").replace(/^search:\s*/i, "").trim();
    if (q) return { title: `“${q}”`, subtitle: "Search query" };
  }
  // Standard page-based statement contains `“Page Name” (page type)` or `“Page Name”`.
  const qm = s.match(/“([^”]+)”(?:\s+\((.+)\))?/);
  if (qm) {
    const title = qm[1].trim();
    let sub = "";
    if (qm[2]) {
      // Match balanced parentheses after the closing quote so nested parens like
      // `(campaign landing page (cell therapy))` stay intact without eating trailing prose.
      const after = s.slice((qm.index || 0) + qm[1].length + 2);
      const pm = after.match(/^\s+\(/);
      if (pm) {
        let depth = 0, end = -1;
        for (let i = pm[0].length - 1; i < after.length; i++) {
          if (after[i] === "(") depth++;
          else if (after[i] === ")") { depth--; if (depth === 0) { end = i; break; } }
        }
        if (end > 0) sub = after.slice(pm[0].length, end).trim();
      }
    }
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const redundant = sub && (norm(title) === norm(sub) || norm(title).startsWith(norm(sub) + " "));
    return { title, subtitle: redundant ? "" : sub };
  }
  return { title: s, subtitle: "" };
}

export class UxaPains extends LightView {
  static properties = { ...LightView.properties, filter: { state: true }, why: { state: true } };
  filter = signalFilter;
  /** recordings looked up per pain id: "loading", an answer, or an error */
  why: Record<string, Data> = {};

  private setFilter(f: string) { this.filter = signalFilter = f; }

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

  private impactLine(p: Data, cardOverlayOnly: boolean) {
    const i = p.impact, H = h();
    if (p.overlay_only) {
      return cardOverlayOnly ? nothing : html`<span class="m3-impact none" title="Measured from Mouseflow recordings as a page-level overlay (not linked to GA4 conversions).">Page-level Mouseflow signal</span>`;
    }
    if (!i) return html`<span class="m3-impact none" title="Fewer than ${this.data.k_anonymity} visitors on one side, so the conversions it costs can't be estimated.">Too few visitors to estimate the cost</span>`;
    return i.lost_conversions > 0
      ? html`<span class="m3-impact" title=${`Of the ${H.num(i.exposed)} visitors who were there, ${H.pct(i.rate_with)} of those with this pain reached a key conversion, ${H.pct(i.rate_without)} of those without. An estimate, not proof.`}>
          ≈ ${H.num(i.lost_conversions)} conversion${i.lost_conversions === 1 ? "" : "s"} lost</span>`
      : html`<span class="m3-impact none" title=${`Of the ${H.num(i.exposed)} visitors who were there, ${H.pct(i.rate_with)} of those with this pain reached a key conversion, ${H.pct(i.rate_without)} of those without.`}>No conversion loss seen</span>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), n = d.needs;
    const bySignal: Record<string, Data[]> = {};
    d.pains.forEach((p: Data) => { (bySignal[p.signal] = bySignal[p.signal] || []).push(p); });
    if (this.filter !== "all" && !bySignal[this.filter]) this.filter = "all";
    const trend = Object.fromEntries(d.trends.pains.map((p: Data) => [p.signal + p.where, p]));
    const visible = Object.entries(bySignal).filter(([s]) => this.filter === "all" || s === this.filter);
    const lost = d.pains.reduce((a: number, p: Data) => a + (p.impact?.lost_conversions || 0), 0);
    const maxSev = d.pains.reduce((m: number, p: Data) => Math.max(m, Number(p.severity) || 0), 1);
    const mfLive = !!(d.connectors || []).find((c: Data) => c.id === "mouseflow")?.live?.configured;
    return html`
      ${pageHeader("Pains and needs", `${periodLine(d, false)}. Severity = % of visitors affected × signal weight (higher is worse: Low < 2, Medium 2–5, High 5–10, Critical 10+).${lost ? " Per-pain conversion gaps are shown individually (not summed, since one visitor can hit multiple pains)." : ""}`,
        exportMenu(this, "pains"), filterRow(this, "pains", html`
        ${Object.keys(bySignal).length > 1 ? html`<uxa-select-chip label="Signal" icon="triangle-alert" .value=${this.filter}
          .options=${Object.entries(bySignal).map(([s, rows]) => ({ value: s, label: H.short(rows[0].signal_label), count: rows.length, icon: H.SIGNAL_ICON[s] || "triangle-alert" }))}
          @change=${(e: CustomEvent<string>) => this.setFilter(e.detail)}></uxa-select-chip>` : nothing}`))}
      ${!d.available.click_signals && d.available.unlinked_mouseflow_mode !== "overlay" ? html`<section class="m3-card m3-banner">${icon("info")}<p>Only Google Analytics is connected, so frustration is read from behaviour:
        going straight back, forms started but not sent or started twice, reworded searches, 404 pages and very short visits. Rage clicks, dead clicks and errors need a session analytics tool.</p>
        ${legacy()?.can("admin") ? html`<md-text-button @click=${() => this.go("connectors")}>See connectors</md-text-button>` : nothing}</section>` : nothing}
      ${visible.length ? nothing : html`<p class="m3-supporting">No pains found for this selection.</p>`}
      <div class="m3-grid-2">${visible.map(([sig, rows]) => {
        const allOverlay = rows.every((r) => r.overlay_only);
        const desc = SIGNAL_DESC[sig] || "";
        return html`<section class="m3-card">
          ${cardHead(H.SIGNAL_ICON[sig] || "triangle-alert", H.short(rows[0].signal_label), raw(H.ev(rows[0].claims.signal)))}
          ${desc || allOverlay ? html`<p class="m3-pain-card-desc">${desc}${desc && allOverlay ? " · " : ""}${allOverlay ? "Page-level Mouseflow signal" : ""}</p>` : nothing}
          <ul class="m3-list divided">${rows.map((p: Data) => {
            const tr = trend[p.signal + p.where];
            const open = !!this.why[p.id];
            const { title, subtitle } = painTarget(p);
            const imp = this.impactLine(p, allOverlay);
            return html`<li class="m3-list-item m3-pain-row">
              <div class="m3-list-text">
                <div class="m3-list-headline wrap m3-pain-headline">${title}${subtitle ? html` <span class="m3-pain-sub">${subtitle}</span>` : nothing}</div>
                <div class="m3-list-supporting">${H.num(p.visitors)} visitors (${H.pct(p.share, 1)}) ${tr ? raw(H.delta(tr.change, false, { note: "vs the period before" })) : nothing}</div>
                <div class="m3-pain-meta">
                  <span class="m3-pain-meta-left">${imp}${raw(H.ev(p.claims.cause, { compact: true }))}</span>
                  ${p.path && mfLive ? html`<md-text-button class="m3-why-btn" @click=${() => this.lookWhy(p)} aria-expanded=${open ? "true" : "false"}>
                    <span slot="icon">${icon(open ? "chevron-up" : "play")}</span>${open ? "Hide recordings" : "Why? See recordings"}</md-text-button>` : nothing}
                </div>
                ${this.whyPanel(p)}
              </div>
              ${severityBadge(p.severity, maxSev)}
            </li>`;
          })}</ul></section>`;
      })}</div>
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
