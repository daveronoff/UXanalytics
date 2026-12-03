// Setup › Tasks: how each task is measured. Where it starts, what counts as success (a goal from
// Setup › Goals, an event or a page), and the steps in between that the task page shows as a funnel.
// Tasks from the site file can be changed; new tasks can be added and removed again.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import "@material/web/iconbutton/icon-button.js";
import { h, icon, pageHeader, type Data } from "./ui";
import { SettingsView, failed, saveSettings, val } from "./settings-ui";

interface Step { label: string; pattern: string }
interface Job { situation?: string; motivation?: string; outcome?: string; dimension?: string }
interface Task { id: string; label: string; start: string[]; success_goals: string[]; success_events: string[]; success_pages: string[]; steps: Step[]; in_file: boolean;
  importance: number | null; job: Job }

const keepLines = (e: Event) => val(e).split("\n");   // while typing: keep empty lines, trim on save

export class UxaTaskSetup extends SettingsView {
  protected url = "/api/settings/tasks";
  private scrolled = "";

  protected toDraft(s: Data): Task[] {
    return (s.tasks as Data[]).map((t) => ({ id: t.id, label: t.label, start: [...t.start], success_goals: [...t.success_goals],
      success_events: [...t.success_events], success_pages: [...t.success_pages], steps: t.steps.map((x: Step) => ({ ...x })), in_file: t.in_file,
      importance: t.importance ?? null, job: { ...(t.job || {}) } }));
  }
  protected set(patch: Data) { this.draft = patch; }

  updated() {
    if (this.item && this.loaded && this.scrolled !== this.item) {
      this.scrolled = this.item;
      const el = this.querySelector(`#task-${CSS.escape(this.item)}`) as HTMLDetailsElement | null;
      if (el) { el.open = true; el.scrollIntoView({ block: "start", behavior: "smooth" }); }
    }
  }

  render() {
    if (!this.loaded || !this.draft) return html`${pageHeader("Tasks")}${this.loading()}`;
    const s = this.loaded, rows: Task[] = this.draft;
    return html`
      ${pageHeader("Tasks", "How each task is measured: where it starts, what counts as success, and the steps in between. Jobs to be done, the personas and the task pages all use these rules.")}
      <section class="m3-card m3-banner">${icon("info")}<p>A task starts on the first page of a visit that matches a start pattern. It succeeds when the
        <strong>same visit</strong> reaches one of its goals, events or success pages. Goals come from <a href="/goals" data-tab-link="goals">Setup › Goals</a>,
        so a page goal such as an order confirmation also works with Mouseflow alone.</p></section>
      <div class="m3-stack">${rows.map((t, i) => this.task(t, i, s))}</div>
      <div class="m3-actions"><md-text-button @click=${() => this.add()}><span slot="icon">${icon("add")}</span>Add a task</md-text-button></div>
      ${s.customised ? html`<section class="m3-card m3-banner">${icon("info")}<p>Tasks were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : nothing}
      ${this.saveBar(() => this.save())}`;
  }

  private task(t: Task, i: number, s: Data) {
    const H = h(), rows: Task[] = this.draft, seen = (s.tasks as Data[]).find((x) => x.id === t.id);
    const edit = (patch: Partial<Task>) => this.set(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    const goals: string[] = [...new Set([...(s.goals as string[]), ...t.success_goals])];
    const toggle = (g: string, on: boolean) => edit({ success_goals: on ? [...t.success_goals, g] : t.success_goals.filter((x) => x !== g) });
    const step = (j: number, patch: Partial<Step>) => edit({ steps: t.steps.map((x, k) => (k === j ? { ...x, ...patch } : x)) });
    const move = (j: number, by: number) => { const st = [...t.steps]; const [x] = st.splice(j, 1); st.splice(j + by, 0, x); edit({ steps: st }); };
    const measured = seen?.visitors != null ? `${H.num(seen.visitors)} visitors, ${H.pct(seen.success_rate)} succeed` : t.id ? `Fewer than ${s.k} visitors` : "New";
    return html`<section class="m3-card m3-task-card">
      <details class="m3-expand" id=${`task-${t.id || `new-${i}`}`} ?open=${!t.id}>
        <summary>${icon("list-checks", "sm")}<span>${t.label || "New task"}</span><span class="m3-hint">${measured}</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
        <div class="m3-task-form">
          <label class="m3-field"><span>Name</span><input .value=${t.label} placeholder="Order through procurement" @input=${(e: Event) => edit({ label: val(e) })}></label>
          <label class="m3-field"><span>Start pages, one pattern per line</span>
            <textarea rows="2" spellcheck="false" .value=${t.start.join("\n")} placeholder="^/support/ordering/purchase-order-upload" @input=${(e: Event) => edit({ start: keepLines(e) })}></textarea>
            <small>The task starts on the first page of a visit that matches one of these.</small></label>

