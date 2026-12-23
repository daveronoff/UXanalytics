// Controls of Setup › Jobs that the list and the job form share: importance as a stepper, the type of job as a segmented radio group.
import { html, nothing } from "lit";
import "@material/web/iconbutton/icon-button.js";
import { icon } from "./ui";
import { val } from "./settings-ui";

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
