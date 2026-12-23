// Studio › Jobs: what people come to the site to do. The list shows every job once, with its rating, the goal that
// finishes it and what was measured; a job opens in its own form (job-form.ts) at /admin/jtbd/<job id>. List and
// forms share one draft and one save, so moving between them loses nothing.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { appLink, h, icon, pageHeader, type Data } from "./ui";
import { SettingsView, failed, saveSettings, val } from "./settings-ui";
import { loadCatalog, type Catalog } from "./catalog";
import { pathFor } from "../router";
import { importanceStepper } from "./job-controls";
import { NEW, editJob, editWay, emptyJob, payload, toJobs, toWay, untouched, type JobDraft, type JobsDraft, type Way } from "./job-draft";
import "./job-form";

const TAB = "jtbd-setup";

export class UxaJtbdSetup extends SettingsView {
  static properties = { ...SettingsView.properties, cat: { state: true } };
  cat: Catalog | null = null;
  protected url = "/api/settings/jobs";

  protected async reload() {
    await super.reload();
    loadCatalog().then((c) => { this.cat = c; });
  }
  protected toDraft(s: Data): JobsDraft { return toJobs(s); }
  protected get dirty() {
    const d: JobsDraft = this.draft;
    return JSON.stringify({ ...d, new_goals: [], jobs: d.jobs.filter((j) => !untouched(j)) }) !== JSON.stringify(this.toDraft(this.loaded));
  }
  private get jobs(): JobDraft[] { return this.draft.jobs; }
  /** the job the address names: its own id, or the id of the task it was measured by (older links) */
  private get current() { return this.jobs.find((j) => j.k === this.item) || this.jobs.find((j) => j.ways.some((w) => w.id === this.item)); }

  willUpdate() {
    if (this.loaded && this.draft && NEW.test(this.item) && !this.current) this.set({ jobs: [...this.jobs, emptyJob(this.item)] });
  }

  render() {
    if (!this.loaded || !this.draft) return html`${pageHeader("Jobs")}${this.loading()}`;
    return this.item ? this.form() : this.list();
  }

  private form() {
    const j = this.current, crumbs = [{ label: "Jobs", tab: TAB }];
    if (!j) return html`${pageHeader("Job not found", undefined, undefined, undefined, { crumbs })}
      <section class="m3-card m3-banner">${icon("info")}<p>There is no job at this address. It may have been removed.
        <a class="m3-link" href=${pathFor(TAB)} @click=${appLink(TAB)}>See all jobs</a></p></section>`;
    return html`${pageHeader(j.label || "New job", undefined, undefined, undefined, { crumbs })}
      <uxa-job-form .job=${j} .doc=${this.loaded} .cat=${this.cat} .newGoals=${this.draft.new_goals}
        @job-edit=${(e: CustomEvent<Partial<JobDraft>>) => this.set({ jobs: editJob(this.jobs, j.k, e.detail) })}
        @way-edit=${(e: CustomEvent<{ index: number; patch: Partial<Way> }>) => this.set({ jobs: editWay(this.jobs, j.k, e.detail.index, e.detail.patch) })}
        @goal-new=${(e: CustomEvent) => this.set({ new_goals: [...this.draft.new_goals, e.detail] })}
        @job-remove=${() => { this.set({ jobs: this.jobs.filter((x) => x.k !== j.k) }); this.go(TAB); }}></uxa-job-form>
      ${this.saveBar(() => this.save())}`;
  }