          <fieldset class="m3-fieldset"><legend>Succeeds when the same visit reaches</legend>
            ${goals.length ? html`<ul class="m3-list dense m3-check-list">${goals.map((g) => html`<li class="m3-list-item"><label class="m3-check-row">
              <md-checkbox touch-target="wrapper" ?checked=${t.success_goals.includes(g)} @change=${(e: Event) => toggle(g, (e.target as HTMLInputElement).checked)}></md-checkbox>
              <span>The goal “${g}”</span></label>${(s.goals as string[]).includes(g) ? nothing : html`<span class="m3-trailing">Not in Setup › Goals</span>`}</li>`)}</ul>`
              : html`<p class="m3-supporting">No goals yet. Add page goals in <a href="/goals" data-tab-link="goals">Setup › Goals</a>.</p>`}
            <label class="m3-field"><span>Or a page, one pattern per line</span>
              <textarea rows="1" spellcheck="false" .value=${t.success_pages.join("\n")} placeholder="purchase-order-confirmation" @input=${(e: Event) => edit({ success_pages: keepLines(e) })}></textarea></label>
            <label class="m3-field"><span>Or an event, one per line</span>
              <textarea rows="1" spellcheck="false" .value=${t.success_events.join("\n")} placeholder="conversion:po_upload" @input=${(e: Event) => edit({ success_events: keepLines(e) })}></textarea>
              <small><code>conversion:po_upload</code> is the analytics conversion po_upload; <code>download</code> is any download.</small></label>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>Steps in between (optional, in order)</legend>
            ${t.steps.length ? html`<div class="m3-rule-table steps" role="table" aria-label="Steps">
              <div class="m3-rule-row head" role="row"><span role="columnheader">Step name</span><span role="columnheader">Address pattern</span><span></span></div>
              ${t.steps.map((x, j) => html`<div class="m3-rule-row" role="row">
                <label class="m3-field bare" role="cell"><span class="sr-only">Step name</span><input .value=${x.label} placeholder="Upload form" @input=${(e: Event) => step(j, { label: val(e) })}></label>
                <label class="m3-field bare" role="cell"><span class="sr-only">Address pattern</span><input .value=${x.pattern} spellcheck="false" placeholder="^/support/ordering/purchase-order-upload" @input=${(e: Event) => step(j, { pattern: val(e) })}></label>
                <span role="cell" class="m3-row-actions">
                  <md-icon-button aria-label="Move up" ?disabled=${j === 0} @click=${() => move(j, -1)}>${icon("chevron-up")}</md-icon-button>
                  <md-icon-button aria-label="Move down" ?disabled=${j === t.steps.length - 1} @click=${() => move(j, 1)}>${icon("chevron-down")}</md-icon-button>
                  <md-icon-button aria-label=${`Remove step ${x.label || j + 1}`} @click=${() => edit({ steps: t.steps.filter((_, k) => k !== j) })}>${icon("close")}</md-icon-button></span>
              </div>`)}</div>` : html`<p class="m3-supporting">No steps. The task page then shows only start and success, plus the routes people actually take.</p>`}
            <div class="m3-actions"><md-text-button @click=${() => edit({ steps: [...t.steps, { label: "", pattern: "" }] })}><span slot="icon">${icon("add")}</span>Add a step</md-text-button></div>
          </fieldset>

          <fieldset class="m3-fieldset"><legend>The job behind it</legend>
            <label class="m3-field"><span>How much it matters to the people who do it, 1 to 10</span>
              <input type="number" min="1" max="10" step="1" inputmode="numeric" .value=${t.importance == null ? "" : String(t.importance)} placeholder="Not rated (counts as 5)"
                @input=${(e: Event) => edit({ importance: val(e) === "" ? null : Number(val(e)) })}>
              <small>Your team's rating, an assumption until people confirm it. It sets the job's importance in the opportunity landscape; how many people try it does not.</small></label>
            <div class="m3-job-fields">
              <label class="m3-field"><span>When …</span><input .value=${t.job.situation || ""} placeholder="a lab has asked me to buy products"
                @input=${(e: Event) => edit({ job: { ...t.job, situation: val(e) } })}></label>
              <label class="m3-field"><span>I want to …</span><input .value=${t.job.motivation || ""} placeholder="place orders through our purchasing system"
                @input=${(e: Event) => edit({ job: { ...t.job, motivation: val(e) } })}></label>
              <label class="m3-field"><span>so I can …</span><input .value=${t.job.outcome || ""} placeholder="stay compliant with our procurement rules"
                @input=${(e: Event) => edit({ job: { ...t.job, outcome: val(e) } })}></label>
            </div>
          </fieldset>

          <div class="m3-actions">
            ${t.id && seen ? html`<md-text-button @click=${() => this.go("jobs", "all", null, t.id)}>Open the task page</md-text-button>` : nothing}
            ${t.in_file ? nothing : html`<md-text-button @click=${() => this.set(rows.filter((_, j) => j !== i))}>Remove this task</md-text-button>`}
          </div>
          <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). Plain text matches anywhere; <code>^</code> matches the start.</p>
        </div>
      </details>
    </section>`;
  }

  private add() {
    this.set([...this.draft, { id: "", label: "", start: [], success_goals: [], success_events: [], success_pages: [], steps: [], in_file: false, importance: null, job: {} }]);
    this.updateComplete.then(() => {
      const cards = this.querySelectorAll(".m3-task-card");
      const last = cards[cards.length - 1];
      last?.scrollIntoView({ block: "center", behavior: "smooth" });
      (last?.querySelector("input") as HTMLInputElement | null)?.focus({ preventScroll: true });
    });
  }

  private async save() {
    const clean = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
    const tasks = (this.draft as Task[]).map((t) => ({ id: t.id, label: t.label.trim(), start: clean(t.start), success_goals: t.success_goals,
      success_events: clean(t.success_events), success_pages: clean(t.success_pages), steps: t.steps.filter((x) => x.pattern.trim()),
      importance: t.importance, job: t.job }));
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
