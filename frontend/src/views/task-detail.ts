// One task in depth (/jobs/<task id>): how it is measured, its steps as a funnel with drop-off and
// friction, the pages and routes inside it, where unsuccessful visits end, and which personas do it.
// The numbers come from /api/tasks/<id>, for all visitors or the focused persona.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/button/outlined-button.js";
import { LightView, cardHead, filterRow, h, icon, pageHeader, raw, statRow, type Data } from "./ui";
import { pathFor } from "../router";
import { legacy } from "../state";
import { getJson } from "./settings-ui";
import { findJob, jobContext, singleTaskId } from "./job-context";

const secs = (s: number | null | undefined) => (s == null ? "–" : s < 90 ? `${Math.round(s)} s` : `${(s / 60).toFixed(1)} min`);

export class UxaTaskDetail extends LightView {
  static properties = { ...LightView.properties, detail: { state: true }, error: { state: true } };
  detail: Data = null;
  error = "";
  private loadedFor = "";

  /** the job this page is about, and the one task behind it (null: a job with several tasks has no task page of its own) */
  private get ownJob() { return findJob(this.data, this.item); }
  /** a job the chosen audience doesn't do is still named and explained, without numbers */
  private get job() { return this.ownJob || findJob(legacy()?.data(), this.item); }
  private get taskId() { return singleTaskId(this.data, this.item, this.job); }

  updated() {
    const key = `${this.item}|${this.scope}|${(window.uxa as Data)?.periodQuery?.() || ""}`;
    if (key !== this.loadedFor) { this.loadedFor = key; if (this.taskId) this.load(); else this.detail = null; }
  }

  private async load() {
    const qs = [this.scope && this.scope !== "all" ? `persona=${encodeURIComponent(this.scope)}` : "",
      (window.uxa as Data)?.periodQuery?.() || ""].filter(Boolean).join("&");
    const q = qs ? `?${qs}` : "";
    try { this.detail = await getJson(`/api/tasks/${encodeURIComponent(this.taskId ?? "")}${q}`); this.error = ""; }
    catch (e) { this.detail = null; this.error = e instanceof Error ? e.message : String(e); }
  }

