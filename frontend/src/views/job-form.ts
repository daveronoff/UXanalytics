// One job in Setup › Jobs: why people come (the job), and how it is measured (start pages, the goal that finishes it,
// steps in between). Rules read as plain words; the exact patterns are under More details. The form holds no
// data of its own: every change goes to the Jobs view as an event, which keeps the draft and saves it.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/chips/chip-set.js";
import "@material/web/chips/filter-chip.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/switch/switch.js";
import "../components/uxa-autocomplete";
import { LightView, appLink, h, icon, type Data } from "./ui";
import { failed, val } from "./settings-ui";
import { eventOptions, eventWords, matchBadge, pageOptions, patternWords, sentence, toSpec, validEvent, validRegex, type Catalog } from "./catalog";
import { pathFor } from "../router";
import { dimensionPicker, importanceStepper } from "./job-controls";
import { emptyWay, type JobDraft, type NewGoal, type Step, type Way } from "./job-draft";

const list = (e: Event) => (e as CustomEvent).detail as string[];
const SOURCE: Record<string, string> = { site: "From the site file", edited: "Changed in the app", custom: "Added in the app" };
const noGoal = (): NewGoal => ({ label: "", key: false, pages: [], events: [] });

export class UxaJobForm extends LightView {
  static properties = { ...LightView.properties, job: { attribute: false }, doc: { attribute: false }, cat: { attribute: false }, newGoals: { attribute: false },
    stepsOpen: { state: true }, goalFor: { state: true }, goal: { state: true } };
  job!: JobDraft;
  doc: Data = null;
  cat: Catalog | null = null;
  newGoals: NewGoal[] = [];
  /** the ways whose steps are being edited, the way a new goal is created for, and that goal */
  stepsOpen: number[] = [];
  goalFor = -1;
  goal = noGoal();
  private shown = "";

  willUpdate() {
    if (this.job.k !== this.shown) { this.shown = this.job.k; this.stepsOpen = []; this.goalFor = -1; }
  }

  private emit(name: string, detail?: unknown) { this.dispatchEvent(new CustomEvent(name, { detail })); }
  private edit(patch: Partial<JobDraft>) { this.emit("job-edit", patch); }
  private editWay(index: number, patch: Partial<Way>) { this.emit("way-edit", { index, patch }); }
  private saved(w: Way): Data | undefined {
    return w.id ? [...(this.doc.jobs as Data[]).flatMap((j) => j.ways as Data[]), ...(this.doc.unused_ways as Data[])].find((x) => x.id === w.id) : undefined;
  }
  /** a pattern in words: the server's for saved rules, a simpler reading for new ones */
  private words(w: Way, pattern: string) { return sentence((this.saved(w)?.words?.[pattern] as string | undefined) || patternWords(pattern)); }

  render() {
    const j = this.job, was = (this.doc.jobs as Data[]).find((x) => x.id === j.id), several = j.ways.length > 1;
    const toggle = (id: string) => this.edit({ roles: j.roles.includes(id) ? j.roles.filter((x) => x !== id) : [...j.roles, id] });
    return html`
      <section class="m3-card"><h2 class="m3-form-title"><span class="m3-step-num" aria-hidden="true">1</span>The job</h2>
        <p class="m3-supporting">Why people come, in their words.</p>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input id="job-name" .value=${j.label} maxlength="80" placeholder="Order products in the webshop" @input=${(e: Event) => this.edit({ label: val(e) })}></label>
          <div class="m3-job-fields">
            ${([["situation", "When …", "I'm running low on reagents"], ["motivation", "I want to …", "reorder what we used before"], ["outcome", "so I can …", "keep my experiments on schedule"]] as const)
              .map(([key, label, hint]) => html`<label class="m3-field"><span>${label}</span><textarea class="m3-prose-input" rows="2" maxlength="160" .value=${j[key]} placeholder=${hint}
                @input=${(e: Event) => this.edit({ [key]: val(e) })}></textarea></label>`)}
          </div>
          <div class="m3-job-who">
            <div class="m3-field"><span id="job-roles">Whose job it is</span>
              <md-chip-set aria-labelledby="job-roles">${(this.doc.roles as Data[]).map((r) => html`<md-filter-chip label=${r.label} ?selected=${j.roles.includes(r.id)}
                @click=${() => toggle(r.id)}></md-filter-chip>`)}</md-chip-set></div>
            <div class="m3-field"><span aria-hidden="true">Importance, 1 to 10</span>${importanceStepper(j.importance, (v) => this.edit({ importance: v }), `Importance of ${j.label || "this job"}`)}</div>
          </div>
        </div></section>
      <section class="m3-card"><h2 class="m3-form-title"><span class="m3-step-num" aria-hidden="true">2</span>How it's measured</h2>
        <p class="m3-supporting">A visit counts as an attempt when it opens a start page, and as a success when it then reaches the goal.${several ? " Any of these ways gets the job done." : ""}</p>
        ${j.ways.map((w, i) => this.way(w, i, several))}
        <div class="m3-actions"><md-text-button id="add-way" @click=${() => this.edit({ ways: [...j.ways, emptyWay()] })}><span slot="icon">${icon("add")}</span>Add another way to do this</md-text-button></div>
      </section>
      ${this.more(j)}
      <div class="m3-actions"><span class="m3-hint">${was ? SOURCE[was.source] || SOURCE.custom : "Not saved yet"}</span>
        ${was?.visitors != null && j.ways[0]?.id ? html`<md-text-button @click=${() => this.go("jobs", "all", null, j.ways.length === 1 ? j.ways[0].id : j.id)}>See the results</md-text-button>` : nothing}
        ${j.in_file ? nothing : html`<md-text-button @click=${() => this.remove_()}>Remove this job</md-text-button>`}</div>`;
  }

