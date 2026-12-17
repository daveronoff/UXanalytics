// Goals: what counts as a conversion. Event goals (GA4 key events) as a checklist of the events found
// in the data, and page goals (reaching a thank-you page), which also work with Mouseflow alone.
// Conversion rates, "convert later" and the journey exits all read these. Names and addresses come
// with suggestions from the discovery catalog; a goal that tasks use warns before it is renamed or removed.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import "@material/web/iconbutton/icon-button.js";
import "../components/uxa-autocomplete";
import { h, cardHead, icon, pageHeader, type Data } from "./ui";
import { SettingsView, failed, getJson, saveSettings, val } from "./settings-ui";
import { MATCH_MODES, eventOptions, loadCatalog, matchBadge, modeOf, pageOptions, toPattern, validRegex, type Catalog, type MatchMode } from "./catalog";

interface PageGoal { id?: string; pattern: string; label: string; mode: MatchMode }
const validEvent = (v: string) => (/^[\w.\-:]{1,80}$/.test(v) ? null : "Use letters, digits, _ . - and : only.");

export class UxaGoals extends SettingsView {
  static properties = { ...SettingsView.properties, newEvent: { state: true }, cat: { state: true }, usedBy: { state: true } };
  newEvent = "";
  cat: Catalog | null = null;
  /** goal name -> labels of the tasks that count it as success */
  usedBy: Record<string, string[]> = {};
  protected url = "/api/settings/goals";

  protected async reload() {
    await super.reload();
    loadCatalog().then((c) => { this.cat = c; });
    getJson("/api/settings/tasks").then((s) => {
      const by: Record<string, string[]> = {};
      for (const t of s.tasks as Data[]) for (const g of t.success_goals || []) (by[g] ||= []).push(t.label);
      this.usedBy = by;
    }).catch(() => { this.usedBy = {}; });
  }

