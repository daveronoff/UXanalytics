// Parts of Setup › Jobs: the controls the quick-rate table, the job cards and Setup › Tasks share
// (dimension as a segmented radio group, importance as a stepper), and one job's card.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/chips/chip-set.js";
import "@material/web/chips/filter-chip.js";
import "@material/web/iconbutton/icon-button.js";
import "../components/uxa-autocomplete";
import { h, icon, type Data } from "./ui";
import { val } from "./settings-ui";

export interface JobDraft { id: string; label: string; situation: string; motivation: string; outcome: string; dimension: string;
  importance: number | null; roles: string[]; task_ids: string[]; source: string; in_file: boolean }

export const DIMENSIONS: [string, string][] = [["functional", "Functional"], ["emotional", "Emotional"], ["social", "Social"]];

/** Functional | Emotional | Social as native radios (arrow keys move between them), styled as segments. */
export function dimensionPicker(name: string, value: string, onChange: (v: string) => void, label = "Dimension") {
  return html`<fieldset class="m3-segmented"><legend class="sr-only">${label}</legend>
    ${DIMENSIONS.map(([v, l]) => html`<label class="m3-segment ${value === v ? "on" : ""}">
      <input type="radio" name=${name} .value=${v} .checked=${value === v} @change=${() => onChange(v)}>
      ${icon("check", "sm")}<span>${l}</span></label>`)}</fieldset>`;
}

/** Importance 1–10 with − / + buttons around a number field; empty means not rated (counts as 5). */
export function importanceStepper(value: number | null, onChange: (v: number | null) => void, label: string) {
  // the buttons stay focusable at the limits (aria-disabled), so keyboard focus is never dropped
  const step = (by: number) => { const next = Math.min(10, Math.max(1, (value ?? 5) + by)); if (next !== value) onChange(next); };
  const lc = label.charAt(0).toLowerCase() + label.slice(1);
  return html`<div class="m3-stepper" role="group" aria-label=${label}>
    <md-icon-button aria-label=${`Lower ${lc}`} aria-disabled=${value != null && value <= 1 ? "true" : "false"} @click=${() => step(-1)}>${icon("minus")}</md-icon-button>
    <input type="number" min="1" max="10" step="1" inputmode="numeric" aria-label=${label} placeholder="–"
      .value=${value == null ? "" : String(value)} @input=${(e: Event) => { const v = val(e); onChange(v === "" ? null : Math.min(10, Math.max(1, Math.round(Number(v))))); }}>
    <md-icon-button aria-label=${`Raise ${lc}`} aria-disabled=${value != null && value >= 10 ? "true" : "false"} @click=${() => step(1)}>${icon("add")}</md-icon-button>
    <span class="sr-only" role="status">${value == null ? "Not rated" : `Importance ${value}`}</span>
    ${value == null ? html`<span class="m3-hint">Not rated, counts as 5</span>` : nothing}
  </div>`;
}

export interface CardCtx {
  loaded: Data;
  edit: (patch: Partial<JobDraft>) => void;
  remove: () => void;
  openTask: (taskId: string) => void;
  newTask: () => void;
}

const SOURCE: Record<string, string> = { site: "From the site file", edited: "Changed in the app", custom: "Added in the app" };

export function jobCard(j: JobDraft, i: number, ctx: CardCtx) {
  const H = h(), L = ctx.loaded, seen = (L.jobs as Data[]).find((x) => x.id === j.id);
  const roles: Data[] = L.roles, tasks: Data[] = L.tasks;
  const taskOpts = tasks.map((t) => ({ value: t.id, label: t.label, keywords: t.id }));
  const label = (tid: string) => tasks.find((t) => t.id === tid)?.label || tid;
  const toggleRole = (rk: string, on: boolean) => ctx.edit({ roles: on ? [...new Set([...j.roles, rk])] : j.roles.filter((x) => x !== rk) });
  const measured = seen?.visitors != null ? `${H.num(seen.visitors)} visitors${seen.opportunity != null ? `, opportunity ${H.num(seen.opportunity)}` : ""}`
    : j.id && seen ? `Fewer than ${L.k} visitors` : "New";
  const key = j.id || `new-${i}`;
  return html`<section class="m3-card m3-task-card">
    <details class="m3-expand" id=${`job-${key}`} ?open=${!j.id}>
      <summary>${icon("target", "sm")}<span>${j.label || "New job"}</span><span class="m3-hint">${measured}</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
      <div class="m3-task-form">
        <label class="m3-field"><span>Name</span><input .value=${j.label} placeholder="Keep experiments running" @input=${(e: Event) => ctx.edit({ label: val(e) })}></label>
        <div class="m3-job-fields">
          <label class="m3-field"><span>When …</span><input .value=${j.situation} placeholder="our lab runs low on reagents" @input=${(e: Event) => ctx.edit({ situation: val(e) })}></label>
          <label class="m3-field"><span>I want to …</span><input .value=${j.motivation} placeholder="reorder what we used before" @input=${(e: Event) => ctx.edit({ motivation: val(e) })}></label>
          <label class="m3-field"><span>so I can …</span><input .value=${j.outcome} placeholder="keep experiments on schedule" @input=${(e: Event) => ctx.edit({ outcome: val(e) })}></label>
        </div>
        <div class="m3-job-rate">
          <div class="m3-field"><span aria-hidden="true">Dimension</span>${dimensionPicker(`dim-${key}`, j.dimension, (v) => ctx.edit({ dimension: v }), `Dimension of ${j.label || "this job"}`)}</div>
          <div class="m3-field"><span>Importance, 1 to 10</span>${importanceStepper(j.importance, (v) => ctx.edit({ importance: v }), `Importance of ${j.label || "this job"}`)}</div>
        </div>

        <fieldset class="m3-fieldset"><legend>Whose job it is</legend>
          <p class="m3-supporting">Personas of these roles show it as “Their own job”.</p>
          <md-chip-set aria-label="Roles">${roles.map((r) => html`<md-filter-chip label=${r.label} ?selected=${j.roles.includes(r.id)}
            @click=${() => toggleRole(r.id, !j.roles.includes(r.id))}></md-filter-chip>`)}</md-chip-set>
        </fieldset>

        <fieldset class="m3-fieldset"><legend>Tasks that measure it</legend>
          <uxa-autocomplete mode="multi" .values=${j.task_ids} .options=${taskOpts} label="Linked tasks" placeholder="Search tasks"
            .allowCustom=${false} helper="A visitor gets the job done when any linked task succeeds."
            @change=${(e: CustomEvent) => ctx.edit({ task_ids: e.detail as string[] })}></uxa-autocomplete>
          <div class="m3-actions m3-wrap">
            ${j.task_ids.map((tid) => html`<md-text-button @click=${() => ctx.openTask(tid)}><span slot="icon">${icon("open-in-new")}</span><span class="m3-ellipsis">Set up “${label(tid)}”</span></md-text-button>`)}
            <md-text-button @click=${ctx.newTask}><span slot="icon">${icon("add")}</span>Create a task for this job</md-text-button>
          </div>
        </fieldset>

        <div class="m3-actions">
          <span class="m3-hint">${SOURCE[j.source] || SOURCE.custom}</span>
          ${j.in_file ? nothing : html`<md-text-button @click=${ctx.remove}>Remove this job</md-text-button>`}
        </div>
      </div>
    </details>
  </section>`;
}
