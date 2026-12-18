// Releases and campaigns (/releases): did a release or campaign change what it was meant to change?
// Every logged event gets a before/after card: the same number of days before and after its start
// (up to 28), for the site's key conversion rate and for the tasks and pages it targets. Editors log
// events in Studio › Releases & campaigns (/admin/releases); this page only reads the result.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { legacy } from "../state";
import { LightView, cardHead, exportMenu, h, icon, pageHeader, siteWideRow, statRow, type Data } from "./ui";
import { getJson } from "./settings-ui";

const KIND_LABEL: Record<string, string> = { campaign: "Campaign", release: "Release", other: "Other", season: "Season", event: "Event" };
export const VERDICT: Record<string, { label: string; icon: string; tone: string }> = {
  better: { label: "Better", icon: "trending-up", tone: "positive" },
  worse: { label: "Worse", icon: "trending-down", tone: "negative" },
  mixed: { label: "Mixed", icon: "activity", tone: "neutral" },
  no_clear_change: { label: "No clear change", icon: "minus", tone: "neutral" },
  too_few: { label: "Too few visitors", icon: "users", tone: "neutral" },
  too_early: { label: "Too early to judge", icon: "clock", tone: "neutral" },
  no_history: { label: "No data before it", icon: "clock", tone: "neutral" },
};

interface LoggedEvent { id?: string; label: string; kind: string; start: string; end?: string | null; editable?: boolean }

export class UxaReleases extends LightView {
  static properties = { ...LightView.properties, view: { state: true }, events: { state: true }, error: { state: true } };
  view: Data = null;
  events: LoggedEvent[] = [];
  error = "";

  connectedCallback() {
    super.connectedCallback();
    this.load();
  }

  private async load() {
    try {
      const [v, e] = await Promise.all([getJson("/api/releases"), getJson("/api/events")]);
      this.view = v; this.events = e.events; this.error = "";
    } catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  // ------------------------------------------------------------------ one event
  private verdictChip(v: string) {
    const x = VERDICT[v] || VERDICT.no_clear_change;
    return html`<span class="m3-verdict tone-${x.tone}">${icon(x.icon, "sm")}${x.label}</span>`;
  }

  private metricRow(m: Data) {
    const H = h(), fmt = (side: Data) => (side.rate == null ? `fewer than ${this.view.k_anonymity}` : H.pct(side.rate, 1));
    const pts = m.change_points == null ? "–" : `${m.change_points > 0 ? "+" : m.change_points < 0 ? "−" : "±"}${Math.abs(m.change_points * 100).toFixed(1)} pts`;
    return html`<tr>
      <th scope="row">${m.label}<span class="m3-hint">${H.num(m.before.n)} → ${H.num(m.after.n)} ${m.unit}</span></th>
      <td class="num" data-label="Before">${fmt(m.before)}</td><td class="num" data-label="After">${fmt(m.after)}</td><td class="num" data-label="Change">${pts}</td>
      <td data-label="Verdict">${this.verdictChip(m.verdict)}</td></tr>`;
  }

  private card(r: Data) {
    const H = h(), ev = this.events.find((x) => x.id === r.id);
    const taskName = (id: string) => this.view.tasks.find((t: Data) => t.id === id)?.label || id;
    const targets = [...r.targets.tasks.map((t: string) => html`<span class="m3-assist plain">${icon("circle-check", "sm")}${taskName(t)}</span>`),
      ...r.targets.pages.map((p: string) => html`<span class="m3-assist plain">${icon("web", "sm")}${p}</span>`)];
    return html`<section class="m3-card m3-release" id=${`release-${r.id}`}>
      ${cardHead(H.KIND_ICON[r.kind] || "flag", r.label, r.status === "ok" ? this.verdictChip(r.overall) : this.verdictChip(r.status))}
      <p class="m3-supporting">${KIND_LABEL[r.kind] || r.kind}, ${H.fmtDate(r.start)}${r.end ? ` to ${H.fmtDate(r.end)}` : " onward"}${ev && !ev.editable ? ", from the data source" : ""}.
        ${r.status === "ok" ? html`Compares ${H.fmtDate(r.windows.before[0])} to ${H.fmtDate(r.windows.before[1])} with ${H.fmtDate(r.windows.after[0])} to ${H.fmtDate(r.windows.after[1])} (${r.days} days each).`
          : r.status === "too_early" ? html`It needs at least 7 days of data after its start; ${r.days > 0 ? `there are ${r.days} so far` : "there are none yet"}.`
          : html`There isn't a week of data before it to compare with.`}</p>
      <div class="m3-targets">
        <span class="m3-targets-label">Meant to change</span>
        ${targets.length ? html`<div class="m3-chips-inline">${targets}</div>` : html`<span class="m3-supporting">Nothing chosen yet, so only the site-wide numbers are compared.</span>`}
      </div>
      ${r.status === "ok" ? html`<div class="m3-table-wrap" tabindex="0" role="region" aria-label=${`Before and after: ${r.label}`}><table class="m3-table m3-impact-table m3-card-table">
        <thead><tr><th scope="col">Measure</th><th scope="col" class="num">Before</th><th scope="col" class="num">After</th><th scope="col" class="num">Change</th><th scope="col">Verdict</th></tr></thead>
        <tbody>${r.metrics.map((m: Data) => this.metricRow(m))}</tbody></table></div>` : nothing}
    </section>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const can = legacy()?.can("editor"), V = this.view;
    const rel: Data[] = V?.releases || [];
    const judged = rel.filter((r) => r.status === "ok");
    const count = (v: string) => judged.filter((r) => r.overall === v).length;
    return html`
      ${pageHeader("Releases and campaigns", "Did it change what it was meant to change? Each release and campaign compares the same number of days before and after its start.",
        exportMenu(this, "releases"),
        siteWideRow(this, "releases", undefined, false))}
      ${this.error ? html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
        <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>` : nothing}
      ${!V ? html`<p class="m3-supporting">Comparing before and after…</p>` : html`
        ${statRow([
          { icon: "rocket", label: "Logged", value: rel.length },
          { icon: "trending-up", label: "Better", value: count("better") },
          { icon: "trending-down", label: "Worse", value: count("worse") },
          { icon: "minus", label: "No clear change", value: count("no_clear_change") + count("mixed") + count("too_few") },
        ])}
        <section class="m3-card m3-banner">${icon("info")}<p><strong>How to read it.</strong> “Better” or “Worse” means the difference is
          unlikely to be chance (a two-proportion test, |z| ≥ 2, at least 30 visitors on each side). It happened at the same time as the event;
          other things may have changed too, so check the pages and recordings before calling it the cause.</p></section>
        ${rel.length ? rel.map((r) => this.card(r)) : html`<section class="m3-card"><p class="m3-supporting">No release or campaign logged yet.
          ${can ? html`Log one in <a class="m3-link" href="/admin/releases" data-tab-link="releases-setup">Studio › Releases &amp; campaigns</a> to see what it changed.` : "Editors and admins can log them."}</p></section>`}`}`;
  }
}
customElements.define("uxa-releases", UxaReleases);
