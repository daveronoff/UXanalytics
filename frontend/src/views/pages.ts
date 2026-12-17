// Pages (/pages): every page with its visitors, how often visits start and end there, time on page,
// the share of visitors who struggled on it and the share who reached a goal afterwards. Segment chips
// narrow it to a device, country, site version (/DE-en, /US-en), channel, or first or return visits; the persona chip works as on
// every page. Numbers come from /api/pages and follow the same k-anonymity rule as the rest of the app.
import { html, nothing } from "lit";
import "../components/select-chip";
import "@material/web/button/text-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, filterRow, h, icon, pageHeader, statRow, type Data } from "./ui";
import { getJson, val } from "./settings-ui";

const DIMS: { key: string; label: string; icon: string; name?: (v: string) => string }[] = [
  { key: "device", label: "Device", icon: "monitor-smartphone" },
  { key: "country", label: "Country", icon: "globe" },
  { key: "region", label: "Site version", icon: "map" },
  { key: "channel", label: "Channel", icon: "share-2" },
  { key: "visitor", label: "Visit", icon: "user-check", name: (v) => (v === "new" ? "First visits" : "Return visits") },
];
type Col = { key: string; label: string; fmt: (r: Data) => unknown; num?: boolean };
const LIMIT = 50;
let remembered: Record<string, string> = {};   // the segment survives a change of persona or period

export class UxaPages extends LightView {
  static properties = { ...LightView.properties, pages: { state: true }, segment: { state: true }, sort: { state: true },
    desc: { state: true }, query: { state: true }, all: { state: true }, error: { state: true }, stage: { state: true }, topic: { state: true } };
  /** filters on the rows (not segments): journey stage, "unmapped" for pages without one, and topic */
  stage = "all";
  topic = "all";
  pages: Data = null;
  segment: Record<string, string> = { ...remembered };
  sort = "visitors";
  desc = true;
  query = "";
  all = false;
  error = "";
  private loadedFor = "";

  private key() { return [legacy()?.periodQuery() || "", this.scope, JSON.stringify(this.segment)].join("|"); }

  updated() {
    if (this.data && this.key() !== this.loadedFor) this.load();
  }

