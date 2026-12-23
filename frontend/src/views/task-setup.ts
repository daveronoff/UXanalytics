// Setup › Tasks: how each task is measured. Where it starts, what counts as success (a goal from
// Setup › Goals, an event or a page), and the steps in between that the task page shows as a funnel.
// Tasks from the site file can be changed; new tasks can be added and removed again.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import "@material/web/iconbutton/icon-button.js";
import "../components/uxa-autocomplete";
import { h, icon, pageHeader, type Data } from "./ui";
import { SettingsView, failed, getJson, rebase, saveSettings, val } from "./settings-ui";
import { smooth, eventOptions, loadCatalog, matchBadge, pageOptions, validRegex, type Catalog } from "./catalog";
import { DIMENSIONS } from "./jtbd-setup-card";

interface Step { label: string; pattern: string }
interface Job { situation?: string; motivation?: string; outcome?: string; dimension?: string }
const validEvent = (v: string) => (/^[\w.\-:]{1,80}$/.test(v) ? null : "Use letters, digits, _ . - and : only.");

interface Task { id: string; label: string; start: string[]; success_goals: string[]; success_events: string[]; success_pages: string[]; steps: Step[]; in_file: boolean;
  importance: number | null; job: Job }

const list = (e: Event) => (e as CustomEvent).detail as string[];

export class UxaTaskSetup extends SettingsView {
  static properties = { ...SettingsView.properties, cat: { state: true }, jobs: { state: true }, embedded: { type: Boolean } };
  /** inside Jobs & tasks: no page header and no save bar of its own (the host saves) */
  embedded = false;
  private wasDirty = false;
  protected url = "/api/settings/tasks";
  private scrolled = "";
  cat: Catalog | null = null;
  /** jobs from Setup › Jobs, to show each task's parent job */
  jobs: Data[] = [];

  protected async reload() {
    await super.reload();
    loadCatalog().then((c) => { this.cat = c; });
    getJson("/api/settings/jtbd").then((j) => { this.jobs = j.jobs || []; }).catch(() => { this.jobs = []; });
  }

  /** the jobs changed elsewhere on the page: show their statements again, and the tasks as they are now */
  async refreshJobs() {
    const [j, fresh] = await Promise.all([getJson("/api/settings/jtbd"), getJson(this.url)]);
    this.jobs = j.jobs || [];
    this.draft = rebase(this.draft as Task[], this.toDraft(this.loaded), this.toDraft(fresh));
    this.loaded = fresh;
  }

  protected toDraft(s: Data): Task[] {
    return (s.tasks as Data[]).map((t) => ({ id: t.id, label: t.label, start: [...t.start], success_goals: [...t.success_goals],
      success_events: [...t.success_events], success_pages: [...t.success_pages], steps: t.steps.map((x: Step) => ({ ...x })), in_file: t.in_file,
      importance: t.importance ?? null, job: { ...(t.job || {}) } }));
  }
  protected set(patch: Data) { this.draft = patch; }

  updated() {
    // tell the host (Jobs & tasks) when unsaved changes appear or go, so its one save bar follows
    if (this.wasDirty !== this.hasChanges) { this.wasDirty = this.hasChanges; this.dispatchEvent(new CustomEvent("tasks-changed")); }
    if (this.item && this.loaded && this.draft && this.scrolled !== this.item) {
      this.scrolled = this.item;
      if (this.item.startsWith("new-")) { this.add(this.jobs.find((j) => j.id === this.item.slice(4))); return; }
      const el = this.querySelector(`#task-${CSS.escape(this.item)}`) as HTMLDetailsElement | null;
      if (el) { el.open = true; el.scrollIntoView({ block: "start", behavior: smooth() }); }
    }
  }

