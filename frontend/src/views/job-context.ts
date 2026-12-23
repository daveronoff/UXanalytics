// The job a task page belongs to (/jobs/<id>): its statement, kind, place in the opportunity landscape and
// the other tasks that measure it. A job measured by several tasks gets a page of its own that lists them.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { DIM_COLOR, ZONE_LABEL, zoneOf } from "./jtbd-map";
import { cardHead, h, icon, raw, type Data } from "./ui";

/** The job for an id from the address: a job id, or the id of one of its tasks. */
export function findJob(data: Data, id: string): Data | undefined {
  const jobs: Data[] = data?.jobs || [];
  return jobs.find((j) => j.id === id) || jobs.find((j) => (j.task_ids || []).includes(id));
}

/** Does this id open one task's page? A job with several tasks, and no task of that id, does not. */
export function singleTaskId(data: Data, id: string, job?: Data): string | null {
  if ((data?.tasks as Data[] | undefined)?.some((t) => t.id === id)) return id;
  if (!job) return id;                       // unknown here: let the server decide
  return job.task_ids?.length === 1 ? job.task_ids[0] : null;
}

const DIM_NAME: Record<string, string> = { functional: "Functional", emotional: "Emotional", social: "Social" };

/** `noNumbers`: too few people in the chosen audience do this job, so only what it is shows, not the site's numbers */
export function jobContext(job: Data, currentTask: string | null, noNumbers = false) {
  const H = h(), zone = zoneOf(job);
  const others = ((job.tasks as Data[]) || []).filter((t) => t.id !== currentTask);
  return html`<section class="m3-card m3-job-context" style="--c:${DIM_COLOR[job.job_dimension] || "var(--series-1)"}">
    ${cardHead("target", `The job: ${job.label}`, nothing)}
    <p class="m3-job-statement">${job.job?.text} ${job.claims?.job ? raw(H.ev(job.claims.job, { compact: true })) : nothing}</p>
    <div class="m3-job-meta">
      <span class="m3-job-tag">${icon(H.DIM_ICON?.[job.job_dimension] || "wrench", "sm")}${DIM_NAME[job.job_dimension] || H.cap(job.job_dimension)}</span>
      ${noNumbers ? nothing : html`<span class="m3-job-tag zone-${zone}">${icon(zone === "underserved" ? "target" : zone === "overserved" ? "trending-down" : "circle-check", "sm")}${ZONE_LABEL[zone]}</span>`}
      <span class="m3-job-fact">Importance ${job.importance}${job.importance_source === "team" ? "" : " (default)"}</span>
      ${noNumbers ? nothing : html`<span class="m3-job-fact">Satisfaction ${job.satisfaction}</span>
      <span class="m3-job-fact">Opportunity ${Number(job.opportunity).toFixed(1)}</span>`}
    </div>
    ${noNumbers && !currentTask ? html`<p class="m3-note">Too few visitors in this audience do this job, so no numbers are shown.</p>` : nothing}
    ${others.length || (!currentTask && (job.tasks || []).length) ? html`<h3 class="m3-sub">${currentTask ? "Other tasks that measure this job" : "Tasks that measure this job"}</h3>
      <ul class="m3-job-tasks" aria-label="Tasks that measure this job">${(currentTask ? others : job.tasks as Data[]).map((t) => html`<li>
        <a class="m3-link" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${t.label}</a>
        ${noNumbers ? nothing : html`<span class="m3-hint">${H.num(t.visitors)} visitors, ${H.pct(t.success_rate)} succeed</span>`}</li>`)}</ul>` : nothing}
  </section>`;
}
