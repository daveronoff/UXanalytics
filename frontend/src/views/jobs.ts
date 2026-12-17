// Jobs to be done: the opportunity landscape, then every job as a list item with its numbers.
// M3 has no data table, so the old table becomes a list: headline, supporting text, metric columns.
import { html, nothing } from "lit";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, raw, type Data } from "./ui";
import { legacy } from "../legacy";
import { DIM_COLOR, ZONE_LABEL, jtbdMap, zoneOf } from "./jtbd-map";
import "./task-detail";

export class UxaJobs extends LightView {
  static properties = { ...LightView.properties, hl: { state: true } };
  hl: string | null = null;

  render() {
    const d = this.data;
    if (!d) return nothing;
    if (this.item) return html`<uxa-task-detail .data=${d} .scope=${this.scope} .item=${this.item}></uxa-task-detail>`;
    // jobs (a job can be measured by several tasks); sites without jobs in the data fall back to their tasks
    const H = h(), jobs: Data[] = d.jobs ?? d.tasks, c0 = jobs[0] && jobs[0].claims;
    const tch = Object.fromEntries(d.trends.tasks.map((t: Data) => [t.id, t]));
    const unrated = jobs.filter((t: Data) => t.importance_source !== "team");
    const canEdit = !!legacy()?.can("editor");
    return html`
      ${pageHeader("Jobs to be done", `${periodLine(d, false)}. Choose a job to see its steps, how it is measured and who does it.`, exportMenu(this, "jobs"), filterRow(this, "jobs"))}
      ${unrated.length ? html`<section class="m3-card m3-banner">${icon("info")}<p>${unrated.length === jobs.length ? "No job has" : `${unrated.length} of ${jobs.length} jobs have`} an importance
        rating yet, so they sit in the middle of the scale.${canEdit ? " Rate them in Setup › Jobs." : " An editor can rate them in Setup."}</p>
        ${canEdit ? html`<md-text-button @click=${() => this.go("jtbd-setup", "all")}>Rate the jobs</md-text-button>` : nothing}</section>` : nothing}
      <section class="m3-card">${cardHead("chart-line", "Opportunity landscape", html`${c0 ? raw(H.ev(c0.importance)) : nothing}`)}
        ${jtbdMap(jobs, this.hl, (id) => { this.hl = id; })}
        <p class="m3-note"><strong>Opportunity = importance + max(importance − satisfaction, 0).</strong>
          Importance: how much the job matters to the people who do it, rated 1 to 10 by your team in Setup › Jobs (an assumption until a survey confirms it).
          Satisfaction: observed task success in this period, 0 to 10. How many people try a job doesn't change its importance; it shows as the bubble size.
          Underserved: opportunity above 10. Overserved: satisfaction above importance.</p></section>
      <section class="m3-card">${cardHead("list-checks", "Jobs, most opportunity first", c0 ? raw(H.ev(c0.success, { compact: true })) : nothing)}
        <div class="m3-cols-head" aria-hidden="true"><span>Job</span><span>Visitors</span><span>Success</span><span>Change</span><span>Opportunity</span></div>
        <ul class="m3-list divided">${jobs.map((t: Data, i: number) => html`<li class="m3-list-item m3-job ${this.hl === t.id ? "hl" : ""}"
          @pointerenter=${() => { this.hl = t.id; }} @pointerleave=${() => { this.hl = null; }}>
          <span class="m3-lead jt-num" style="--c:${DIM_COLOR[t.job_dimension] || "var(--series-1)"}" aria-label=${`Rank ${i + 1}`}>${i + 1}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline"><a class="m3-link" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${t.label}</a></div>
            <div class="m3-list-supporting">${t.job.text} ${raw(H.ev(t.claims.job, { compact: true }))}</div>
            ${(t.tasks?.length ?? 0) > 1 ? html`<ul class="m3-job-tasks" aria-label=${`Tasks that measure ${t.label}`}>${(t.tasks as Data[]).map((x) => html`<li>
              <a class="m3-link" href=${`/jobs/${x.id}`} data-tab-link="jobs" data-item=${x.id}>${x.label}</a>
              <span class="m3-hint">${H.num(x.visitors)} visitors, ${H.pct(x.success_rate)} succeed</span></li>`)}</ul>` : nothing}
            <div class="m3-job-meta">
              <span class="m3-job-tag">${icon(H.DIM_ICON[t.job_dimension] || "wrench", "sm")}${H.cap(t.job_dimension)}</span>
              <span class="m3-job-tag zone-${zoneOf(t)}">${icon(zoneOf(t) === "underserved" ? "target" : zoneOf(t) === "overserved" ? "trending-down" : "circle-check", "sm")}${ZONE_LABEL[zoneOf(t)]}</span>
              ${t.success_drivers.length ? html`<span class="m3-job-fact" data-tip=${`Success more likely after: ${t.success_drivers.map((s: Data) => s.topic).join(", ")}`}>Success after <b>${t.success_drivers[0].topic}</b>${t.success_drivers.length > 1 ? ` +${t.success_drivers.length - 1}` : ""}</span>` : nothing}
              ${t.top_exit_pages.length ? html`<span class="m3-job-fact" data-tip=${`Most leave from: ${t.top_exit_pages.slice(0, 3).map((s: Data) => `${s.name || s.url} (${s.url})`).join(", ")}`}>Top exit: <b>${t.top_exit_pages[0].name || t.top_exit_pages[0].url}</b></span>` : nothing}
              ${t.failing_visitors ? html`<span class="m3-job-fact" data-tip="Visitors who started the job and didn't succeed in this period.">${H.num(t.failing_visitors)} didn't succeed</span>` : nothing}
              <span class="m3-job-fact" data-tip=${t.importance_source === "team" ? "Importance rated by your team in Setup › Jobs" : "Not rated yet: counts as 5 of 10"}>Importance ${t.importance}${t.importance_source === "team" ? "" : " (default)"}</span>
            </div>
          </div>
          <span class="m3-metric" data-label="Visitors">${H.num(t.visitors)}</span>
          <span class="m3-metric" data-label="Success">${raw(H.statusFor(t.success_rate))}</span>
          <span class="m3-metric" data-label="Change">${tch[t.id] ? raw(H.delta(tch[t.id].change_points, true, { points: true })) : "–"}</span>
          <span class="m3-metric strong" data-label="Opportunity">${Number(t.opportunity).toFixed(1)}</span>
        </li>`)}</ul></section>`;
  }
}
customElements.define("uxa-jobs", UxaJobs);
