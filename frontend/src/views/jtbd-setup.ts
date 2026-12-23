// Studio › Jobs & tasks: the jobs to be done behind the tasks. A quick-rate table sets importance and dimension
// for every job at a glance; each job's card holds its statement (When … I want to … so I can …), whose
// job it is (roles) and the tasks that measure it. Jobs from the site file can be changed, jobs added
// in the app can be removed again. Below the jobs the tasks sit in the same page (<uxa-task-setup embedded>),
// so a job's statement, its importance and the tasks and funnel steps that measure it are kept in one flow.
// One save bar saves both.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { h, cardHead, icon, pageHeader, type Data } from "./ui";
import { smooth } from "./catalog";
import { SettingsView, failed, getJson, rebase, saveSettings, val } from "./settings-ui";
import "./task-setup";
import type { UxaTaskSetup } from "./task-setup";
import { legacy } from "../state";
import { dimensionPicker, importanceStepper, jobCard, type JobDraft } from "./jtbd-setup-card";

const SYNC = ["label", "situation", "motivation", "outcome", "dimension", "importance", "roles", "task_ids"] as const;
const same = (a: Data, b: Data) => SYNC.every((k) => JSON.stringify(a?.[k] ?? null) === JSON.stringify(b?.[k] ?? null));

export class UxaJtbdSetup extends SettingsView {
  protected url = "/api/settings/jtbd";
  private scrolled = "";

  protected toDraft(s: Data) {
    return {
      jobs: (s.jobs as Data[]).map((j): JobDraft => ({ id: j.id, label: j.label, situation: j.situation || "", motivation: j.motivation || "",
        outcome: j.outcome || "", dimension: j.dimension || "functional", importance: j.importance ?? null, roles: [...j.roles],
        task_ids: [...j.task_ids], source: j.source, in_file: j.in_file })),
      situations: { ...(s.situations || {}) },
    };
  }

  updated() {
    if (this.item && this.loaded && this.scrolled !== this.item && this.onTasksRoute) return;   // the tasks card scrolls itself
    if (this.item && this.loaded && this.scrolled !== this.item) {
      this.scrolled = this.item;
      const el = this.querySelector(`#job-${CSS.escape(this.item)}`) as HTMLDetailsElement | null;
      if (el) { el.open = true; el.scrollIntoView({ block: "start", behavior: smooth() }); }
    }
  }

  /** /admin/tasks/<task id> opens this view with the item naming a task, not a job */
  private get onTasksRoute() { return legacy()?.state().tab === "tasks-setup"; }
  private get tasksEl() { return this.querySelector("uxa-task-setup") as UxaTaskSetup | null; }
  private get anyChanges() { return this.hasChanges || !!this.tasksEl?.hasChanges; }

  private editJob(i: number, patch: Partial<JobDraft>) {
    this.set({ jobs: (this.draft.jobs as JobDraft[]).map((j, k) => (k === i ? { ...j, ...patch } : j)) });
  }