  private way(w: Way, i: number, several: boolean) {
    const name = several ? w.label || `way ${i + 1}` : this.job.label || "this job", others = ((this.saved(w)?.used_by as string[]) || []).filter((x) => x !== this.job.label);
    const pages = pageOptions(this.cat, true).map((o) => ({ ...o, label: undefined }));
    const mine = w.start.map((p) => ({ value: p, label: this.words(w, p) })), taken = new Set(w.start);
    return html`<div class="m3-task-form m3-way" role="group" aria-label=${`How ${name} is measured`}>
      ${several ? html`<div class="m3-way-head"><label class="m3-field"><span>Name of this way</span><input .value=${w.label} maxlength="80" placeholder="By phone" @input=${(e: Event) => this.editWay(i, { label: val(e) })}></label>
        <md-icon-button aria-label=${`Remove: ${name}`} @click=${() => this.edit({ ways: this.job.ways.filter((_, n) => n !== i) })}>${icon("close")}</md-icon-button></div>` : nothing}
      ${others.length ? html`<p class="m3-inline-warn neutral">${icon("info", "sm")}<span>${others.map((x) => `“${x}”`).join(", ")} is measured the same way. A change here counts for both.</span></p>` : nothing}
      <div class="m3-field m3-ac-field"><uxa-autocomplete mode="multi" .values=${w.start} .options=${[...mine, ...pages.filter((o) => !taken.has(o.value))]} .validate=${validRegex}
        custom-label="Use pattern" label="Starts on" placeholder="Search pages" @change=${(e: Event) => this.editWay(i, { start: list(e) })}></uxa-autocomplete>${matchBadge(this.cat, w.start)}</div>
      ${this.goals(w, i, name)}
      ${this.steps(w, i, name, pages)}
    </div>`;
  }

  private goals(w: Way, i: number, name: string) {
    const all: Data[] = [...(this.doc.goals as Data[]).map((g) => ({ ...g, words: [...g.page_words, ...g.events.map(eventWords)] })),
      ...this.newGoals.map((g) => ({ ...g, id: "", words: [...g.pages.map(patternWords), ...g.events.map(eventWords)] }))];
    const set = (goals: string[]) => this.editWay(i, { success_goals: goals });
    const about = (g?: Data) => (g ? [...g.words.map(sentence), ...(g.key ? ["Key conversion"] : [])].join(" · ") : "Not in Goals any more");
    const loose = [...w.success_pages.map((p) => this.words(w, p)), ...w.success_events.map((e) => sentence(eventWords(e)))];
    return html`<div class="m3-field"><span>Done when they reach</span>
      ${w.success_goals.length ? html`<ul class="m3-picked">${w.success_goals.map((label) => {
        const g = all.find((x) => x.label === label);
        return html`<li><span><strong>${label}</strong><span class="m3-goal-words">${about(g)}</span></span>
          ${g?.id ? html`<a class="m3-link" href=${pathFor("goals", g.id)} aria-label=${`Edit the goal ${label}`} @click=${appLink("goals", g.id)}>Edit goal</a>` : nothing}
          <md-icon-button aria-label=${`Remove the goal ${label}`} @click=${() => set(w.success_goals.filter((x) => x !== label))}>${icon("close")}</md-icon-button></li>`;
      })}</ul>` : nothing}
      ${loose.length ? html`<p class="m3-inline-warn neutral">${icon("info", "sm")}<span>${w.success_goals.length ? "Also done on" : "Done on"}: ${loose.join(" · ")}. These have no goal; you find them under More details.</span></p>` : nothing}
      <uxa-autocomplete mode="multi" .values=${[]} .options=${all.filter((g) => !w.success_goals.includes(g.label)).map((g) => ({ value: g.label, title: about(g), keywords: g.words.join(" ") }))}
        .allowCustom=${false} input-label=${`Goals of ${name}`} placeholder=${w.success_goals.length ? "Add another goal" : "Choose a goal"}
        @change=${(e: Event) => set([...new Set([...w.success_goals, ...list(e)])])}></uxa-autocomplete>
      ${this.goalFor === i ? this.goalForm(w, i, all.map((g) => g.label)) : html`<div class="m3-actions"><md-text-button class="new-goal" @click=${() => { this.goal = noGoal(); this.goalFor = i;
        this.updateComplete.then(() => (this.querySelector("#new-goal-name") as HTMLElement | null)?.focus()); }}><span slot="icon">${icon("add")}</span>Create a goal</md-text-button></div>`}
    </div>`;
  }