  render() {
    if (!this.loaded || !this.draft) return html`${this.embedded ? nothing : pageHeader("Tasks")}${this.loading()}`;
    const s = this.loaded, rows: Task[] = this.draft;
    return html`
      ${this.embedded ? html`<div class="m3-section-head"><h2 class="m3-section-title" id="tasks-section">Tasks and funnel steps</h2>
        <p class="m3-supporting">How each task is measured: where it starts, what counts as success, and the steps in between.</p></div>`
        : pageHeader("Tasks", "How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.")}
      <section class="m3-card m3-banner">${icon("info")}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/admin/goals" data-tab-link="goals">Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${rows.map((t, i) => this.task(t, i, s))}</div>
      <div class="m3-actions"><md-text-button @click=${() => this.add()}><span slot="icon">${icon("add")}</span>Add a task</md-text-button></div>
      ${s.customised ? html`<section class="m3-card m3-banner">${icon("info")}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : nothing}
      ${this.embedded ? nothing : this.saveBar(() => this.save())}`;
  }

  /** open one task's card and bring it into view (from a job card) */
  focusTask(id: string) {
    const el = this.querySelector(`#task-${CSS.escape(id)}`) as HTMLDetailsElement | null;
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: "start", behavior: smooth() });
    (el.querySelector("input") as HTMLInputElement | null)?.focus({ preventScroll: true });
  }

  /** a new task for a job, its statement filled in */
  addForJob(job?: Data) { this.add(job); }

  private task(t: Task, i: number, s: Data) {
    const H = h(), rows: Task[] = this.draft, seen = (s.tasks as Data[]).find((x) => x.id === t.id);
    const edit = (patch: Partial<Task>) => this.set(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    const goals: string[] = [...new Set([...(s.goals as string[]), ...t.success_goals])];
    const toggle = (g: string, on: boolean) => edit({ success_goals: on ? [...t.success_goals, g] : t.success_goals.filter((x) => x !== g) });
    const step = (j: number, patch: Partial<Step>) => edit({ steps: t.steps.map((x, k) => (k === j ? { ...x, ...patch } : x)) });
    const move = (j: number, by: number) => { if (j + by < 0 || j + by >= t.steps.length) return; const st = [...t.steps]; const [x] = st.splice(j, 1); st.splice(j + by, 0, x); edit({ steps: st }); };
    const pages = pageOptions(this.cat, true), events = eventOptions(this.cat, "spec");
    const measured = seen?.visitors != null ? `${H.num(seen.visitors)} visitors, ${H.pct(seen.success_rate)} succeed` : t.id ? `Fewer than ${s.k} visitors` : "New";
    return html`<section class="m3-card m3-task-card">
      <details class="m3-expand" id=${`task-${t.id || `new-${i}`}`} ?open=${!t.id}>
        <summary>${icon("list-checks", "sm")}<span>${t.label || "New task"}</span><span class="m3-hint">${measured}</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${t.label} placeholder="e.g. Compare two instruments" @input=${(e: Event) => edit({ label: val(e) })}></label>
          <div class="m3-field m3-ac-field">
            <uxa-autocomplete mode="multi" .values=${t.start} .options=${pages} .validate=${validRegex} custom-label="Use pattern"
              label="Start pages" placeholder="Search pages or type a pattern such as ^/support/ordering/"
              helper="The task starts on the first page of a visit that matches one of these." @change=${(e: Event) => edit({ start: list(e) })}></uxa-autocomplete>
            ${matchBadge(this.cat, t.start)}</div>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${goals.length ? html`<ul class="m3-list dense m3-check-list">${goals.map((g) => html`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${t.success_goals.includes(g)} @change=${(e: Event) => toggle(g, (e.target as HTMLInputElement).checked)}></md-checkbox>
              <span>The goal “${g}”</span></label>${(s.goals as string[]).includes(g) ? nothing : html`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>`
              : html`<p class="m3-supporting">No goals yet. Add page goals in <a href="/admin/goals" data-tab-link="goals">Goals</a>.</p>`}
            <div class="m3-field m3-ac-field">
              <uxa-autocomplete mode="multi" .values=${t.success_pages} .options=${pages} .validate=${validRegex} custom-label="Use pattern"
                label="Or a page" placeholder="purchase-order-confirmation" @change=${(e: Event) => edit({ success_pages: list(e) })}></uxa-autocomplete>
              ${matchBadge(this.cat, t.success_pages)}</div>
            <div class="m3-field">
              <uxa-autocomplete mode="multi" .values=${t.success_events} .options=${events} .validate=${validEvent} custom-label="Use event"
                label="Or an event" placeholder="conversion:po_upload, download, copy:sku"
                helper="conversion:po_upload is the analytics conversion po_upload; download is any download." @change=${(e: Event) => edit({ success_events: list(e) })}></uxa-autocomplete></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${t.steps.length ? html`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${t.steps.map((x, j) => html`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${x.label} placeholder="Upload form" @input=${(e: Event) => step(j, { label: val(e) })}></label>
                <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${x.pattern} .options=${pages} .validate=${validRegex} custom-label="Use pattern"
                  placeholder="^/support/ordering/purchase-order-upload" input-label="Address pattern" @change=${(e: CustomEvent) => step(j, { pattern: e.detail as string })}></uxa-autocomplete>
                  ${matchBadge(this.cat, x.pattern)}</div>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label=${`Move step ${x.label || j + 1} up`} aria-disabled=${j === 0 ? "true" : "false"} @click=${() => move(j, -1)}>${icon("chevron-up")}</md-icon-button>
                  <md-icon-button aria-label=${`Move step ${x.label || j + 1} down`} aria-disabled=${j === t.steps.length - 1 ? "true" : "false"} @click=${() => move(j, 1)}>${icon("chevron-down")}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${x.label || j + 1}`} @click=${() => edit({ steps: t.steps.filter((_, k) => k !== j) })}>${icon("close")}</md-icon-button></span>
              </div>`)}</div>` : html`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${() => edit({ steps: [...t.steps, { label: "", pattern: "" }] })}><span slot="icon">${icon("add")}</span>Add a step</md-text-button></div>
          </fieldset>

          ${this.jobSummary(t)}

          <div class="m3-actions">
            ${t.id && seen ? html`<md-text-button @click=${() => this.go("jobs", "all", null, t.id)}>Open the task page</md-text-button>` : nothing}
            ${t.in_file ? nothing : html`<md-text-button @click=${() => this.set(rows.filter((_, j) => j !== i))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
        </div>
      </details>
    </section>`;
  }

  /** The job behind the task, read-only: importance, dimension and the statement are edited in Setup › Jobs only. */
  private jobSummary(t: Task) {
    const H = h(), parents = t.id ? this.jobs.filter((j) => (j.task_ids || []).includes(t.id)) : [];
    const dim = (d: string) => DIMENSIONS.find(([v]) => v === d)?.[1] || "Functional";
    return html`<fieldset class="m3-fieldset"><legend>The job behind it</legend>
      ${parents.length ? parents.map((j) => html`<div class="m3-job-summary">
        <p class="m3-job-statement">${j.situation ? html`When ${j.situation}, ` : nothing}I want to ${j.motivation}${j.outcome ? html`, so I can ${j.outcome}` : nothing}.</p>
        <p class="m3-hint">${j.label} · ${dim(j.dimension)} · ${j.importance == null ? "Importance not rated (counts as 5)" : `Importance ${H.num(j.importance)} of 10`}</p>
        <a class="m3-link" href=${`/admin/jtbd/${j.id}`} data-tab-link="jtbd-setup" data-item=${j.id}>Edit this job above</a></div>`)
        : html`<p class="m3-supporting">${t.id ? "No job is measured by this task yet." : "Save the task first."} Link it to a job in the
          job cards above, where importance, dimension and the job statement are set.</p>`}
    </fieldset>`;
  }

  private add(job?: Data) {
    const fromJob = job ? { label: job.label, importance: job.importance ?? null,
      job: { situation: job.situation, motivation: job.motivation, outcome: job.outcome, dimension: job.dimension } } : {};
    this.set([...this.draft, { id: "", label: "", start: [], success_goals: [], success_events: [], success_pages: [], steps: [], in_file: false, importance: null, job: {}, ...fromJob }]);
    this.updateComplete.then(() => {
      const cards = this.querySelectorAll(".m3-task-card");
      const last = cards[cards.length - 1];
      last?.scrollIntoView({ block: "center", behavior: smooth() });
      (last?.querySelector("input") as HTMLInputElement | null)?.focus({ preventScroll: true });
    });
  }

  async save() {
    const clean = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
    const tasks = (this.draft as Task[]).map((t) => ({ id: t.id, label: t.label.trim(), start: clean(t.start), success_goals: t.success_goals,
      success_events: clean(t.success_events), success_pages: clean(t.success_pages), steps: t.steps.filter((x) => x.pattern.trim()),
      // an existing task's importance and statement belong to its job (edited above): the server keeps them
      ...(t.id ? {} : { importance: t.importance, job: t.job }) }));
    try {
      this.loaded = await saveSettings(this.url, { tasks }, "Saving the tasks and rebuilding the analysis…", "Tasks saved");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not save the tasks", e); }
  }

  private async reset() {
    if (!(await window.uxaUI?.confirm({ icon: "list-checks", title: "Go back to the tasks from the site file?", text: "Your changes to the tasks are removed, and tasks you added are deleted.", confirm: "Reset" }))) return;
    try {
      this.loaded = await saveSettings(this.url, { tasks: null }, "Resetting the tasks and rebuilding the analysis…", "Tasks reset");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not reset the tasks", e); }
  }
}
customElements.define("uxa-task-setup", UxaTaskSetup);