  render() {
    if (!this.loaded || !this.draft) return html`${pageHeader("Jobs & tasks")}${this.loading()}`;
    const s = this.loaded, jobs: JobDraft[] = this.draft.jobs;
    return html`
      ${pageHeader("Jobs & tasks", "The jobs people come to the site to get done, and the tasks that measure them. A job's importance and its tasks set its place in the opportunity landscape.")}
      ${this.quickRate(jobs)}
      <div class="m3-stack">${jobs.map((j, i) => jobCard(j, i, {
        loaded: s, edit: (p) => this.editJob(i, p),
        remove: () => this.set({ jobs: jobs.filter((_, k) => k !== i) }),
        openTask: (tid) => this.tasksEl?.focusTask(tid),
        newTask: () => this.tasksEl?.addForJob((this.loaded.jobs as Data[]).find((x) => x.id === j.id) || j),
      }))}</div>
      <div class="m3-actions"><md-text-button @click=${() => this.add()}><span slot="icon">${icon("add")}</span>Add a job</md-text-button></div>
      ${this.situations(s)}
      <uxa-task-setup embedded .item=${this.onTasksRoute ? this.item : ""} @tasks-changed=${() => this.requestUpdate()}></uxa-task-setup>
      ${s.customised ? html`<section class="m3-card m3-banner">${icon("info")}<p>Jobs were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : nothing}
      ${this.bar()}`;
  }

  /** the one save bar for jobs and tasks */
  private bar() {
    if (!this.anyChanges) return nothing;
    return html`<div class="m3-save-bar" role="region" aria-label="Unsaved changes">
      ${icon("info", "sm")}<span>Unsaved changes. Saving rebuilds the analysis, which takes about 30 seconds.</span>
      <md-text-button @click=${() => this.discard()}>Discard</md-text-button>
      <md-filled-button @click=${() => this.saveAll()}>Save</md-filled-button></div>`;
  }

  discard() {
    super.discard();
    this.tasksEl?.discard();
  }

  private async saveAll() {
    // tasks first: a job may link to a task, and both end in one rebuild each
    const t = this.tasksEl;
    try {
      if (t?.hasChanges) { await t.save(); await this.refresh(); await t.refreshJobs(); }
      if (this.hasChanges) { await this.save(); await t?.refreshJobs(); }
    } catch (e) { failed("Could not load the saved jobs and tasks", e); }
  }

  /** saving the tasks can rename or add jobs: take those over, or saving the jobs would undo them */
  private async refresh() {
    const fresh = await getJson(this.url), now = this.toDraft(fresh);
    this.draft = { ...this.draft, jobs: rebase(this.draft.jobs as JobDraft[], this.toDraft(this.loaded).jobs, now.jobs) };
    this.loaded = fresh;
  }

  private quickRate(jobs: JobDraft[]) {
    const H = h(), seen = (id: string) => (this.loaded.jobs as Data[]).find((x) => x.id === id);
    const unrated = jobs.filter((j) => j.importance == null).length;
    return html`<section class="m3-card">
      ${cardHead("gauge", "Rate the jobs", unrated ? html`<span class="m3-hint">${unrated} not rated yet</span>` : nothing)}
      <p class="m3-body">How much each job matters to the people who do it, and what kind of job it is. Your team's rating is an assumption until
        research confirms it; a job without a rating counts as 5.</p>
      <div class="m3-rate-table" role="table" aria-label="Rate the jobs">
        <div class="m3-rate-row head" role="row"><span role="columnheader">Job</span><span role="columnheader">Importance</span>
          <span role="columnheader">Dimension</span><span role="columnheader">Opportunity</span></div>
        ${jobs.map((j, i) => {
          const s = seen(j.id), key = j.id || `new-${i}`;
          return html`<div class="m3-rate-row" role="row">
            <span role="cell"><a class="m3-link" href=${`#job-${key}`} @click=${(e: Event) => { e.preventDefault(); this.openCard(key); }}>${j.label || "New job"}</a></span>
            <span role="cell">${importanceStepper(j.importance, (v) => this.editJob(i, { importance: v }), `Importance of ${j.label || "this job"}`)}</span>
            <span role="cell">${dimensionPicker(`rate-${key}`, j.dimension, (v) => this.editJob(i, { dimension: v }), `Dimension of ${j.label || "this job"}`)}</span>
            <span role="cell" class="m3-trailing">${s?.opportunity == null ? "–" : j.importance !== (s.importance ?? null)
              ? html`<span class="m3-stale" title="Updates when you save">${H.num(s.opportunity)}</span>` : H.num(s.opportunity)}</span>
          </div>`;
        })}
      </div>
    </section>`;
  }

  private situations(s: Data) {
    const sits: Record<string, string> = this.draft.situations, keys = Object.keys(sits);
    return html`<section class="m3-card"><details class="m3-expand">
      <summary>${icon("compass", "sm")}<span>Situations by channel (${keys.length})</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
      <p class="m3-supporting">The “When …” a persona gets when most of its visits come from one channel, such as organic search.</p>
      ${keys.length ? html`<div class="m3-stack tight">${keys.map((k) => html`<label class="m3-field"><span><code>${k}</code></span>
        <input .value=${sits[k]} @input=${(e: Event) => this.set({ situations: { ...sits, [k]: val(e) } })}></label>`)}</div>`
        : html`<p class="m3-supporting">No channel situations in ${s.customised ? "the app" : "the site file"}.</p>`}
    </details></section>`;
  }

  private openCard(key: string) {
    const el = this.querySelector(`#job-${CSS.escape(key)}`) as HTMLDetailsElement | null;
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: "start", behavior: smooth() });
    (el.querySelector("input") as HTMLInputElement | null)?.focus({ preventScroll: true });
  }

  private add() {
    const j: JobDraft = { id: "", label: "", situation: "", motivation: "", outcome: "", dimension: "functional", importance: null,
      roles: [], task_ids: [], source: "custom", in_file: false };
    this.set({ jobs: [...this.draft.jobs, j] });
    this.updateComplete.then(() => this.openCard(`new-${this.draft.jobs.length - 1}`));
  }

  private async save() {
    // send what differs from the site file: custom jobs, and site jobs that were or are now edited.
    // A custom job left out is deleted; a site job left out keeps the site file's version.
    const loaded = new Map((this.loaded.jobs as Data[]).map((j) => [j.id, j]));
    const jobs = (this.draft.jobs as JobDraft[]).filter((j) => !j.in_file || j.source !== "site" || !same(j, loaded.get(j.id)))
      .map((j) => ({ id: j.id, label: j.label.trim(), situation: j.situation, motivation: j.motivation, outcome: j.outcome,
        dimension: j.dimension, importance: j.importance, roles: j.roles, task_ids: j.task_ids }));
    const body: Data = { jobs: jobs.length || this.loaded.customised ? jobs : null };
    if (JSON.stringify(this.draft.situations) !== JSON.stringify(this.loaded.situations || {})) body.situations = this.draft.situations;
    try {
      this.loaded = await saveSettings(this.url, body, "Saving the jobs and rebuilding the analysis…", "Jobs saved");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not save the jobs", e); }
  }

  private async reset() {
    if (!(await window.uxaUI?.confirm({ icon: "target", title: "Go back to the jobs from the site file?", text: "Your changes to the jobs are removed, and jobs you added are deleted.", confirm: "Reset" }))) return;
    try {
      this.loaded = await saveSettings(this.url, { jobs: null, situations: null }, "Resetting the jobs and rebuilding the analysis…", "Jobs reset");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not reset the jobs", e); }
  }
}
customElements.define("uxa-jtbd-setup", UxaJtbdSetup);
