// Marketing (/marketing): which channels, campaigns, landing pages and referring sites bring which people,
// and whether those visits reach a goal. Every number is for the chosen period and persona. Below the
// tables, the campaigns and releases logged in the app: they are marked on the trend charts and tested
// against changes in the pains; they are logged and judged on Releases and campaigns.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { legacy } from "../state";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, statRow, type Data } from "./ui";
import { getJson } from "./settings-ui";

const KIND_LABEL: Record<string, string> = { campaign: "Campaign", release: "Release", other: "Other", season: "Season" };
const LIMIT = 10;

interface LoggedEvent { id?: string; label: string; kind: string; start: string; end?: string | null; editable?: boolean }

export class UxaMarketing extends LightView {
  static properties = { ...LightView.properties, events: { state: true }, more: { state: true } };
  events: LoggedEvent[] | null = null;
  /** set when the event list could not be loaded, so an outage never reads as "no events logged" */
  eventsError = "";
  more: Record<string, boolean> = {};

  connectedCallback() { super.connectedCallback(); this.loadEvents(); }
  private async loadEvents() {
    this.eventsError = "";
    try { this.events = (await getJson("/api/events")).events; }
    catch (e) { this.events = []; this.eventsError = e instanceof Error ? e.message : "The events could not be loaded."; this.requestUpdate(); }
  }

  /** one row of a table: name and context on the left, then visitors, conversion, single-page visits, pages per visit */
  private row(r: Data, lead: string, title: unknown, supporting: unknown, maxConv: number) {
    const H = h();
    return html`<li class="m3-list-item m3-mkt-row">
      <span class="m3-lead">${icon(lead)}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${title}</div>
        ${supporting ? html`<div class="m3-list-supporting">${supporting}</div>` : nothing}
        ${r.personas.length ? html`<div class="m3-chips-inline">${r.personas.map((p: Data) => {
          const pp = this.data.personas.find((x: Data) => x.id === p.id);
          return html`<button class="m3-assist m3-link interactive" data-scope=${p.id} style=${pp ? `--gc:${H.gc(pp.group)}` : ""}
            aria-label=${`${p.alias}: ${H.pct(p.share)} of these visitors. Focus on ${p.alias}`}>${icon("user", "sm")}${p.alias} ${H.pct(p.share)}</button>`;
        })}</div>` : nothing}
      </div>
      <span class="m3-metric" data-label="Visitors"><strong>${H.num(r.visitors)}</strong><span class="m3-hint">${H.pct(r.share)}</span></span>
      <span class="m3-metric m3-share" data-label="Key conversion rate">
        <span class="m3-mini-bar"><span style="width:${Math.min(100, (100 * r.conversion_rate) / Math.max(0.0001, maxConv))}%"></span></span>${H.pct(r.conversion_rate, 1)}
        ${r.conversion_rate_in_visit != null ? html`<span class="m3-hint">${H.pct(r.conversion_rate_in_visit, 1)} in that visit</span>` : nothing}</span>
      <span class="m3-metric" data-label="Single page">${H.pct(r.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${r.pages_per_visit}</span>
    </li>`;
  }

  private table(key: string, title: string, iconName: string, rows: Data[], name: (r: Data) => unknown, sub: (r: Data) => unknown,
                lead: (r: Data) => string, empty: string, note?: unknown) {
    const show = this.more[key] ? rows : rows.slice(0, LIMIT);
    const maxConv = Math.max(0, ...rows.map((r) => r.conversion_rate));
    return html`<section class="m3-card">${cardHead(iconName, title)}
      ${rows.length ? html`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${title}</span><span>Visitors</span><span>Key conversion rate</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${show.map((r) => this.row(r, lead(r), name(r), sub(r), maxConv))}</ul>
        ${rows.length > LIMIT ? html`<md-text-button @click=${() => { this.more = { ...this.more, [key]: !this.more[key] }; }}>
          <span slot="icon">${icon(this.more[key] ? "chevron-up" : "chevron-down")}</span>${this.more[key] ? "Show less" : `Show all ${rows.length}`}</md-text-button>` : nothing}`
        : html`<p class="m3-supporting">${empty}</p>`}
      ${note ? html`<p class="m3-note">${note}</p>` : nothing}
    </section>`;
  }

