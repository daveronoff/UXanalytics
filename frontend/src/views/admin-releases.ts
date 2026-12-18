// Studio › Releases & campaigns (editors and admins): log, change and remove the product releases and marketing
// campaigns, and say which tasks and pages each one is meant to change. The before/after comparison itself
// stays under Insights › Trends & impact. A form with typed-in changes warns before it is left.
import { html, nothing } from "lit";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import { legacy } from "../legacy";
import { LightView, cardHead, h, icon, pageHeader, type Data } from "./ui";
import { failed, getJson, guard, send, val } from "./settings-ui";

const KIND_LABEL: Record<string, string> = { campaign: "Campaign", release: "Release", other: "Other", season: "Season", event: "Event" };
interface LoggedEvent { id?: string; label: string; kind: string; start: string; end?: string | null; editable?: boolean }

export class UxaAdminReleases extends LightView {
  static properties = { ...LightView.properties, view: { state: true }, events: { state: true }, draft: { state: true }, targeting: { state: true },
    saving: { state: true }, error: { state: true } };
  view: Data = null;
  events: LoggedEvent[] = [];
  draft: LoggedEvent | null = null;
  private original = "";
  targeting: { id: string; tasks: string[]; pages: string } | null = null;
  private originalTargets = "";
  saving = false;
  error = "";
  private release?: () => void;

  get hasChanges() {
    return (!!this.draft && JSON.stringify(this.draft) !== this.original)
      || (!!this.targeting && JSON.stringify(this.targeting) !== this.originalTargets);
  }
  connectedCallback() { super.connectedCallback(); this.release = guard(this); this.load(); }
  disconnectedCallback() { super.disconnectedCallback(); this.release?.(); }

  private async load() {
    try {
      const [v, e] = await Promise.all([getJson("/api/releases"), getJson("/api/events")]);
      this.view = v; this.events = e.events; this.error = "";
    } catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  private open(d: LoggedEvent) { this.draft = d; this.original = JSON.stringify(d); this.targeting = null; }
  private newDraft() { this.open({ label: "", kind: "release", start: new Date().toISOString().slice(0, 10), end: null }); }

  private async put(list: LoggedEvent[], done: string) {
    this.saving = true;
    try {
      const body = await send("PUT", "/api/events", { events: list.filter((x) => x.editable !== false).map(({ editable: _e, ...x }) => x) });
      this.events = body.events; this.draft = null;
      await legacy()?.refresh("Updating the trends with the logged events…");
      await this.load();
      window.uxaUI?.snackbar(done);
    } catch (e) { failed("Could not save the event", e); } finally { this.saving = false; }
  }

  private saveDraft() {
    const d = this.draft!, mine = this.events.filter((x) => x.editable);
    const list = d.id ? mine.map((x) => (x.id === d.id ? { ...d, editable: true } : x)) : [...mine, { ...d, editable: true }];
    this.put(list, d.id ? "Event changed" : "Event logged. Now say what it is meant to change.");
  }

  private async removeEvent(a: LoggedEvent) {
    if (!(await window.uxaUI?.confirm({ icon: "delete", title: `Remove “${a.label}”?`, text: "It disappears from the charts. Its data stays.", confirm: "Remove" }))) return;
    this.put(this.events.filter((x) => x.editable && x.id !== a.id), "Event removed");
  }

  private async saveTargets() {
    const t = this.targeting!;
    this.saving = true;
    try {
      await send("PUT", `/api/events/${encodeURIComponent(t.id)}/targets`, { tasks: t.tasks, pages: t.pages.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean) });
      this.targeting = null; await this.load();
      window.uxaUI?.snackbar("Saved. The comparison now shows what it targets.");
    } catch (e) { failed("Could not save what it targets", e); } finally { this.saving = false; }
  }

  private form() {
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

  private row(ev: LoggedEvent) {
    const H = h(), r: Data | undefined = (this.view?.releases as Data[] | undefined)?.find((x) => x.id === ev.id);
    const taskName = (id: string) => this.view.tasks.find((t: Data) => t.id === id)?.label || id;
    const chips = r ? [...r.targets.tasks.map((t: string) => html`<span class="m3-assist plain">${icon("circle-check", "sm")}${taskName(t)}</span>`),
      ...r.targets.pages.map((p: string) => html`<span class="m3-assist plain">${icon("web", "sm")}${p}</span>`)] : [];
    const editing = this.targeting?.id === ev.id;
    return html`<li class="m3-list-item m3-release-row" data-event=${ev.id}>
      <span class="m3-lead">${icon(H.KIND_ICON[ev.kind] || "flag")}</span>
      <div class="m3-list-text"><div class="m3-list-headline wrap">${ev.label} <span class="m3-hint">${KIND_LABEL[ev.kind] || ev.kind}, ${H.fmtDate(ev.start)}${ev.end ? ` to ${H.fmtDate(ev.end)}` : " onward"}${ev.editable ? "" : ", from the data source"}</span></div>
        ${editing ? this.targetsForm() : html`<div class="m3-list-supporting">${chips.length ? html`<span class="m3-chips-inline">${chips}</span>` : "Meant to change: nothing chosen yet, so only the site-wide numbers are compared."}</div>`}</div>
      <span class="m3-row-actions m3-row-labelled">
        ${editing || !r ? nothing : html`<md-text-button aria-label=${`Choose what ${ev.label} targets`} @click=${() => {
          this.draft = null; this.targeting = { id: ev.id!, tasks: [...r.targets.tasks], pages: r.targets.pages.join(", ") }; this.originalTargets = JSON.stringify(this.targeting); }}>
          <span slot="icon">${icon("target")}</span>Targets</md-text-button>`}
        ${ev.editable ? html`<md-text-button aria-label=${`Change ${ev.label}`} @click=${() => { this.open({ ...ev }); window.scrollTo(0, 0); }}><span slot="icon">${icon("pencil")}</span>Change</md-text-button>
          <md-text-button aria-label=${`Remove ${ev.label}`} @click=${() => this.removeEvent(ev)}><span slot="icon">${icon("delete")}</span>Remove</md-text-button>` : nothing}
      </span></li>`;
  }

  render() {
    if (!this.data) return nothing;
    return html`
      ${pageHeader("Releases & campaigns", "Log what changed on the site and when, and say which tasks and pages it is meant to change. Insights › Trends & impact compares the same number of days before and after each one.",
        !this.draft ? html`<md-filled-tonal-button @click=${() => this.newDraft()}><span slot="icon">${icon("add")}</span>Log an event</md-filled-tonal-button>` : undefined)}
      ${this.error ? html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p><md-text-button @click=${() => this.load()}>Try again</md-text-button></section>` : nothing}
      ${this.form()}
      <section class="m3-card">${cardHead("rocket", "Logged events", html`<span class="m3-hint">${this.events.length}</span>`)}
        ${!this.view ? html`<p class="m3-supporting">Loading…</p>` : this.events.length
          ? html`<ul class="m3-list divided">${[...this.events].sort((a, b) => b.start.localeCompare(a.start)).map((e) => this.row(e))}</ul>`
          : html`<p class="m3-supporting">Nothing logged yet. Log a release or campaign to see what it changed.</p>`}
        <p class="m3-note"><a class="m3-link" href="/trends/impact" data-tab-link="releases">See the before and after comparison</a></p>
      </section>`;
  }
}
customElements.define("uxa-admin-releases", UxaAdminReleases);