  protected toDraft(g: Data) {
    return {
      events: (g.events as Data[]).filter((e) => e.selected).map((e) => e.name).sort(),
      goal_pages: (g.goal_pages as Data[]).map((p) => ({ id: p.id, pattern: p.pattern, label: p.label, mode: modeOf(p.pattern).mode })),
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

  private used(name: string) {
    const t = this.usedBy[name];
    return t?.length ? html`<p class="m3-inline-warn neutral">${icon("list-checks", "sm")}<span>Counts as success for ${t.length === 1 ? "the task" : `${t.length} tasks:`} ${t.join(", ")}.</span></p>` : nothing;
  }

  private async confirmRemove(name: string) {
    const t = this.usedBy[name];
    if (!t?.length) return true;
    return !!(await window.uxaUI?.confirm({ icon: "triangle-alert", title: `Remove the goal “${name}”?`,
      text: `${t.join(", ")} ${t.length === 1 ? "counts" : "count"} it as success. Without it, ${t.length === 1 ? "that task needs" : "those tasks need"} another goal, event or page.`, confirm: "Remove" }));
  }

  private events(g: Data, d: Data) {
    const H = h(), chosen = new Set<string>(d.events);
    const names: string[] = [...(g.events as Data[]).map((e) => e.name), ...d.events.filter((n: string) => !(g.events as Data[]).some((e) => e.name === n))];
    const info = (n: string) => (g.events as Data[]).find((e) => e.name === n);
    const toggle = async (n: string, on: boolean, box: HTMLInputElement) => {
      if (!on && !(await this.confirmRemove(n))) { box.checked = true; return; }
      this.set({ events: on ? [...chosen, n].sort() : d.events.filter((x: string) => x !== n) });
    };
    const add = (raw: string) => {
      const n = raw.trim();
      if (n && !validEvent(n) && !chosen.has(n)) this.set({ events: [...chosen, n].sort() });
      this.newEvent = "";
    };
    const opts = eventOptions(this.cat, "goal").filter((o) => !chosen.has(o.value));
    return html`<section class="m3-card">
      ${cardHead("target", "Events that count as a goal")}
      <p class="m3-body">Conversion events your analytics sends, such as <code>purchase</code> or <code>generate_lead</code>.
        A visitor converts when one of the checked events happens.</p>
      <ul class="m3-list dense m3-check-list">${names.map((n) => {
        const e = info(n);
        const count = !e || !e.seen ? "Not in your data yet" : e.visitors == null ? `Fewer than ${g.k} visitors` : `${H.num(e.visitors)} visitors`;
        return html`<li class="m3-list-item"><label class="m3-check-row">
          <md-checkbox touch-target="wrapper" ?checked=${chosen.has(n)} @change=${(ev: Event) => { const b = ev.target as HTMLInputElement; toggle(n, b.checked, b); }}></md-checkbox>
          <code>${n}</code></label><span></span><span class="m3-trailing">${count}</span></li>`;
      })}</ul>
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" .value=${this.newEvent} .options=${opts} .validate=${validEvent} custom-label="Add event"
          label="Add an event" placeholder="Search events seen in your data, or type a name such as book_demo"
          @change=${(e: CustomEvent) => { this.newEvent = e.detail as string; }} @commit=${(e: CustomEvent) => add(e.detail as string)}></uxa-autocomplete>
        <md-text-button @click=${() => add(this.newEvent)} ?disabled=${!this.newEvent.trim()}>Add</md-text-button>
      </div>
      <p class="m3-note">Suggestions marked “Seen in GA4” arrive in your data but don't count as goals yet. Mark the same events as key events in
        Google Analytics. A new name counts for data imported from now on; events that were never imported as conversions can't be counted for the past.</p>
    </section>`;
  }

  private pages(g: Data, d: Data) {
    const H = h(), rows: PageGoal[] = d.goal_pages;
    const edit = (i: number, patch: Partial<PageGoal>) => this.set({ goal_pages: rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
    const seen = (r: PageGoal) => (g.goal_pages as Data[]).find((x) => x.pattern === r.pattern && x.label === r.label);
    const before = (r: PageGoal) => (g.goal_pages as Data[]).find((x) => r.id && x.id === r.id);
    const remove = async (i: number) => {
      const old = before(rows[i]);
      if (old && !(await this.confirmRemove(old.label))) return;
      this.set({ goal_pages: rows.filter((_, j) => j !== i) });
    };
    const paths = pageOptions(this.cat);
    return html`<section class="m3-card">
      ${cardHead("flag", "Pages that count as a goal")}
      <p class="m3-body">Reaching one of these pages counts as converting, for example a thank-you page after a form.
        This works with any source, including Mouseflow on its own.</p>
      ${rows.length ? html`<div class="m3-goal-edit-list">${rows.map((r, i) => {
        const s = seen(r), old = before(r), text = r.mode === "regex" ? r.pattern : modeOf(r.pattern).text;
        const renamed = old && old.label !== r.label && this.usedBy[old.label]?.length;
        return html`<div class="m3-goal-edit">
          <label class="m3-field"><span>Goal name</span><input .value=${r.label} placeholder="Form sent" @input=${(e: Event) => edit(i, { label: val(e) })}></label>
          <span class="m3-trailing">${s ? (s.visitors == null ? `Fewer than ${g.k} visitors` : `${H.num(s.visitors)} visitors`) : "–"}</span>
          <md-icon-button aria-label=${`Remove ${r.label || "page goal"}`} @click=${() => remove(i)}>${icon("close")}</md-icon-button>
          <fieldset class="m3-segmented compact" aria-label=${`How the address of ${r.label || "this goal"} matches`}>
            ${MATCH_MODES.map(([m, l]) => html`<label class="m3-segment ${r.mode === m ? "on" : ""}"><input type="radio" name=${`gm-${i}`} .checked=${r.mode === m}
              @change=${(e: Event) => this.switchMode(i, r, m, text, e.target as HTMLInputElement)}>${icon("check", "sm")}<span>${l}</span></label>`)}</fieldset>
          <div class="m3-field m3-ac-field"><uxa-autocomplete .value=${text} .options=${paths} input-label=${`Page address of ${r.label || "this goal"}`}
            .validate=${r.mode === "regex" ? validRegex : undefined} custom-label="Use" placeholder=${r.mode === "regex" ? "^/shop/checkout/(done|thanks)" : "thank-you"}
            @change=${(e: CustomEvent) => edit(i, { pattern: toPattern(r.mode, e.detail as string) })}></uxa-autocomplete>${matchBadge(this.cat, r.pattern)}</div>
          ${renamed ? html`<p class="m3-inline-warn">${icon("triangle-alert", "sm")}<span>${this.usedBy[old.label].join(", ")} will count “${r.label || "this goal"}” instead of “${old.label}”.</span></p>`
            : this.used(r.label)}
        </div>`;
      })}</div>` : html`<p class="m3-supporting">No page goals yet.</p>`}
      <div class="m3-actions"><md-text-button @click=${() => this.set({ goal_pages: [...rows, { label: "", pattern: "", mode: "contains" }] })}>
        <span slot="icon">${icon("add")}</span>Add a page goal</md-text-button></div>
      <p class="m3-note">The address is matched against the page path without the country prefix (such as /DE-en or /US-en).</p>
    </section>`;
  }

  /** leaving Regex turns the text into a literal: say so first when it uses regex syntax */
  private async switchMode(i: number, r: PageGoal, m: MatchMode, text: string, box: HTMLInputElement) {
    if (r.mode === "regex" && m !== "regex" && modeOf(r.pattern).mode === "regex" && !(await window.uxaUI?.confirm({ icon: "triangle-alert",
      title: "Match the pattern as plain text?", text: `“${r.pattern}” uses pattern syntax. ${MATCH_MODES.find(([k]) => k === m)?.[1]} looks for these exact characters, so the goal may stop matching.`, confirm: "Switch" }))) {
      box.checked = false; this.requestUpdate(); return;
    }
    this.set({ goal_pages: this.draft.goal_pages.map((x: PageGoal, j: number) => (j === i ? { ...x, mode: m, pattern: toPattern(m, text) } : x)) });
  }

  private async save() {
    const d = this.draft;
    const goal_pages = d.goal_pages.filter((p: PageGoal) => p.pattern.trim()).map(({ id, pattern, label }: PageGoal) => ({ id, pattern, label }));
    try {
      this.loaded = await saveSettings(this.url, { key_conversions: d.events, goal_pages }, "Saving the goals and rebuilding the analysis…", "Goals saved");
      this.draft = this.toDraft(this.loaded);
      this.reload();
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