  render() {
    const t = (this.data?.tasks as Data[] | undefined)?.find((x) => x.id === this.item) || this.job;
    const job = this.job, ctx = job ? jobContext(job, this.taskId, !this.ownJob) : nothing;
    const label = this.detail?.label || (this.taskId ? t?.label : job?.label) || "Job";
    const back = nothing;   // the breadcrumb in the header leads back to the jobs
    const studio = this.taskId || job ? { tab: "jtbd-setup", item: job?.id || this.taskId, label: "Edit the job" } : null;
    const head = pageHeader(label, job ? undefined : t?.job?.text, undefined, filterRow(this, "jobs"),
      { crumbs: [{ label: "Jobs to be done", tab: "jobs" }], studio });
    if (!this.taskId) return html`${back}${head}${ctx}`;
    if (this.error) return html`${back}${head}<section class="m3-card m3-banner error">${icon("circle-alert")}<p>Could not load this job: ${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
    const d = this.detail;
    if (!d) return html`${back}${head}<p class="m3-supporting">Loading…</p>`;
    return html`${back}${head}${ctx}
      ${d.enough ? this.stats(d) : nothing}
      ${d.enough ? this.twoNumbers(d) : nothing}
      ${this.measured(d)}
      ${d.enough ? html`${this.funnel(d)}${this.who(d)}${this.pages(d)}${this.routes(d)}${this.exits(d)}`
        : html`<section class="m3-card m3-banner">${icon("info")}<p>Fewer than ${d.k} visitors ${this.scope !== "all" ? "in this persona " : ""}started this job,
          so no numbers are shown. Small groups could point to individual people.</p></section>`}`;
  }

  private stats(d: Data) {
    const H = h();
    return statRow([
      { icon: "users", label: "Visitors who started", value: H.num(d.visitors) },
      { icon: "circle-check", label: "Job success", value: H.pct(d.success_rate) },
      { icon: "layers", label: "Median pages", value: String(d.median_steps) },
      { icon: "clock", label: "Median time", value: secs(d.median_seconds) },
      { icon: "triangle-alert", label: "Friction per attempt", value: (d.friction_per_attempt ?? 0).toFixed(2) },
    ]);
  }

  /** why the job's success can differ from how many people reached its goal anywhere on the site */
  private twoNumbers(d: Data) {
    const H = h(), goals: string[] = d.definition.success_goals || [], other = d.other_goal_visitors;
    return html`<section class="m3-card">
      ${cardHead("info", "Job success and the goal")}
      <p class="m3-body">Job success counts only visitors who opened this job's start pages and then reached its goal${goals.length ? html` (${goals.map((g, i) => html`${i ? ", " : ""}“${g}”`)})` : nothing} in the same visit.
        A goal can also be reached without starting here, so the total for the goal on the whole site is usually higher.${other ? html` ${H.num(other)} ${other === 1 ? "visitor" : "visitors"} started this job and finished on a different goal.` : nothing}</p>
    </section>`;
  }

  private measured(d: Data) {
    const def = d.definition;
    const canEdit = !!legacy()?.can("editor");
    const goalsMissing: string[] = def.unknown_goals || [];
    return html`<section class="m3-card">
      ${cardHead("target", "How it's measured", def.source !== "site" ? html`<span class="m3-hint">Changed in Studio</span>` : nothing)}
      <ol class="m3-rules-explained">
        <li><strong>Start.</strong> ${def.text.start}</li>
        ${def.steps.length ? html`<li><strong>Steps.</strong> The pages in between, in this order:
          ${(def.steps as Data[]).map((s, i) => html`<span class="m3-step-words">${i + 1}. ${s.label}: ${s.words}</span>`)}</li>` : nothing}
        <li><strong>Success.</strong> ${def.text.success}</li>
        <li><strong>Counting.</strong> ${def.text.count}</li>
      </ol>
      ${canEdit ? html`<details class="m3-exact-rules"><summary>Exact rules (page patterns)</summary>
        <div class="m3-code-list">${(def.start as string[]).map((p) => html`<span>Start <code>${p}</code></span>`)}
          ${(def.steps as Data[]).map((s, i) => html`<span>${i + 1}. ${s.label} <code>${s.pattern}</code></span>`)}
          ${(def.success_pages as string[]).map((p) => html`<span>Success <code>${p}</code></span>`)}</div></details>` : nothing}
      ${canEdit && goalsMissing.length ? html`<p class="m3-note">${icon("info", "sm")} No such goal in Studio › Goals: ${goalsMissing.map((g) => `“${g}”`).join(", ")}.
        <a href=${pathFor("goals")} data-tab-link="goals">Add it there</a> or change the job.</p>` : nothing}
    </section>`;
  }

  private mf(d: Data, path?: string | null) {
    if (!d.mouseflow) return nothing;
    return html`<md-text-button class="m3-mf" href=${d.mouseflow} target="_blank" rel="noopener"
      title=${path ? `Opens your Mouseflow recordings. Filter them by the visited page ${path}.` : "Opens your Mouseflow recordings"}>
      <span slot="icon">${icon("scan-eye")}</span>Recordings</md-text-button>`;
  }

  private funnel(d: Data) {
    const H = h(), steps: Data[] = d.funnel;
    return html`<section class="m3-card">
      ${cardHead("route", "Steps from start to success")}
      <ol class="m3-funnel">${steps.map((s, i) => {
        const last = i === steps.length - 1;
        return html`<li class="m3-funnel-step ${last ? "success" : ""}">
          <div class="m3-funnel-head"><span class="m3-funnel-num">${last ? icon("circle-check", "sm") : i + 1}</span>
            <span class="m3-funnel-name">${s.step}</span>
            <span class="m3-trailing">${s.visitors == null ? `fewer than ${d.k}` : `${H.num(s.visitors)} visitors`}, ${H.pct(s.share)}</span></div>
          <div class="m3-funnel-bar" role="img" aria-label=${`${s.step}: ${H.pct(s.share)} of the visitors who started`}><span style="width:${Math.max(1, s.share * 100)}%"></span></div>
          ${s.struggled != null || s.signals.length ? html`<div class="m3-chips-inline">
            ${s.struggled != null ? html`<span class="m3-assist plain">${icon("triangle-alert", "sm")}${H.pct(s.struggled)} had friction here</span>` : nothing}
            ${(s.signals as Data[]).map((x) => html`<span class="m3-assist plain" data-tip=${x.label}>${icon(H.SIGNAL_ICON[x.signal] || "triangle-alert", "sm")}${H.short ? H.short(x.label) : x.label} (${x.count})</span>`)}
            ${last ? nothing : this.mf(d, s.pattern)}
          </div>` : nothing}
          ${!last && s.dropped ? html`<div class="m3-funnel-drop">${icon("log-out", "sm")}<span><strong>${H.num(s.dropped)}</strong> stopped here
            (${H.pct(s.drop_share)} of those who got this far)</span></div>` : nothing}
          ${!last && s.dropped == null ? html`<div class="m3-funnel-drop muted">Fewer than ${d.k} stopped here.</div>` : nothing}
        </li>`;
      })}</ol>
      <p class="m3-note">Each visitor counts once, at the furthest step reached in order. A visitor who succeeded counts as having passed every step.
        ${steps.length <= 2 ? html`No steps are defined yet, so the funnel only shows start and success. The pages and routes below show what people actually do${legacy()?.can("editor") ? html`; add steps in <a href=${pathFor("jtbd-setup", d.id)} data-tab-link="jtbd-setup" data-item=${d.id}>Studio › Jobs</a>` : ""}.` : nothing}</p>
    </section>`;
  }

  private who(d: Data) {
    const H = h(), u = window.uxa!, rows: Data[] = d.personas;
    return html`<section class="m3-card">
      ${cardHead("users", "Who does it")}
      ${rows.length ? html`<ul class="m3-list dense">${rows.map((r) => {
        const p = H.persona(r.id);
        return html`<li><button class="m3-list-item interactive" data-scope=${r.id} style="--gc:${H.gc(r.group || {})}">
          <span class="m3-lead">${p ? raw(u.avatar(p, 40)) : icon("user")}</span>
          <span class="m3-list-text"><span class="m3-list-headline">${r.alias}, ${r.title}</span>
            <span class="m3-list-supporting">${H.pct(r.share_of_task)} of the people doing this job · ${H.pct(r.share_of_persona)} of this persona try it
              ${r.fits_role ? html` · <span class="m3-tag">${icon("badge-check", "sm")}Their own job</span>` : nothing}</span></span>
          <span class="m3-trailing">${raw(H.statusFor(r.success_rate))}</span></button></li>`;
      })}</ul>` : html`<p class="m3-supporting">No persona has at least ${d.k} visitors doing this job.</p>`}
      ${d.no_persona ? html`<p class="m3-note">${H.num(d.no_persona)} visitors doing it belong to no persona.</p>` : nothing}
      <p class="m3-note">Counted across all visitors, also when a persona is in focus. The trailing number is each persona's success rate. Choose a persona to see the job through its eyes.</p>
    </section>`;
  }

  private pages(d: Data) {
    const H = h(), rows: Data[] = d.pages;
    if (!rows.length) return nothing;
    return html`<section class="m3-card">
      ${cardHead("file-text", "Pages people use for it")}
      <div class="m3-cols-head" aria-hidden="true"><span>Page</span><span>Visitors</span><span>Success</span><span>Friction</span></div>
      <ul class="m3-list divided">${rows.map((r) => html`<li class="m3-list-item m3-task-page">
        <div class="m3-list-text"><div class="m3-list-headline">${r.name || r.path}</div>
          <div class="m3-list-supporting">${[r.step ? (r.step === "Start" ? "Start page" : `Step: ${r.step}`) : null, r.topic].filter(Boolean).join(" · ")}${r.name && r.name !== r.path ? html` <code class="m3-path-code m3-hint">${r.path}</code>` : nothing}</div>
          ${r.signals.length ? html`<div class="m3-chips-inline">${(r.signals as Data[]).map((x) => html`<span class="m3-assist plain" data-tip=${x.label}>${icon(H.SIGNAL_ICON[x.signal] || "triangle-alert", "sm")}${H.short ? H.short(x.label) : x.label} (${x.count})</span>`)}${this.mf(d, r.path)}</div>` : nothing}</div>
        <span class="m3-metric" data-label="Visitors">${H.num(r.visitors)}</span>
        <span class="m3-metric" data-label="Success">${raw(H.statusFor(r.success_rate))}</span>
        <span class="m3-metric" data-label="Friction">${r.struggled == null ? "–" : H.pct(r.struggled)}</span>
      </li>`)}</ul>
      <p class="m3-note">Success: share of visitors on this page whose attempt succeeded. Friction: share who hit a friction signal on it. Pages with fewer than ${d.k} visitors are left out.</p>
    </section>`;
  }

  private routes(d: Data) {
    const H = h(), rows: Data[] = d.paths;
    if (!rows.length) return nothing;
    return html`<section class="m3-card">
      ${cardHead("workflow", "Most common routes")}
      <ul class="m3-list divided">${rows.map((r) => html`<li class="m3-list-item">
        <div class="m3-list-text"><div class="m3-route">${(r.pages as string[]).map((p, i) => html`${i ? icon("arrow-right", "sm") : nothing}<span>${p}</span>`)}</div>
          <div class="m3-list-supporting">${H.num(r.visitors)} visitors, ${H.pct(r.share)}</div></div>
        <span class="m3-trailing">${raw(H.statusFor(r.success_rate))}</span></li>`)}</ul>
      <p class="m3-note">Pages grouped by topic from Page mapping, from the start page to success or the end of the visit.</p>
    </section>`;
  }

  private exits(d: Data) {
    const H = h(), rows: Data[] = d.exits;
    if (!rows.length) return nothing;
    return html`<section class="m3-card">
      ${cardHead("log-out", "Where unsuccessful visits ended")}
      <ul class="m3-list dense">${rows.map((r) => html`<li class="m3-list-item">
        <span class="m3-lead">${icon("log-out", "sm")}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${r.name || r.path}</div>${r.name && r.name !== r.path ? html`<div class="m3-list-supporting"><code class="m3-path-code">${r.path}</code></div>` : nothing}</div>
        <span class="m3-trailing m3-row-actions">${H.num(r.visitors)} visitors${this.mf(d, r.path)}</span></li>`)}</ul>
    </section>`;
  }
}
customElements.define("uxa-task-detail", UxaTaskDetail);