  private async load() {
    const k = (this.loadedFor = this.key());
    const qs = new URLSearchParams(legacy()?.periodQuery() || "");
    if (this.scope && this.scope !== "all") qs.set("persona", this.scope);
    Object.entries(this.segment).forEach(([d, v]) => { if (v && v !== "all") qs.set(d, v); });
    try {
      const r = await getJson(`/api/pages?${qs}`);
      if (k === this.loadedFor) { this.pages = r; this.error = ""; }
    } catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  private setSegment(d: string, v: string) {
    const s = { ...this.segment, [d]: v };
    if (v === "all") delete s[d];
    this.segment = remembered = s;
    this.all = false;
  }

  private sortBy(k: string) {
    if (this.sort === k) this.desc = !this.desc;
    else { this.sort = k; this.desc = k !== "path"; }
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), P = this.pages;
    const hasClickOverlay = (P?.pages || []).some((r: Data) => r.click_friction_rate != null);
    const cols: Col[] = [
      { key: "visitors", label: "Visitors", num: true, fmt: (r) => H.num(r.visitors) },
      { key: "entries", label: "Entries", num: true, fmt: (r) => H.num(r.entries) },
      { key: "exit_rate", label: "Exit rate", num: true, fmt: (r) => (r.exit_rate == null ? "–" : H.pct(r.exit_rate)) },
      { key: "seconds", label: "Time on page", num: true, fmt: (r) => (r.seconds == null ? "–" : r.seconds >= 90 ? `${Math.round(r.seconds / 60)} min` : `${r.seconds} s`) },
      { key: "struggle_rate", label: "Struggled", num: true, fmt: (r) => H.pct(r.struggle_rate) },
      ...(hasClickOverlay ? [{ key: "click_friction_rate", label: "Click friction", num: true, fmt: (r: Data) => (r.click_friction_rate == null ? "–" : H.pct(r.click_friction_rate)) }] : []),
      { key: "converted_rate", label: "Reached a goal", num: true, fmt: (r) => H.pct(r.converted_rate) },
    ];
    const q = this.query.trim().toLowerCase();
    const all: Data[] = P?.pages || [];
    const stageOf = (r: Data) => r.stage || "unmapped";
    const rows: Data[] = all.filter((r: Data) => (this.stage === "all" || stageOf(r) === this.stage) && (this.topic === "all" || r.topic === this.topic)
      && (!q || r.path.toLowerCase().includes(q) || (r.name || "").toLowerCase().includes(q) || (r.topic || "").toLowerCase().includes(q)));
    const tally = (key: (r: Data) => string | null) => { const m = new Map<string, number>(); all.forEach((r) => { const v = key(r); if (v) m.set(v, (m.get(v) || 0) + 1); }); return m; };
    const stages = tally(stageOf), topics = tally((r) => r.topic);
    const canMap = !!legacy()?.can("editor");
    const dir = this.desc ? -1 : 1;
    rows.sort((a, b) => {
      const x = a[this.sort], y = b[this.sort];
      if (x == null) return 1;
      if (y == null) return -1;
      return (typeof x === "string" ? x.localeCompare(y) : x - y) * dir;
    });
    const shown = this.all ? rows : rows.slice(0, LIMIT);
    const opts = P?.options || {};
    const chips = DIMS.map((dm) => (opts[dm.key] || []).length > 1 || this.segment[dm.key] ? html`<uxa-select-chip label=${dm.label} icon=${dm.icon}
        .value=${this.segment[dm.key] || "all"}
        .options=${(opts[dm.key] || []).map((o: Data) => ({ value: o.value, label: dm.name ? dm.name(o.value) : dm.key === "channel" ? H.cap(o.value.replace(/_/g, " ")) : dm.key === "device" ? H.cap(o.value) : o.value, count: o.visitors }))}
        @change=${(e: CustomEvent<string>) => this.setSegment(dm.key, e.detail)}></uxa-select-chip>` : nothing);
    const rowChips = html`${stages.size > 1 || this.stage !== "all" ? html`<uxa-select-chip label="Stage" icon="route" .value=${this.stage}
        .options=${[...stages].sort((a, b) => b[1] - a[1]).map(([v, n]) => ({ value: v, label: v === "unmapped" ? "Unmapped" : H.cap(v), count: n }))}
        @change=${(e: CustomEvent<string>) => { this.stage = e.detail; this.all = false; }}></uxa-select-chip>` : nothing}
      ${topics.size > 1 || this.topic !== "all" ? html`<uxa-select-chip label="Topic" icon="tag" .value=${this.topic}
        .options=${[...topics].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v, n]) => ({ value: v, label: H.cap(v), count: n }))}
        @change=${(e: CustomEvent<string>) => { this.topic = e.detail; this.all = false; }}></uxa-select-chip>` : nothing}`;
    const seg = Object.entries(this.segment).map(([k, v]) => { const dm = DIMS.find((x) => x.key === k); return dm?.name ? dm.name(v) : v; }).join(", ");
    return html`
      ${pageHeader("Pages", `${d.period.label}${seg ? `, ${seg}` : ""}. How each page does: who arrives, how long they stay, whether they struggle and whether they reach a goal afterwards.`,
        undefined, filterRow(this, "pages", html`${chips}${rowChips}`))}
      ${this.error ? html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
        <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>` : nothing}
      ${!P ? html`<p class="m3-supporting">Loading…</p>` : html`
      ${statRow([
        { icon: "users", label: "Visitors", value: P.visitors == null ? "–" : H.num(P.visitors) },
        { icon: "repeat", label: "Visits", value: P.visits == null ? "–" : H.num(P.visits) },
        { icon: "web", label: "Pages with enough visitors", value: H.num(P.total_pages) },
      ])}
      <section class="m3-card">${cardHead("web", "All pages", html`<label class="m3-field bare m3-page-search"><span class="sr-only">Find a page</span>
          <input type="search" placeholder="Find a page or topic" .value=${this.query} @input=${(e: Event) => { this.query = val(e); }}></label>`)}
        ${P.visitors == null ? html`<p class="m3-supporting">Fewer than ${P.k_anonymity} visitors match this segment, so nothing is shown. Choose a wider segment.</p>`
          : rows.length ? html`<div class="m3-table-wrap"><table class="m3-table m3-pages-table">
            <thead><tr><th scope="col" aria-sort=${this.sortState("path")}>${this.head("path", "Page")}</th>${cols.map((c) => html`<th scope="col" class="num" aria-sort=${this.sortState(c.key)}>${this.head(c.key, c.label)}</th>`)}</tr></thead>
            <tbody>${shown.map((r: Data) => html`<tr>
              <th scope="row"><span class="m3-page-name">${r.name || r.path}</span><span class="m3-hint m3-page-path">${r.path}</span>${r.topic || r.stage ? html`<span class="m3-hint">${[r.topic ? H.cap(r.topic) : "", r.stage ? `${H.cap(r.stage)} stage` : ""].filter(Boolean).join(", ")}</span>` : nothing}${this.badges(r, canMap)}</th>
              ${cols.map((c) => html`<td class="num">${c.fmt(r)}${c.key === "struggle_rate" && r.top_signal_label ? html`<span class="m3-hint">${r.top_signal_label}</span>` : c.key === "click_friction_rate" && r.click_signal_label ? html`<span class="m3-hint">${r.click_signal_label}</span>` : nothing}</td>`)}
            </tr>`)}</tbody></table></div>
            ${rows.length > LIMIT ? html`<md-text-button @click=${() => { this.all = !this.all; }}><span slot="icon">${icon(this.all ? "chevron-up" : "chevron-down")}</span>
              ${this.all ? "Show fewer" : `Show all ${rows.length}`}</md-text-button>` : nothing}`
          : html`<p class="m3-supporting">No page matches “${this.query}”.</p>`}
        <p class="m3-note">Struggled: visitors with a frustration signal on the page (the most common one is named).${hasClickOverlay ? " Click friction: measured on Mouseflow recordings of that page (unlinked overlay; GA4 visitor counts and conversion rates stay untouched)." : ""} Reached a goal: visitors who reached a goal later in the same visit.
          Time on page is the median until the next page. Pages with fewer than ${P.k_anonymity} visitors are left out.</p>
      </section>`}`;
  }

  /** where a page matters: a goal page, the start, a step or the success page of a task, or unmapped (editors can map it) */
  private badges(r: Data, canMap: boolean) {
    const roleWord: Record<string, string> = { start: "Starts", step: "Step in", success: "Completes" };
    const tasks = (r.tasks as Data[]) || [];
    if (!r.goal && !tasks.length && r.stage) return nothing;
    return html`<span class="m3-page-badges">
      ${r.goal ? html`<span class="m3-page-badge" data-tip="Reaching this page counts as converting">${icon("flag", "sm")}Goal: ${r.goal}</span>` : nothing}
      ${tasks.slice(0, 2).map((t) => html`<a class="m3-page-badge" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${icon("list-checks", "sm")}${roleWord[t.role] || "Part of"} ${t.label}</a>`)}
      ${tasks.length > 2 ? html`<span class="m3-page-badge" data-tip=${tasks.slice(2).map((t) => t.label).join(", ")}>+${tasks.length - 2} more tasks</span>` : nothing}
      ${r.stage ? nothing : html`<span class="m3-page-badge warn">${icon("file-x", "sm")}No stage</span>${canMap
        ? html`<md-text-button class="m3-mf" @click=${() => { sessionStorage.setItem("uxa:map-path", r.path); this.go("page-mapping", "all"); }}
            aria-label=${`Map ${r.name || r.path} to a stage`}>Map</md-text-button>` : nothing}`}</span>`;
  }

  private sortState(k: string) { return this.sort === k ? (this.desc ? "descending" : "ascending") : "none"; }

  private head(k: string, label: string) {
    const on = this.sort === k;
    return html`<button class="m3-sort ${on ? "on" : ""}" @click=${() => this.sortBy(k)} aria-label=${`Sort by ${label.toLowerCase()}`}>
      ${label}${on ? icon(this.desc ? "arrow-drop-down" : "arrow-drop-up", "sm") : nothing}</button>`;
  }
}
customElements.define("uxa-pages", UxaPages);
