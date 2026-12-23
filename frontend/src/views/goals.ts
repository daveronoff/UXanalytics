// Goals: the finish lines of the jobs, in one list. A goal has a name and is reached by a page, an event or both;
// the switch decides whether it is a key conversion and counts in the key conversion rate. Names, pages and
// events come with suggestions from the discovery catalog. Jobs follow a renamed goal, and keep what a removed one measured.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/switch/switch.js";
import "../components/uxa-autocomplete";
import { h, icon, pageHeader, type Data } from "./ui";
import { SettingsView, failed, saveSettings, val } from "./settings-ui";
import { smooth, MATCH_MODES, eventOptions, eventWords, loadCatalog, matchBadge, modeOf, pageOptions, patternWords, sentence, toPattern, toSpec, validEvent, validRegex, type Catalog, type MatchMode } from "./catalog";

interface PageRule { pattern: string; mode: MatchMode }
/** `k`: stable key of the row, also for goals that have no id yet */
interface Goal { k: string; id: string; label: string; key: boolean; pages: PageRule[]; events: string[] }
const jobs = (names: string[]) => (names.length > 2 ? `${names.length} jobs` : names.map((n) => `“${n}”`).join(" and "));

export class UxaGoals extends SettingsView {
  static properties = { ...SettingsView.properties, cat: { state: true }, open: { state: true } };
  cat: Catalog | null = null;
  open: string[] = [];
  private added = 0;
  private shown = "";
  protected url = "/api/settings/goals";

  protected async reload() {
    await super.reload();
    loadCatalog().then((c) => { this.cat = c; });
  }

  protected toDraft(g: Data) {
    return { goals: (g.goals as Data[]).map((x) => ({ k: x.id, id: x.id, label: x.label, key: x.key, events: [...x.events],
      pages: (x.pages as string[]).map((p) => ({ pattern: p, mode: modeOf(p).mode })) })) };
  }

  /** /admin/goals/<goal id> (from a job) opens that goal */
  updated() {
    if (!this.item || !this.loaded || this.shown === this.item) return;
    this.shown = this.item;
    if (!this.open.includes(this.item)) this.open = [...this.open, this.item];
    this.updateComplete.then(() => this.querySelector(`#goal-${CSS.escape(this.item)}`)?.scrollIntoView({ block: "center", behavior: smooth() }));
  }

