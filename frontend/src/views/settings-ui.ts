// Shared parts of the Setup pages (Goals, Page mapping): loading and saving a settings document,
// and the bar with Save / Discard that appears once something changed.
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import { legacy } from "../legacy";
import { LightView, icon, type Data } from "./ui";

export async function getJson(url: string): Promise<Data> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Something went wrong on the server (${r.status}). Try again`);
  return r.json();
}

/** PUT the changes, then rebuild the analysis so every page uses them. Returns the new settings. */
export async function saveSettings(url: string, body: Data, busyText: string, done: string): Promise<Data> {
  const r = await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) {
    let msg = `Something went wrong on the server (${r.status}). Try again`;
    try { msg = (await r.json()).detail || msg; } catch { /* not JSON */ }
    throw new Error(msg);
  }
  const fresh = await r.json();
  await legacy()?.refresh(busyText);
  window.uxaUI?.snackbar(done);
  return fresh;
}

export const failed = (title: string, err: unknown) => window.uxaUI?.alert(title, err instanceof Error ? err.message : String(err));

/** A view that loads its own settings document and keeps an editable draft of it. */
export class SettingsView extends LightView {
  static properties = { ...LightView.properties, loaded: { state: true }, draft: { state: true }, error: { state: true } };
  loaded: Data = null;
  draft: Data = null;
  error = "";
  protected url = "";

  connectedCallback() { super.connectedCallback(); this.reload(); }
  protected async reload() {
    try { this.loaded = await getJson(this.url); this.draft = this.toDraft(this.loaded); this.error = ""; }
    catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }
  /** the editable part of the loaded document */
  protected toDraft(_loaded: Data): Data { return {}; }
  protected get dirty() { return JSON.stringify(this.draft) !== JSON.stringify(this.toDraft(this.loaded)); }
  protected set(patch: Data) { this.draft = { ...this.draft, ...patch }; }

  /** Save / Discard, shown while there are unsaved changes; sticks to the bottom of the window. */
  protected saveBar(save: () => void) {
    return this.dirty ? html`<div class="m3-save-bar" role="region" aria-label="Unsaved changes">
      ${icon("info", "sm")}<span>Unsaved changes. Saving rebuilds the analysis, which takes about 30 seconds.</span>
      <md-text-button @click=${() => { this.draft = this.toDraft(this.loaded); }}>Discard</md-text-button>
      <md-filled-button @click=${save}>Save</md-filled-button></div>` : nothing;
  }

  protected loading() {
    return this.error ? html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.reload()}>Try again</md-text-button></section>`
      : html`<p class="m3-supporting">Loading…</p>`;
  }
}

/** value of an input event */
export const val = (e: Event) => (e.target as HTMLInputElement).value;