  /** the logged campaigns and releases, short; logging them and judging their effect is on Releases and campaigns */
  private eventsCard() {
    const H = h(), evs = this.events, can = legacy()?.can("editor");
    return html`<section class="m3-card" id="events">${cardHead("event-note", "Campaigns and releases",
        html`<md-text-button class="m3-head-action" @click=${() => this.go("releases")}>${can ? "Log one or see its effect" : "See their effect"}</md-text-button>`)}
      <p class="m3-supporting">Logged events are marked on every trend chart. Releases and campaigns compares the days before and after each one.</p>
      ${evs === null ? html`<p class="m3-supporting">Loading…</p>` : evs.length ? html`<ul class="m3-list divided">${evs.map((a) => html`<li class="m3-list-item">
          <span class="m3-lead">${icon(H.KIND_ICON[a.kind] || "flag")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${a.label}</div>
            <div class="m3-list-supporting">${KIND_LABEL[a.kind] || a.kind}, ${H.fmtDate(a.start)}${a.end ? ` to ${H.fmtDate(a.end)}` : " onward"}${a.editable ? "" : ", from the data source"}</div></div>
        </li>`)}</ul>` : this.eventsError
        ? html`<p class="m3-banner error" role="alert">${icon("circle-alert")} Could not load the logged events. ${this.eventsError}
            <md-text-button @click=${() => this.loadEvents()}>Try again</md-text-button></p>`
        : html`<p class="m3-supporting">No events logged yet.</p>`}
    </section>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), m = d.marketing || { channels: [], campaigns: [], landing_pages: [], sources: [] };
    const ch = (c: string) => H.cap(String(c).replace(/_/g, " ")).replace(/^Ai /, "AI ");
    return html`
      ${pageHeader("Marketing", `${periodLine(d, false)}. Which channels, campaigns and landing pages bring which people, and whether those visits reach a goal.`,
        exportMenu(this, "marketing"), filterRow(this, "marketing"))}
      ${statRow([
        { icon: "users", label: "Visitors", value: H.num(m.visitors) },
        { icon: "repeat", label: "Visits", value: H.num(m.visits) },
        { icon: "target", label: "Key conversion rate", value: H.pct(m.conversion_rate, 1), open: () => this.go("conversions"), hint: "See which goals it counts" },
        { icon: "megaphone", label: "Visits with a campaign tag", value: H.pct(m.campaign_coverage) },
      ])}
      <section class="m3-card m3-banner">${icon("info")}<p><strong>How it's counted.</strong> A visitor counts for every channel, referring site, campaign and
        landing page one of their visits arrived with, so the visitor shares add up to more than 100%.
        <strong>Key conversion rate</strong> means the same as above: the share of these visitors who reached a key conversion in this period, in any visit.
        Below it, the share who converted in a visit that arrived this way. <strong>Single page</strong> is the share of visits that saw one page only.
        Personas show who makes up at least ${d.k_anonymity} of the visitors.</p></section>
      ${this.table("channels", "Channels", "share-2", m.channels, (r) => ch(r.key), (r) => r.top_goal ? `Most reached goal: ${r.top_goal}` : "",
        (r) => H.CHANNEL_ICON[r.key] || "link", "No channel reaches enough visitors in this period.")}
      ${this.table("campaigns", "Campaigns", "megaphone", m.campaigns, (r) => html`<span title=${`utm_campaign=${r.key}`}>${r.name || r.key}</span>`,
        (r) => html`${H.fmtDate(r.first_day)} to ${H.fmtDate(r.last_day)}, mostly ${ch(r.channel)}${r.landing_page ? html`, lands on “${r.landing_name || r.landing_page}”` : nothing}`,
        () => "megaphone", "No visits with a campaign tag (utm_campaign) reach enough visitors in this period.",
        "From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.")}
      ${this.table("landing", "Landing pages", "web", m.landing_pages, (r) => html`<span title=${r.key}>${r.name || r.key}</span>`,
        (r) => [r.key, r.topic ? H.cap(r.topic) : "", r.stage ? `${H.cap(r.stage)} stage` : "", `mostly ${ch(r.channel)}`].filter(Boolean).join(", "),
        () => "web", "No landing page reaches enough visitors in this period.", "The first page of each visit.")}
      ${this.table("sources", "Referring sites", "link", m.sources, (r) => r.key, (r) => r.top_goal ? `Most reached goal: ${r.top_goal}` : "",
        () => "link", "No referring site reaches enough visitors in this period.")}
      ${this.eventsCard()}`;
  }
}
customElements.define("uxa-marketing", UxaMarketing);
