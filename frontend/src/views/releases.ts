// Releases and campaigns (/releases): did a release or campaign change what it was meant to change?
// Every logged event gets a before/after card: the same number of days before and after its start
// (up to 28), for the site's key conversion rate and for the tasks and pages it targets. Editors log
// events here and say what each one targets; events from a data source can get targets too.
import { html, nothing } from "lit";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import "@material/web/iconbutton/icon-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, h, icon, pageHeader, statRow, type Data } from "./ui";
import { failed, getJson, val } from "./settings-ui";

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

async function send(method: string, url: string, body: Data): Promise<Data> {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.detail || `Something went wrong on the server (${r.status}). Try again`);
  return d;
}

export class UxaReleases extends LightView {
  static properties = { ...LightView.properties, view: { state: true }, events: { state: true }, draft: { state: true },
    targeting: { state: true }, saving: { state: true }, error: { state: true } };
  view: Data = null;
  events: LoggedEvent[] = [];
  draft: LoggedEvent | null = null;
  /** the event whose targets are being edited, with the draft targets */
  targeting: { id: string; tasks: string[]; pages: string } | null = null;
  saving = false;
  error = "";

  connectedCallback() {
    super.connectedCallback();
    this.load();
    if (location.hash === "#new" && legacy()?.can("editor")) this.newDraft();
  }

  private async load() {
    try {
      const [v, e] = await Promise.all([getJson("/api/releases"), getJson("/api/events")]);
      this.view = v; this.events = e.events; this.error = "";
    } catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  private newDraft() {
    const today = new Date().toISOString().slice(0, 10);
    this.draft = { label: "", kind: "release", start: today, end: null };
  }

  // ------------------------------------------------------------------ logging events
  private async put(list: LoggedEvent[], done: string) {
    this.saving = true;
    try {
      const body = await send("PUT", "/api/events", { events: list.filter((x) => x.editable !== false).map(({ editable: _e, ...x }) => x) });
      this.events = body.events;
      this.draft = null;
      await legacy()?.refresh("Updating the trends with the logged events…");
      await this.load();
      window.uxaUI?.snackbar(done);
    } catch (e) { failed("Could not save the event", e); } finally { this.saving = false; }
  }

  private saveDraft() {
    const d = this.draft!;
    const mine = this.events.filter((x) => x.editable);
    const list = d.id ? mine.map((x) => (x.id === d.id ? { ...d, editable: true } : x)) : [...mine, { ...d, editable: true }];
    this.put(list, d.id ? "Event changed" : "Event logged. Now say what it is meant to change.");
  }

  private async removeEvent(a: LoggedEvent) {
    if (!(await window.uxaUI?.confirm({ icon: "delete", title: `Remove “${a.label}”?`, text: "It disappears from the charts. Its data stays.", confirm: "Remove" }))) return;
    this.put(this.events.filter((x) => x.editable && x.id !== a.id), "Event removed");
  }

  private draftForm() {
    const d = this.draft;
    if (!d) return nothing;
    const set = (patch: Partial<LoggedEvent>) => { this.draft = { ...this.draft!, ...patch }; };
    return html`<section class="m3-card">${cardHead("event-note", d.id ? "Change the event" : "Log a release or campaign")}
      <form class="m3-event-form" @submit=${(e: Event) => { e.preventDefault(); this.saveDraft(); }}>
        <label class="m3-field grow"><span>Name</span><input required .value=${d.label} placeholder="Checkout with saved addresses" @input=${(e: Event) => set({ label: val(e) })}></label>
        <label class="m3-field"><span>Kind</span><select .value=${d.kind} @change=${(e: Event) => set({ kind: val(e) })}>
          ${["release", "campaign", "other"].map((k) => html`<option value=${k} ?selected=${d.kind === k}>${KIND_LABEL[k]}</option>`)}</select></label>
        <label class="m3-field"><span>Start</span><input type="date" required .value=${d.start} @input=${(e: Event) => set({ start: val(e) })}></label>
        <label class="m3-field"><span>End (optional)</span><input type="date" .value=${d.end || ""} @input=${(e: Event) => set({ end: val(e) || null })}></label>
        <div class="m3-actions"><md-text-button type="button" @click=${() => { this.draft = null; }}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
      </form></section>`;
  }

  // ------------------------------------------------------------------ targets
  private editTargets(r: Data) {
    this.targeting = { id: r.id, tasks: [...r.targets.tasks], pages: r.targets.pages.join(", ") };
  }

  private async saveTargets() {
    const t = this.targeting!;
    this.saving = true;
    try {
      await send("PUT", `/api/events/${encodeURIComponent(t.id)}/targets`,
        { tasks: t.tasks, pages: t.pages.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean) });
      this.targeting = null;
      await this.load();
      window.uxaUI?.snackbar("Saved. The comparison now shows what it targets.");
    } catch (e) { failed("Could not save what it targets", e); } finally { this.saving = false; }
  }

