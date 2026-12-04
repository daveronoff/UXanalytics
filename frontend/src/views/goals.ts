// Goals: what counts as a conversion. Event goals (GA4 key events) as a checklist of the events found
// in the data, and page goals (reaching a thank-you page), which also work with Mouseflow alone.
// Conversion rates, "convert later" and the journey exits all read these.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import "@material/web/iconbutton/icon-button.js";
import { h, cardHead, icon, pageHeader, type Data } from "./ui";
import { SettingsView, failed, saveSettings, val } from "./settings-ui";

interface PageGoal { pattern: string; label: string }

export class UxaGoals extends SettingsView {
  static properties = { ...SettingsView.properties, newEvent: { state: true } };
  newEvent = "";
  protected url = "/api/settings/goals";

  protected toDraft(g: Data) {
    return {
      events: (g.events as Data[]).filter((e) => e.selected).map((e) => e.name).sort(),
      goal_pages: (g.goal_pages as Data[]).map((p) => ({ pattern: p.pattern, label: p.label })),
    };
  }

  render() {
    if (!this.loaded || !this.draft) return html`${pageHeader("Goals")}${this.loading()}`;
    const g = this.loaded, d = this.draft;
    return html`
      ${pageHeader("Goals", "What counts as a conversion. Conversion rates, “convert later” in the journey map and the trends all use these goals.")}
      ${this.events(g, d)}
      ${this.pages(g, d)}
      ${g.customised ? html`<section class="m3-card m3-banner">${icon("info")}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : nothing}
      ${this.saveBar(() => this.save())}`;
  }

  private events(g: Data, d: Data) {
    const H = h(), chosen = new Set<string>(d.events);
    const names: string[] = [...(g.events as Data[]).map((e) => e.name), ...d.events.filter((n: string) => !(g.events as Data[]).some((e) => e.name === n))];
    const info = (n: string) => (g.events as Data[]).find((e) => e.name === n);
    const toggle = (n: string, on: boolean) => this.set({ events: on ? [...chosen, n].sort() : d.events.filter((x: string) => x !== n) });
    const add = () => {
      const n = this.newEvent.trim();
      if (n && !chosen.has(n)) this.set({ events: [...chosen, n].sort() });
      this.newEvent = "";
    };
    return html`<section class="m3-card">
      ${cardHead("target", "Events that count as a goal")}
      <p class="m3-body">Conversion events your analytics sends, such as <code>purchase</code> or <code>generate_lead</code>.
        A visitor converts when one of the checked events happens.</p>
      <ul class="m3-list dense m3-check-list">${names.map((n) => {
        const e = info(n);
        const count = !e || !e.seen ? "Not in your data yet" : e.visitors == null ? `Fewer than ${g.k} visitors` : `${H.num(e.visitors)} visitors`;
        return html`<li class="m3-list-item"><label class="m3-check-row">
          <md-checkbox touch-target="wrapper" ?checked=${chosen.has(n)} @change=${(ev: Event) => toggle(n, (ev.target as HTMLInputElement).checked)}></md-checkbox>
          <code>${n}</code></label><span></span><span class="m3-trailing">${count}</span></li>`;
      })}</ul>
      <div class="m3-inline-form">
        <label class="m3-field"><span>Add an event name</span>
          <input .value=${this.newEvent} @input=${(e: Event) => { this.newEvent = val(e); }} @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter") add(); }}
            placeholder="e.g. book_demo" spellcheck="false" autocomplete="off"></label>
        <md-text-button @click=${add} ?disabled=${!this.newEvent.trim()}>Add</md-text-button>
      </div>
      <p class="m3-note">Mark the same events as key events in Google Analytics. A new name counts for data imported from now on;
        events that were never imported as conversions can't be counted for the past.</p>
    </section>`;
  }

  private pages(g: Data, d: Data) {
    const H = h(), rows: PageGoal[] = d.goal_pages;
    const edit = (i: number, patch: Partial<PageGoal>) => this.set({ goal_pages: rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
    const seen = (r: PageGoal) => (g.goal_pages as Data[]).find((x) => x.pattern === r.pattern && x.label === r.label);
    return html`<section class="m3-card">
      ${cardHead("flag", "Pages that count as a goal")}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${rows.length ? html`<div class="m3-rule-table goals" role="table" aria-label="Page goals">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Goal name</span><span role="columnheader">Address contains or matches</span><span role="columnheader">Visitors</span><span></span></div>
        ${rows.map((r, i) => {
          const s = seen(r);
          return html`<div class="m3-rule-row" role="row">
            <label class="m3-field bare" role="cell"><span class="sr-only">Goal name</span><input .value=${r.label} placeholder="Form sent" @input=${(e: Event) => edit(i, { label: val(e) })}></label>
            <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${r.pattern} placeholder="thank-you" spellcheck="false" @input=${(e: Event) => edit(i, { pattern: val(e) })}></label>
            <span class="m3-trailing" role="cell">${s ? (s.visitors == null ? `<${g.k}` : H.num(s.visitors)) : "–"}</span>
            <md-icon-button role="cell" aria-label=${`Remove ${r.label || "page goal"}`} @click=${() => this.set({ goal_pages: rows.filter((_, j) => j !== i) })}>${icon("close")}</md-icon-button>
          </div>`;
        })}</div>` : html`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${() => this.set({ goal_pages: [...rows, { label: "", pattern: "" }] })}>
        <span slot="icon">${icon("add")}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The pattern is matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text such as
        <code>thank-you</code> matches anywhere; <code>^/shop/checkout/done</code> matches the start.</p>
    </section>`;
  }

  private async save() {
    const d = this.draft;
    try {
      this.loaded = await saveSettings(this.url, { key_conversions: d.events, goal_pages: d.goal_pages.filter((p: PageGoal) => p.pattern.trim()) },
        "Saving the goals and rebuilding the analysis…", "Goals saved");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not save the goals", e); }
  }

  private async reset() {
    if (!(await window.uxaUI?.confirm({ icon: "flag", title: "Go back to the goals from the site file?", text: "Your changes to the goals are removed.", confirm: "Reset" }))) return;
    try {
      this.loaded = await saveSettings(this.url, { key_conversions: null, goal_pages: null }, "Resetting the goals and rebuilding the analysis…", "Goals reset");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not reset the goals", e); }
  }
}
customElements.define("uxa-goals", UxaGoals);
