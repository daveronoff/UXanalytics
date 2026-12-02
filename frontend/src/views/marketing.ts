// Marketing (/marketing): which channels, campaigns, landing pages and referring sites bring which people,
// and whether those visits reach a goal. Every number is for the chosen period and persona. Below the
// tables, the campaigns and releases logged in the app: they are marked on the trend charts and tested
// against changes in the pains. Editors and admins can log, change and remove them.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/iconbutton/icon-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, statRow, type Data } from "./ui";
import { failed, getJson, val } from "./settings-ui";

const KIND_LABEL: Record<string, string> = { campaign: "Campaign", release: "Release", other: "Other", season: "Season" };
const LIMIT = 10;

interface LoggedEvent { id?: string; label: string; kind: string; start: string; end?: string | null; editable?: boolean }

export class UxaMarketing extends LightView {
  static properties = { ...LightView.properties, events: { state: true }, draft: { state: true }, more: { state: true }, saving: { state: true } };
  events: LoggedEvent[] | null = null;
  draft: LoggedEvent | null = null;
  more: Record<string, boolean> = {};
  saving = false;

  connectedCallback() { super.connectedCallback(); this.loadEvents(); }
  private async loadEvents() {
    try { this.events = (await getJson("/api/events")).events; } catch { this.events = []; }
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
      <span class="m3-metric m3-share" data-label="Converted">
        <span class="m3-mini-bar"><span style="width:${Math.min(100, (100 * r.conversion_rate) / Math.max(0.0001, maxConv))}%"></span></span>${H.pct(r.conversion_rate, 1)}</span>
      <span class="m3-metric" data-label="Single page">${H.pct(r.single_page_rate)}</span>
      <span class="m3-metric" data-label="Pages per visit">${r.pages_per_visit}</span>
    </li>`;
  }

  private table(key: string, title: string, iconName: string, rows: Data[], name: (r: Data) => unknown, sub: (r: Data) => unknown,
                lead: (r: Data) => string, empty: string, note?: unknown) {
    const show = this.more[key] ? rows : rows.slice(0, LIMIT);
    const maxConv = Math.max(0, ...rows.map((r) => r.conversion_rate));
    return html`<section class="m3-card">${cardHead(iconName, title)}
      ${rows.length ? html`<div class="m3-cols-head m3-mkt-head" aria-hidden="true"><span>${title}</span><span>Visitors</span><span>Converted</span><span>Single page</span><span>Pages/visit</span></div>
        <ul class="m3-list divided">${show.map((r) => this.row(r, lead(r), name(r), sub(r), maxConv))}</ul>
        ${rows.length > LIMIT ? html`<md-text-button @click=${() => { this.more = { ...this.more, [key]: !this.more[key] }; }}>
          <span slot="icon">${icon(this.more[key] ? "chevron-up" : "chevron-down")}</span>${this.more[key] ? "Show less" : `Show all ${rows.length}`}</md-text-button>` : nothing}`
        : html`<p class="m3-supporting">${empty}</p>`}
      ${note ? html`<p class="m3-note">${note}</p>` : nothing}
    </section>`;
  }

  private eventsCard() {
    const H = h(), can = legacy()?.can("editor");
    const evs = this.events;
    const d = this.draft;
    const set = (patch: Partial<LoggedEvent>) => { this.draft = { ...this.draft!, ...patch }; };
    return html`<section class="m3-card" id="events">${cardHead("event-note", "Campaigns and releases",
        can && !d ? html`<md-filled-tonal-button class="m3-head-action" @click=${() => { this.draft = { label: "", kind: "campaign", start: this.data.period.from, end: null }; }}>
          <span slot="icon">${icon("add")}</span>Log an event</md-filled-tonal-button>` : nothing)}
      <p class="m3-supporting">Logged events are marked on every trend chart. When a pain changes clearly around one, the app links the two.</p>
      ${d ? html`<form class="m3-event-form" @submit=${(e: Event) => { e.preventDefault(); this.saveDraft(); }}>
          <label class="m3-field grow"><span>Name</span><input required .value=${d.label} placeholder="Spring promotion for cell separation" @input=${(e: Event) => set({ label: val(e) })}></label>
          <label class="m3-field"><span>Kind</span><select .value=${d.kind} @change=${(e: Event) => set({ kind: val(e) })}>
            ${["campaign", "release", "other"].map((k) => html`<option value=${k} ?selected=${d.kind === k}>${KIND_LABEL[k]}</option>`)}</select></label>
          <label class="m3-field"><span>Start</span><input type="date" required .value=${d.start} @input=${(e: Event) => set({ start: val(e) })}></label>
          <label class="m3-field"><span>End (optional)</span><input type="date" .value=${d.end || ""} @input=${(e: Event) => set({ end: val(e) || null })}></label>
          <div class="m3-actions"><md-text-button type="button" @click=${() => { this.draft = null; }}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
        </form>` : nothing}
      ${evs === null ? html`<p class="m3-supporting">Loading…</p>` : evs.length ? html`<ul class="m3-list divided">${evs.map((a) => html`<li class="m3-list-item">
          <span class="m3-lead">${icon(H.KIND_ICON[a.kind] || "flag")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${a.label}</div>
            <div class="m3-list-supporting">${KIND_LABEL[a.kind] || a.kind}, ${H.fmtDate(a.start)}${a.end ? ` to ${H.fmtDate(a.end)}` : " onward"}${a.editable ? "" : ", from the data source"}</div></div>
          ${can && a.editable ? html`<span class="m3-row-actions">
            <md-icon-button aria-label=${`Change ${a.label}`} @click=${() => { this.draft = { ...a }; }}>${icon("pencil")}</md-icon-button>
            <md-icon-button aria-label=${`Remove ${a.label}`} @click=${() => this.removeEvent(a)}>${icon("delete")}</md-icon-button></span>` : nothing}
        </li>`)}</ul>` : html`<p class="m3-supporting">No events logged yet.</p>`}
      ${can ? nothing : html`<p class="m3-note">Editors and admins can log campaigns and releases.</p>`}
    </section>`;
  }

  private async put(list: LoggedEvent[], done: string) {
    this.saving = true;
    try {
      const r = await fetch("/api/events", { method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events: list.filter((x) => x.editable !== false).map(({ editable: _e, ...x }) => x) }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.detail || `The server answered ${r.status}`);
      this.events = body.events;
      this.draft = null;
      await legacy()?.refresh("Updating the trends with the logged events…");
      window.uxaUI?.snackbar(done);
    } catch (e) { failed("Could not save the event", e); } finally { this.saving = false; }
  }

  private saveDraft() {
    const d = this.draft!;
    const mine = (this.events || []).filter((x) => x.editable);
    const list = d.id ? mine.map((x) => (x.id === d.id ? { ...d, editable: true } : x)) : [...mine, { ...d, editable: true }];
    this.put(list, d.id ? "Event changed" : "Event logged");
  }

  private async removeEvent(a: LoggedEvent) {
    if (!(await window.uxaUI?.confirm({ icon: "delete", title: `Remove “${a.label}”?`, text: "It disappears from the charts. Its data stays.", confirm: "Remove" }))) return;
    this.put((this.events || []).filter((x) => x.editable && x.id !== a.id), "Event removed");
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
      <section class="m3-card m3-banner">${icon("info")}<p><strong>How it's counted.</strong> A visit counts for the channel, referring site, campaign and
        landing page it arrived with. <strong>Converted</strong> is the share of those visitors who reached a goal in that same visit.
        <strong>Single page</strong> is the share of visits that saw one page only. Personas show who makes up at least ${d.k_anonymity} of the visitors.</p></section>
      ${this.table("channels", "Channels", "share-2", m.channels, (r) => ch(r.key), (r) => r.top_goal ? `Most reached goal: ${r.top_goal}` : "",
        (r) => H.CHANNEL_ICON[r.key] || "link", "No channel reaches enough visitors in this period.")}
      ${this.table("campaigns", "Campaigns", "megaphone", m.campaigns, (r) => r.key,
        (r) => html`${H.fmtDate(r.first_day)} to ${H.fmtDate(r.last_day)}, mostly ${ch(r.channel)}${r.landing_page ? html`, lands on <code>${r.landing_page}</code>` : nothing}`,
        () => "megaphone", "No visits with a campaign tag (utm_campaign) reach enough visitors in this period.",
        "From the utm_campaign tag of the link people arrived with. Tag every campaign link so it shows here.")}
      ${this.table("landing", "Landing pages", "web", m.landing_pages, (r) => html`<code>${r.key}</code>`,
        (r) => [r.topic ? H.cap(r.topic) : "", r.stage ? `${H.cap(r.stage)} stage` : "", `mostly ${ch(r.channel)}`].filter(Boolean).join(", "),
        () => "web", "No landing page reaches enough visitors in this period.", "The first page of each visit.")}
      ${this.table("sources", "Referring sites", "link", m.sources, (r) => r.key, (r) => r.top_goal ? `Most reached goal: ${r.top_goal}` : "",
        () => "link", "No referring site reaches enough visitors in this period.")}
      ${this.eventsCard()}`;
  }
}
customElements.define("uxa-marketing", UxaMarketing);