  render() {
    if (!this.loaded || !this.draft) return html`${pageHeader("Goals")}${this.loading()}`;
    const g = this.loaded, rows: Goal[] = this.draft.goals, keys = rows.filter((r) => r.key).length;
    return html`
      ${pageHeader("Goals", "The finish lines of your jobs. A goal is reached by a page, an event or both.")}
      <section class="m3-card">
        <p class="m3-body"><strong>${keys} of ${rows.length}</strong> goals are key conversions. Only those make up the key conversion rate; the others show whether a job is done.</p>
        ${rows.length ? html`<div class="m3-goal-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Key conversion</span></div>
          <ul class="m3-goal-list">${rows.map((r, i) => this.row(r, i, g))}</ul>` : html`<p class="m3-supporting">No goals yet.</p>`}
        <div class="m3-actions"><md-text-button id="add-goal" @click=${() => this.add()}><span slot="icon">${icon("add")}</span>Add a goal</md-text-button></div>
        <p class="m3-note">Visitors in all stored data. A page or event counts for the first key conversion in the list that it matches.</p>
      </section>
      ${g.customised ? html`<section class="m3-card m3-banner">${icon("info")}<p>These goals were changed in the app. The site file
          (<code>taxonomy.yaml</code>) still holds the original list.</p>
          <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : nothing}
      ${this.saveBar(() => this.save())}`;
  }

  private edit(i: number, patch: Partial<Goal>) { this.set({ goals: this.draft.goals.map((r: Goal, j: number) => (j === i ? { ...r, ...patch } : r)) }); }
  private saved(r: Goal): Data | undefined { return (this.loaded.goals as Data[]).find((x) => x.id === r.id); }
  private toggleOpen(k: string) { this.open = this.open.includes(k) ? this.open.filter((x) => x !== k) : [...this.open, k]; }

  private row(r: Goal, i: number, g: Data) {
    const H = h(), was = this.saved(r), used: string[] = was?.used_by || [], open = this.open.includes(r.k), name = r.label || "New goal";
    const words = [...r.pages.filter((p) => p.pattern.trim()).map((p) => this.pageWords(p.pattern)), ...r.events.map(eventWords)];
    const count = !was ? "New" : was.visitors == null ? `Fewer than ${g.k}` : H.num(was.visitors);
    return html`<li class="m3-goal-item" id=${`goal-${r.k}`}>
      <div class="m3-goal-line">
        <button type="button" class="m3-goal-open" aria-expanded=${open ? "true" : "false"} aria-controls=${`goal-form-${r.k}`} @click=${() => this.toggleOpen(r.k)}>
          <span class="m3-goal-name">${name}</span>
          <span class="m3-goal-words">${words.length ? words.map(sentence).join(" · ") : "Add a page or an event"}</span>
          ${used.length ? html`<span class="m3-goal-words">Finishes ${jobs(used)}</span>` : nothing}
          ${icon("arrow-drop-down", "m3-chevron")}</button>
        <span class="m3-goal-count"><span class="m3-goal-cap">Visitors: </span>${count}</span>
        <span class="m3-goal-cap" aria-hidden="true">Key conversion</span>
        <md-switch aria-label=${`${name} is a key conversion`} ?selected=${r.key}
          @change=${(e: Event) => this.edit(i, { key: (e.target as HTMLInputElement & { selected: boolean }).selected })}></md-switch>
      </div>
      <div id=${`goal-form-${r.k}`} class="m3-task-form" ?hidden=${!open}>${open ? this.form(r, i, used, was) : nothing}</div>
    </li>`;
  }

  private pageWords(pattern: string) {
    for (const x of this.loaded.goals as Data[]) { const j = x.pages.indexOf(pattern); if (j >= 0) return x.page_words[j] as string; }
    return patternWords(pattern);
  }

  private form(r: Goal, i: number, used: string[], was?: Data) {
    const name = r.label || "this goal", paths = pageOptions(this.cat);
    const page = (j: number, patch: Partial<PageRule>) => this.edit(i, { pages: r.pages.map((p, n) => (n === j ? { ...p, ...patch } : p)) });
    return html`
      <label class="m3-field"><span>Name</span><input .value=${r.label} maxlength="80" placeholder="Order placed" @input=${(e: Event) => this.edit(i, { label: val(e) })}></label>
      ${was && used.length && was.label !== r.label ? html`<p class="m3-inline-warn neutral">${icon("info", "sm")}<span>${jobs(used)} will use the new name.</span></p>` : nothing}
      <fieldset class="m3-fieldset"><legend>Reached by any of these pages</legend>
        ${r.pages.map((p, j) => {
          const text = p.mode === "regex" ? p.pattern : modeOf(p.pattern).text, nth = r.pages.length > 1 ? `Page ${j + 1} of ${name}` : `Page of ${name}`;
          return html`<div class="m3-goal-edit">
            <fieldset class="m3-segmented compact" aria-label=${`How the address matches: ${nth}`}>
              ${MATCH_MODES.map(([m, l]) => html`<label class="m3-segment ${p.mode === m ? "on" : ""}"><input type="radio" name=${`gm-${r.k}-${j}`} .checked=${p.mode === m}
                @change=${(e: Event) => this.switchMode(p, m, text, e.target as HTMLInputElement, (x) => page(j, x))}>${icon("check", "sm")}<span>${l}</span></label>`)}</fieldset>
            <md-icon-button aria-label=${`Remove: ${nth}`} @click=${() => this.edit(i, { pages: r.pages.filter((_, n) => n !== j) })}>${icon("close")}</md-icon-button>
            <div class="m3-field m3-ac-field"><uxa-autocomplete .value=${text} .options=${paths} input-label=${`Address: ${nth}`}
              .validate=${p.mode === "regex" ? validRegex : undefined} custom-label="Use" placeholder=${p.mode === "regex" ? "^/shop/checkout/(done|thanks)" : "thank-you"}
              @change=${(e: CustomEvent) => page(j, { pattern: toPattern(p.mode, e.detail as string) })}></uxa-autocomplete>${matchBadge(this.cat, p.pattern)}</div>
          </div>`;
        })}
        <div class="m3-actions"><md-text-button @click=${() => this.edit(i, { pages: [...r.pages, { pattern: "", mode: "contains" }] })}><span slot="icon">${icon("add")}</span>Add a page</md-text-button></div>
        <p class="m3-note">Matched against the page path without the country prefix, such as /DE-en. Pages also work with Mouseflow alone.</p>
      </fieldset>
      <fieldset class="m3-fieldset"><legend>Or by any of these events</legend>
        <uxa-autocomplete mode="multi" .values=${r.events} .options=${this.eventChoices(r.events)} .validate=${validEvent} custom-label="Use event"
          input-label=${`Events of ${name}`} placeholder="Search events, or type a name such as book_demo"
          helper="An event that was never imported counts from the next import on, not for the past."
          @change=${(e: CustomEvent) => this.edit(i, { events: [...new Set((e.detail as string[]).map((v) => toSpec(v, this.cat)))] })}></uxa-autocomplete>
      </fieldset>
      <div class="m3-actions"><md-text-button @click=${() => this.removeGoal(i, used)}>Remove this goal</md-text-button></div>`;
  }

  /** the catalog's events under readable names; events of this goal the catalog doesn't know keep a readable chip */
  private eventChoices(mine: string[]) {
    const opts = eventOptions(this.cat, "spec").map((o) => ({ ...o, label: eventWords(o.value), title: undefined, keywords: `${o.value} ${o.keywords || ""}` }));
    return [...opts, ...mine.filter((v) => !opts.some((o) => o.value === v)).map((v) => ({ value: v, label: eventWords(v) }))];
  }

  /** leaving Regex turns the text into a literal: say so first when it uses regex syntax */
  private async switchMode(p: PageRule, m: MatchMode, text: string, box: HTMLInputElement, apply: (x: PageRule) => void) {
    if (p.mode === "regex" && m !== "regex" && modeOf(p.pattern).mode === "regex" && !(await window.uxaUI?.confirm({ icon: "triangle-alert",
      title: "Match the pattern as plain text?", text: `“${p.pattern}” uses pattern syntax. ${MATCH_MODES.find(([k]) => k === m)?.[1]} looks for these exact characters, so the goal may stop matching.`, confirm: "Switch" }))) {
      box.checked = false; this.requestUpdate(); return;
    }
    apply({ mode: m, pattern: toPattern(m, text) });
  }

  private add() {
    const k = `new-${++this.added}`;
    this.set({ goals: [...this.draft.goals, { k, id: "", label: "", key: false, pages: [], events: [] }] });
    this.open = [...this.open, k];
    this.updateComplete.then(() => (this.querySelector(`#goal-${k} .m3-field input`) as HTMLInputElement | null)?.focus());
  }

  private async removeGoal(i: number, used: string[]) {
    const r: Goal = this.draft.goals[i];
    if (used.length && !(await window.uxaUI?.confirm({ icon: "triangle-alert", title: `Remove the goal “${r.label}”?`,
      text: `It finishes ${jobs(used)}. ${used.length === 1 ? "That job keeps" : "Those jobs keep"} counting the same pages and events, only without the goal's name.`, confirm: "Remove" }))) return;
    this.set({ goals: this.draft.goals.filter((x: Goal) => x.k !== r.k) });
    this.updateComplete.then(() => (this.querySelector("#add-goal") as HTMLElement | null)?.focus());
  }

  private async save() {
    const goals = (this.draft.goals as Goal[]).map((r) => ({ id: r.id, label: r.label.trim(), key: r.key, events: r.events,
      pages: r.pages.map((p) => p.pattern.trim()).filter(Boolean) }));
    const bad = goals.findIndex((x) => !x.label || !(x.pages.length || x.events.length));
    if (bad >= 0) {
      const r: Goal = this.draft.goals[bad];
      if (!this.open.includes(r.k)) this.open = [...this.open, r.k];
      return failed("This goal isn't finished", new Error(goals[bad].label ? `Add a page or an event that reaches “${goals[bad].label}”.` : "Give the new goal a name."));
    }
    await this.send({ goals }, "Saving the goals and rebuilding the analysis…", "Goals saved", "Could not save the goals");
  }

  private async reset() {
    if (!(await window.uxaUI?.confirm({ icon: "flag", title: "Go back to the goals from the site file?", text: "Your changes to the goals are removed.", confirm: "Reset" }))) return;
    await this.send({ goals: null }, "Resetting the goals and rebuilding the analysis…", "Goals reset", "Could not reset the goals");
  }

  private async send(body: Data, busy: string, done: string, error: string) {
    try {
      this.loaded = await saveSettings(this.url, body, busy, done);
      this.draft = this.toDraft(this.loaded);
      this.open = [];
      loadCatalog().then((c) => { this.cat = c; });
    } catch (e) { failed(error, e); }
  }
}
customElements.define("uxa-goals", UxaGoals);