  private goalForm(w: Way, i: number, names: string[]) {
    const g = this.goal, set = (patch: Partial<NewGoal>) => { this.goal = { ...this.goal, ...patch }; };
    const pages = pageOptions(this.cat, true), events = eventOptions(this.cat, "spec").map((o) => ({ ...o, label: eventWords(o.value), title: undefined, keywords: `${o.value} ${o.keywords || ""}` }));
    const own = (vs: string[], words: (v: string) => string) => vs.map((v) => ({ value: v, label: words(v) }));
    const add = () => {
      const label = g.label.trim();
      const wrong = !label ? "Give the goal a name." : names.includes(label) ? `There already is a goal “${label}”. Choose it from the list.` : !(g.pages.length || g.events.length) ? "Add a page or an event that reaches it." : "";
      if (wrong) return void failed("This goal isn't finished", new Error(wrong));
      this.emit("goal-new", { ...g, label });
      this.editWay(i, { success_goals: [...w.success_goals, label] });
      this.goalFor = -1;
    };
    return html`<fieldset class="m3-fieldset"><legend>New goal</legend>
      <label class="m3-field"><span>Name</span><input id="new-goal-name" .value=${g.label} maxlength="80" placeholder="Order placed" @input=${(e: Event) => set({ label: val(e) })}></label>
      <uxa-autocomplete mode="multi" .values=${g.pages} .options=${[...own(g.pages, patternWords), ...pages.filter((o) => !g.pages.includes(o.value))]} .validate=${validRegex} custom-label="Use pattern" label="Reached by a page"
        placeholder="Search pages" @change=${(e: Event) => set({ pages: list(e) })}></uxa-autocomplete>
      <uxa-autocomplete mode="multi" .values=${g.events} .options=${[...events, ...own(g.events.filter((v) => !events.some((o) => o.value === v)), eventWords)]} .validate=${validEvent} custom-label="Use event" label="Or by an event"
        placeholder="Search events, or type a name such as book_demo" @change=${(e: Event) => set({ events: [...new Set(list(e).map((v) => toSpec(v, this.cat)))] })}></uxa-autocomplete>
      <label class="m3-switch-line"><md-switch aria-label="The new goal is a key conversion" ?selected=${g.key} @change=${(e: Event) => set({ key: (e.target as HTMLElement & { selected: boolean }).selected })}></md-switch>
        <span>Key conversion: counts in the key conversion rate</span></label>
      <div class="m3-actions"><md-text-button @click=${() => { this.goalFor = -1; }}>Cancel</md-text-button><md-text-button id="use-goal" @click=${add}>Use this goal</md-text-button></div>
    </fieldset>`;
  }