  private list() {
    const s = this.loaded, H = h(), was = (j: JobDraft): Data => (s.jobs as Data[]).find((x) => x.id === j.id) || {};
    // the biggest opportunities first, as saved: rating a job doesn't move its row
    const rows = this.jobs.filter((j) => !untouched(j)).sort((a, b) => (b.id ? was(b).opportunity ?? 0 : -1) - (a.id ? was(a).opportunity ?? 0 : -1));
    const unrated = rows.filter((j) => j.importance == null).length, used = new Set(this.jobs.flatMap((j) => j.ways.map((w) => w.id)));
    const unused = (s.unused_ways as Data[]).filter((w) => !used.has(w.id));
    const few = (j: JobDraft) => (!j.id ? "New" : was(j).ways?.length ? `Fewer than ${s.k}` : "–");
    return html`
      ${pageHeader("Jobs", "What people come to the site to do. A job is done when they reach its goal.")}
      <section class="m3-card">
        ${rows.length ? html`<div class="m3-rate-table m3-jobs-table" role="table" aria-label="Jobs">
          <div class="m3-rate-row head" role="row"><span role="columnheader">Job</span><span role="columnheader">Importance</span>
            <span role="columnheader">Done when they reach</span><span role="columnheader" class="m3-trailing">Started</span><span role="columnheader" class="m3-trailing">Job success</span></div>
          ${rows.map((j) => {
            const goals = [...new Set(j.ways.flatMap((w) => w.success_goals))], x = was(j), name = j.label || "New job";
            const loose = j.ways.some((w) => w.success_events.length || w.success_pages.length);
            return html`<div class="m3-rate-row" role="row" id=${`job-${j.k}`}>
              <span role="cell"><a class="m3-link" href=${pathFor(TAB, j.k)} @click=${appLink(TAB, j.k)}>${name}</a></span>
              <span role="cell"><span class="m3-goal-cap" aria-hidden="true">Importance</span>${importanceStepper(j.importance, (v) => this.set({ jobs: editJob(this.jobs, j.k, { importance: v }) }), `Importance of ${name}`)}</span>
              <span role="cell"><span class="m3-goal-cap">Done when they reach: </span>${goals.join(", ")}${goals.length && loose ? ", " : ""}${loose ? "Pages or events without a goal" : !goals.length ? html`<span class="m3-hint">Not measured yet</span>` : nothing}</span>
              <span role="cell" class="m3-trailing"><span class="m3-goal-cap">Started: </span>${x.visitors == null ? few(j) : H.num(x.visitors)}</span>
              <span role="cell" class="m3-trailing"><span class="m3-goal-cap">Job success: </span>${x.success_rate == null ? "–" : H.pct(x.success_rate)}</span>
            </div>`;
          })}</div>` : html`<p class="m3-supporting">No jobs yet.</p>`}
        <div class="m3-actions"><md-text-button id="add-job" @click=${() => this.go(TAB, undefined, null, this.freeKey())}><span slot="icon">${icon("add")}</span>Add a job</md-text-button></div>
        <p class="m3-note">Importance, 1 to 10, is your team's estimate of how much a job matters to the people who do it.${unrated ? ` ${unrated} not rated yet; they count as 5.` : ""}
          Started and job success cover the last 30 days.</p>
      </section>
      ${unused.length ? html`<section class="m3-card m3-banner">${icon("info")}<p>Measured, but not part of a job:</p>
        ${unused.map((w) => html`<md-text-button aria-label=${`Make “${w.label}” a job`} @click=${() => this.adopt(w)}><span slot="icon">${icon("add")}</span>${w.label}</md-text-button>`)}</section>` : nothing}
      ${this.situations(s)}
      ${s.customised ? html`<section class="m3-card m3-banner">${icon("info")}<p>Jobs were changed in the app. The site file (<code>taxonomy.yaml</code>) still holds the originals.</p>
        <md-text-button @click=${() => this.reset()}>Reset to the site file</md-text-button></section>` : nothing}
      ${this.saveBar(() => this.save())}`;
  }

  /** "new", or "new-2" while another new job isn't saved yet; an untouched one is used again */
  private freeKey() {
    const blank = this.jobs.find(untouched);
    if (blank) return blank.k;
    let n = 1;
    while (this.jobs.some((j) => j.k === (n > 1 ? `new-${n}` : "new"))) n++;
    return n > 1 ? `new-${n}` : "new";
  }

  private adopt(w: Data) {
    const k = this.freeKey();
    this.set({ jobs: [...this.jobs.filter((j) => j.k !== k), { ...emptyJob(k), label: w.label, ways: [toWay(w)] }] });
    this.go(TAB, undefined, null, k);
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

  discard() {
    const gone = NEW.test(this.item);
    super.discard();
    if (gone) this.go(TAB);
  }

  private async save() {
    const unnamed = this.jobs.find((j) => !untouched(j) && !j.label.trim());
    if (unnamed) {
      if (this.current?.k !== unnamed.k) this.go(TAB, undefined, null, unnamed.k);
      return failed("This job isn't finished", new Error("Give the job a name."));
    }
    // new jobs come back in the order they were sent, behind the saved ones
    const fresh = this.jobs.filter((j) => !j.id && !untouched(j)), known = new Set((this.loaded.jobs as Data[]).map((j) => j.id)), open = this.item;
    if (!(await this.send(payload(this.draft, this.loaded), "Saving the jobs and rebuilding the analysis…", "Jobs saved", "Could not save the jobs"))) return;
    const added = (this.loaded.jobs as Data[]).filter((j) => !known.has(j.id)), at = fresh.findIndex((j) => j.k === open);
    if (at >= 0 && added[at] && this.item === open) {
      history.replaceState(null, "", pathFor(TAB, added[at].id));     // Back doesn't open an empty form
      this.go(TAB, undefined, null, added[at].id);
    }
  }

  private async reset() {
    if (!(await window.uxaUI?.confirm({ icon: "target", title: "Go back to the jobs from the site file?", text: "Your changes to the jobs and how they are measured are removed, and jobs you added are deleted.", confirm: "Reset" }))) return;
    await this.send({ jobs: null, situations: null }, "Resetting the jobs and rebuilding the analysis…", "Jobs reset", "Could not reset the jobs");
  }

  private async send(body: Data, busy: string, done: string, error: string): Promise<boolean> {
    try {
      this.loaded = await saveSettings(this.url, body, busy, done);
      this.draft = this.toDraft(this.loaded);
      loadCatalog().then((c) => { this.cat = c; });
      return true;
    } catch (e) { failed(error, e); return false; }
  }
}
customElements.define("uxa-jtbd-setup", UxaJtbdSetup);
