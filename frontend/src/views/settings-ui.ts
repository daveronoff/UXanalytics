// Shared parts of the Setup pages (Jobs, Goals, Page mapping, Tasks): loading and saving a settings document,
// the bar with Save / Discard that appears once something changed, and the warning before unsaved changes are lost.
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import { legacy } from "../state";
import { getJson, send } from "../api";
import { LightView, icon, type Data } from "./ui";

export { getJson, send };

/** PUT the changes, then rebuild the analysis so every page uses them. Returns the new settings. */
export async function saveSettings(url: string, body: Data, busyText: string, done: string): Promise<Data> {
  const fresh = await send("PUT", url, body);
  await legacy()?.refresh(busyText);
  window.uxaUI?.snackbar(done);
  return fresh;
}

export const failed = (title: string, err: unknown) => window.uxaUI?.alert(title, err instanceof Error ? err.message : String(err));

declare global { interface Window { uxaConfirmLeave?: () => Promise<boolean> } }

/** Views of the admin area that hold unsaved changes: the settings pages and the forms of Users, Sites, Alerts, Releases. */
export interface Guarded extends HTMLElement { hasChanges: boolean }
const open = new Set<Guarded>();
const unsaved = () => [...open].some((v) => v.isConnected && v.hasChanges);
/** Warn before the page is left with unsaved changes. Call in connectedCallback; call the result in disconnectedCallback. */
export function guard(view: Guarded): () => void { open.add(view); return () => { open.delete(view); }; }

/** Ask before leaving a Setup page with unsaved changes; the app calls this before it navigates. */
window.uxaConfirmLeave = async () => !unsaved() || !!(await window.uxaUI?.confirm({ icon: "triangle-alert", title: "Leave without saving?",
  text: "Your changes on this page aren't saved yet. If you leave now, they are lost.", confirm: "Leave without saving" }));
// closing the tab or reloading: the browser shows its own question
window.addEventListener("beforeunload", (e) => { if (unsaved()) { e.preventDefault(); e.returnValue = ""; } });

/** A view that loads its own settings document and keeps an editable draft of it. */
export class SettingsView extends LightView {
  static properties = { ...LightView.properties, loaded: { state: true }, draft: { state: true }, error: { state: true } };
  loaded: Data = null;
  draft: Data = null;
  error = "";
  protected url = "";

  private release?: () => void;
  connectedCallback() { super.connectedCallback(); this.release = guard(this); this.reload(); }
  disconnectedCallback() { super.disconnectedCallback(); this.release?.(); }
  get hasChanges() { return !!(this.loaded && this.draft) && this.dirty; }
  protected async reload() {
    try { this.loaded = await getJson(this.url); this.draft = this.toDraft(this.loaded); this.error = ""; }
    catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }
  /** throw the unsaved changes away */
  discard() { this.draft = this.toDraft(this.loaded); }
  /** the editable part of the loaded document */
  protected toDraft(_loaded: Data): Data { return {}; }
  protected get dirty() { return JSON.stringify(this.draft) !== JSON.stringify(this.toDraft(this.loaded)); }
  protected set(patch: Data) { this.draft = { ...this.draft, ...patch }; }

  /** Save / Discard, shown while there are unsaved changes; sticks to the bottom of the window. */
  protected saveBar(save: () => void) {
    return this.dirty ? html`<div class="m3-save-bar" role="region" aria-label="Unsaved changes">
      ${icon("info", "sm")}<span>Unsaved changes. Saving rebuilds the analysis, which takes about 30 seconds.</span>
      <md-text-button @click=${() => this.discard()}>Discard</md-text-button>
      <md-filled-button @click=${save}>Save</md-filled-button></div>` : nothing;
  }

  protected loading() {
    return this.error ? html`<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.reload()}>Try again</md-text-button></section>`
      : html`<p class="m3-supporting">Loading…</p>`;
  }
}

/** Move unsaved edits onto a newer version of the same list (matched by id): a field the user changed keeps the edit,
 *  every other field takes the newer value. Items added on the server appear, items the user removed stay removed. */
export function rebase<T extends { id: string }>(draft: T[], before: T[], fresh: T[]): T[] {
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const mine = new Map(draft.map((x) => [x.id, x])), old = new Map(before.map((x) => [x.id, x]));
  const kept = fresh.filter((f) => mine.has(f.id) || !old.has(f.id)).map((f) => {
    const d = mine.get(f.id), o = old.get(f.id);
    if (!d || !o) return d || f;
    return Object.fromEntries(Object.entries(f).map(([k, v]) => {
      const edited = (d as Data)[k];
      return [k, eq(edited, (o as Data)[k]) ? v : edited];
    })) as T;
  });
  return [...kept, ...draft.filter((x) => !x.id)];
}

/** value of an input event */
export const val = (e: Event) => (e.target as HTMLInputElement).value;