  private steps(w: Way, i: number, name: string, pages: ReturnType<typeof pageOptions>) {
    const open = this.stepsOpen.includes(i), set = (steps: Step[]) => this.editWay(i, { steps });
    const step = (n: number, patch: Partial<Step>) => set(w.steps.map((x, k) => (k === n ? { ...x, ...patch } : x)));
    const move = (n: number, by: number) => { if (n + by < 0 || n + by >= w.steps.length) return; const st = [...w.steps]; const [x] = st.splice(n, 1); st.splice(n + by, 0, x); set(st); };
    const add = () => set([...w.steps, { label: "", pattern: "" }]);
    return html`<div class="m3-field" role="group" aria-label=${`Steps of ${name}`}><span>Steps in between (optional)</span>
      ${open ? html`<div class="m3-rule-table steps" role="table" aria-label="Steps">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Page</span><span role="columnheader"><span class="sr-only">Actions</span></span></div>
          ${w.steps.map((x, n) => html`<div class="m3-rule-row" role="row">
            <div role="cell"><label class="m3-field bare"><span class="sr-only">Name of step ${n + 1}</span><input .value=${x.label} maxlength="60" placeholder="Upload form" @input=${(e: Event) => step(n, { label: val(e) })}></label></div>
            <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${x.pattern} .options=${pages} .validate=${validRegex} custom-label="Use pattern"
              placeholder="Search pages" input-label=${`Page of step ${n + 1}`} @change=${(e: CustomEvent) => step(n, { pattern: e.detail as string })}></uxa-autocomplete>${matchBadge(this.cat, x.pattern)}</div>
            <span role="cell" class="m3-row-actions">
              <md-icon-button aria-label=${`Move step ${x.label || n + 1} up`} aria-disabled=${n === 0 ? "true" : "false"} @click=${() => move(n, -1)}>${icon("chevron-up")}</md-icon-button>
              <md-icon-button aria-label=${`Move step ${x.label || n + 1} down`} aria-disabled=${n === w.steps.length - 1 ? "true" : "false"} @click=${() => move(n, 1)}>${icon("chevron-down")}</md-icon-button>
              <md-icon-button aria-label=${`Remove step ${x.label || n + 1}`} @click=${() => set(w.steps.filter((_, k) => k !== n))}>${icon("close")}</md-icon-button></span></div>`)}</div>
        <div class="m3-actions"><md-text-button @click=${add}><span slot="icon">${icon("add")}</span>Add a step</md-text-button>
          <md-text-button @click=${() => { this.stepsOpen = this.stepsOpen.filter((x) => x !== i); }}>Done</md-text-button></div>`
        : html`<div class="m3-step-line">${w.steps.length ? html`<ol>${w.steps.map((x) => html`<li>${x.label || "Step without a name"}</li>`)}</ol>` : nothing}
          <md-text-button class="edit-steps" @click=${() => { this.stepsOpen = [...this.stepsOpen, i]; if (!w.steps.length) add(); }}>${w.steps.length ? "Edit steps" : "Add steps"}</md-text-button></div>`}
    </div>`;
  }

  private more(j: JobDraft) {
    const only = j.ways.length === 1 ? j.ways[0] : null, own = !!only?.id && only.label !== j.label;
    const pages = pageOptions(this.cat, true), events = eventOptions(this.cat, "spec");
    return html`<section class="m3-card"><details class="m3-expand" id="job-more">
      <summary><span>More details</span><span class="m3-hint">Type of job, exact page patterns</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
      <div class="m3-task-form">
        <div class="m3-field"><span aria-hidden="true">Type of job (optional)</span>${dimensionPicker("job-dimension", j.dimension, (v) => this.edit({ dimension: v }), "Type of job")}</div>
        ${own ? html`<label class="m3-field"><span>Name in reports</span><input .value=${only!.label} maxlength="80" @input=${(e: Event) => this.editWay(0, { label: val(e) })}></label>` : nothing}
        ${j.ways.map((w, i) => html`
          ${w.start.length ? html`<fieldset class="m3-fieldset"><legend>${j.ways.length > 1 ? `Start page patterns of ${w.label || `way ${i + 1}`}` : "Start page patterns"}</legend>
            ${w.start.map((p, n) => html`<div class="m3-field m3-ac-field"><input class="m3-mono" .value=${p} aria-label=${`Start pattern ${n + 1}`} spellcheck="false"
              @change=${(e: Event) => { const v = val(e).trim(), wrong = v ? validRegex(v) : null; if (wrong) { failed("Pattern not changed", new Error(wrong)); (e.target as HTMLInputElement).value = p; return; }
                this.editWay(i, { start: w.start.map((x, k) => (k === n ? v : x)).filter(Boolean) }); }}>${matchBadge(this.cat, p)}</div>`)}
            <p class="m3-note">Matched against the page path without the country prefix, such as /DE-en. Plain text matches anywhere; <code>^</code> matches the start.</p></fieldset>` : nothing}
          ${this.saved(w)?.success_pages?.length || this.saved(w)?.success_events?.length || w.success_pages.length || w.success_events.length ? html`<fieldset class="m3-fieldset"><legend>Also done on, without a goal</legend>
            <uxa-autocomplete mode="multi" .values=${w.success_pages} .options=${pages} .validate=${validRegex} custom-label="Use pattern" label="Pages" @change=${(e: Event) => this.editWay(i, { success_pages: list(e) })}></uxa-autocomplete>
            <uxa-autocomplete mode="multi" .values=${w.success_events} .options=${events} .validate=${validEvent} custom-label="Use event" label="Events" @change=${(e: Event) => this.editWay(i, { success_events: list(e) })}></uxa-autocomplete>
            <p class="m3-note">Create a goal with these pages and events to give them a name, then remove them here.</p></fieldset>` : nothing}`)}
      </div></details></section>`;
  }

  private async remove_() {
    if (this.job.id && !(await window.uxaUI?.confirm({ icon: "triangle-alert", title: `Remove the job “${this.job.label}”?`,
      text: "It and how it is measured are deleted when you save. Its goals stay.", confirm: "Remove" }))) return;
    this.emit("job-remove");
  }
}
customElements.define("uxa-job-form", UxaJobForm);
declare global { interface HTMLElementTagNameMap { "uxa-job-form": UxaJobForm } }