  private targetsForm() {
    const t = this.targeting!, tasks: Data[] = this.view.tasks;
    const toggle = (id: string, on: boolean) => { this.targeting = { ...t, tasks: on ? [...t.tasks, id] : t.tasks.filter((x) => x !== id) }; };
    return html`<form class="m3-targets-form" @submit=${(e: Event) => { e.preventDefault(); this.saveTargets(); }}>
      <fieldset><legend>Tasks it should make easier</legend>
        <div class="m3-check-grid">${tasks.map((x) => html`<label class="m3-check"><md-checkbox touch-target="wrapper" ?checked=${t.tasks.includes(x.id)}
          @change=${(e: Event) => toggle(x.id, (e.target as HTMLInputElement).checked)}></md-checkbox>${x.label}</label>`)}</div></fieldset>
      <label class="m3-field grow"><span>Pages it changed (addresses, separated by commas)</span>
        <input .value=${t.pages} placeholder="/shop/cart, /resources/tools/spectra-viewer" @input=${(e: Event) => { this.targeting = { ...t, pages: val(e) }; }}></label>
      <p class="m3-note">An address covers the pages under it: /shop/cart also covers /shop/cart/edit. Leave out the country part (such as /DE-en or /US-en).</p>
      <div class="m3-actions"><md-text-button type="button" @click=${() => { this.targeting = null; }}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
    </form>`;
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
      <td class="num">${fmt(m.before)}</td><td class="num">${fmt(m.after)}</td><td class="num">${pts}</td>
      <td>${this.verdictChip(m.verdict)}</td></tr>`;
  }

  private card(r: Data) {
    const H = h(), can = legacy()?.can("editor"), ev = this.events.find((x) => x.id === r.id);
    const taskName = (id: string) => this.view.tasks.find((t: Data) => t.id === id)?.label || id;
    const targets = [...r.targets.tasks.map((t: string) => html`<span class="m3-assist plain">${icon("circle-check", "sm")}${taskName(t)}</span>`),
      ...r.targets.pages.map((p: string) => html`<span class="m3-assist plain">${icon("web", "sm")}${p}</span>`)];
    const editing = this.targeting?.id === r.id;
    return html`<section class="m3-card m3-release" id=${`release-${r.id}`}>
      ${cardHead(H.KIND_ICON[r.kind] || "flag", r.label, r.status === "ok" ? this.verdictChip(r.overall) : this.verdictChip(r.status))}
      <p class="m3-supporting">${KIND_LABEL[r.kind] || r.kind}, ${H.fmtDate(r.start)}${r.end ? ` to ${H.fmtDate(r.end)}` : " onward"}${ev && !ev.editable ? ", from the data source" : ""}.
        ${r.status === "ok" ? html`Compares ${H.fmtDate(r.windows.before[0])} to ${H.fmtDate(r.windows.before[1])} with ${H.fmtDate(r.windows.after[0])} to ${H.fmtDate(r.windows.after[1])} (${r.days} days each).`
          : r.status === "too_early" ? html`It needs at least 7 days of data after its start; ${r.days > 0 ? `there are ${r.days} so far` : "there are none yet"}.`
          : html`There isn't a week of data before it to compare with.`}</p>
      ${editing ? this.targetsForm() : html`<div class="m3-targets">
        <span class="m3-targets-label">Meant to change</span>
        ${targets.length ? html`<div class="m3-chips-inline">${targets}</div>` : html`<span class="m3-supporting">Nothing chosen yet, so only the site-wide numbers are compared.</span>`}
        ${can ? html`<md-text-button @click=${() => this.editTargets(r)}><span slot="icon">${icon("pencil")}</span>${targets.length ? "Change" : "Choose tasks and pages"}</md-text-button>` : nothing}
      </div>`}
      ${r.status === "ok" ? html`<div class="m3-table-wrap"><table class="m3-table m3-impact-table">
        <thead><tr><th scope="col">Measure</th><th scope="col" class="num">Before</th><th scope="col" class="num">After</th><th scope="col" class="num">Change</th><th scope="col">Verdict</th></tr></thead>
        <tbody>${r.metrics.map((m: Data) => this.metricRow(m))}</tbody></table></div>` : nothing}
      ${can && ev?.editable ? html`<div class="m3-actions start">
        <md-text-button @click=${() => { this.draft = { ...ev }; window.scrollTo(0, 0); }}><span slot="icon">${icon("pencil")}</span>Change name or dates</md-text-button>
        <md-text-button @click=${() => this.removeEvent(ev)}><span slot="icon">${icon("delete")}</span>Remove</md-text-button></div>` : nothing}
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
        can && !this.draft ? html`<md-filled-tonal-button @click=${() => this.newDraft()}><span slot="icon">${icon("add")}</span>Log an event</md-filled-tonal-button>` : undefined)}
      ${this.error ? html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
        <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>` : nothing}
      ${this.draftForm()}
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
          ${can ? "Log one to see what it changed." : "Editors and admins can log them."}</p></section>`}`}`;
  }
}
customElements.define("uxa-releases", UxaReleases);
