// The editable copy of Setup › Jobs. A job holds how it is measured: one way to do it, seldom more. In the API a way
// has the id of the task it was before, so links and exports that name a task keep working.
import type { Data } from "./ui";

export interface Step { label: string; pattern: string }
export interface Way { id: string; label: string; start: string[]; success_goals: string[]; success_events: string[]; success_pages: string[]; steps: Step[] }
/** `k`: stable key, the id of a saved job or "new", "new-2" for one that isn't saved yet (also its address) */
export interface JobDraft { k: string; id: string; label: string; situation: string; motivation: string; outcome: string; dimension: string;
  importance: number | null; roles: string[]; in_file: boolean; ways: Way[] }
/** a goal created in the job form, saved together with the job */
export interface NewGoal { label: string; key: boolean; pages: string[]; events: string[] }
export interface JobsDraft { jobs: JobDraft[]; situations: Record<string, string>; new_goals: NewGoal[] }

export const NEW = /^new(-\d+)?$/;
export const emptyWay = (): Way => ({ id: "", label: "", start: [], success_goals: [], success_events: [], success_pages: [], steps: [] });
export const emptyJob = (k: string): JobDraft => ({ k, id: "", label: "", situation: "", motivation: "", outcome: "", dimension: "functional",
  importance: null, roles: [], in_file: false, ways: [emptyWay()] });

export const toWay = (w: Data): Way => ({ id: w.id, label: w.label, start: [...w.start], success_goals: [...w.success_goals],
  success_events: [...w.success_events], success_pages: [...w.success_pages], steps: w.steps.map((s: Step) => ({ label: s.label, pattern: s.pattern })) });

export const toJobs = (doc: Data): JobsDraft => ({
  jobs: (doc.jobs as Data[]).map((j) => ({ k: j.id, id: j.id, label: j.label, situation: j.situation || "", motivation: j.motivation || "", outcome: j.outcome || "",
    dimension: j.dimension || "functional", importance: j.importance ?? null, roles: [...j.roles], in_file: j.in_file,
    ways: j.ways.length ? j.ways.map(toWay) : [emptyWay()] })),
  situations: { ...(doc.situations || {}) }, new_goals: [] });

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** a new job nobody has typed into yet: it isn't a change worth saving */
export const untouched = (j: JobDraft) => !j.id && same(j, emptyJob(j.k));
export const goalsInUse = (d: JobsDraft) => d.new_goals.filter((g) => d.jobs.some((j) => j.ways.some((w) => w.success_goals.includes(g.label))));

/** Change one job. A single way keeps the name of its job, as long as both had the same. */
export function editJob(jobs: JobDraft[], k: string, patch: Partial<JobDraft>): JobDraft[] {
  return jobs.map((j) => {
    if (j.k !== k) return j;
    const next = { ...j, ...patch }, only = next.ways.length === 1 ? next.ways[0] : null;
    if (patch.label !== undefined && only && only.id && only.label === j.label) next.ways = [{ ...only, label: patch.label }];
    return next;
  });
}

/** Change one way of a job. Another job that is measured the same way (same id) shows the change too. */
export function editWay(jobs: JobDraft[], k: string, index: number, patch: Partial<Way>): JobDraft[] {
  const id = jobs.find((j) => j.k === k)?.ways[index]?.id;
  return jobs.map((j) => ({ ...j, ways: j.ways.map((w, i) => ((j.k === k && i === index) || (id && w.id === id) ? { ...w, ...patch } : w)) }));
}

/** what the server gets: every job, because a job added in the app that is left out is deleted */
export function payload(d: JobsDraft, loaded: Data): Data {
  const trim = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
  const body: Data = { jobs: d.jobs.filter((j) => !untouched(j)).map(({ k: _k, in_file: _f, ...j }) => ({ ...j, label: j.label.trim(),
    ways: j.ways.map((w) => ({ ...w, label: w.label.trim(), start: trim(w.start), success_pages: trim(w.success_pages), success_events: trim(w.success_events),
      steps: w.steps.filter((s) => s.pattern.trim()) })) })) };
  if (!same(d.situations, loaded.situations || {})) body.situations = d.situations;
  const goals = goalsInUse(d);
  if (goals.length) body.new_goals = goals;
  return body;
}
