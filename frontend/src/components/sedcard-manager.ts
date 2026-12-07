// Viewer and editor for uploaded team persona sedcards (GET/PUT /api/persona-cards).
// Opens as a spacious Material 3 list-detail dialog from Connectors or Personas.
// Preserves all extra/custom fields on uploaded cards (such as segment, quote, tags, obstacles, etc.).
import { LitElement, html, nothing } from "lit";
import "@material/web/dialog/dialog.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import { legacy } from "../legacy";
import { h, icon, type Data } from "../views/ui";
import { fitPct, fitStrength } from "../views/fit";
import { failed, getJson, val } from "../views/settings-ui";

export type Sedcard = Record<string, unknown>;

const CORE_KEYS = new Set([
  "name", "title", "role", "description", "goals", "key_pages", "channels", "devices", "age", "gender",
]);

function cloneCards(cards: Sedcard[]): Sedcard[] {
  return JSON.parse(JSON.stringify(cards || []));
}

function asStr(v: unknown): string {
  return v == null ? "" : String(v);
}

function asList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x));
  if (typeof v === "string" && v.trim()) return [v.trim()];
  return [];
}

function niceLabel(key: string): string {
  const spaced = key.replace(/_/g, " ").trim();
  return spaced ? spaced[0].toUpperCase() + spaced.slice(1) : key;
}

function cardIndexFromId(cardId?: string | number | null): number {
  if (typeof cardId === "number") return cardId;
  if (!cardId) return 0;
  const m = String(cardId).match(/^team_(\d+)$/);
  return m ? Number(m[1]) : 0;
}

/** Normalize a draft card before saving: trim strings, drop empty lines, keep unknown fields intact. */
function normalizeCard(c: Sedcard): Sedcard {
  const out: Sedcard = {};
  for (const [k, v] of Object.entries(c)) {
    if (k === "goals" || k === "key_pages" || k === "channels" || k === "devices") {
      const list = Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
      if (list.length) out[k] = list;
    } else if (CORE_KEYS.has(k)) {
      const s = asStr(v).trim();
      if (s) out[k] = s;
    } else if (Array.isArray(v) && v.every((x) => typeof x === "string")) {
      const list = v.map((x) => x.trim()).filter(Boolean);
      if (list.length) out[k] = list;
    } else if (typeof v === "string") {
      const s = v.trim();
      if (s) out[k] = s;
    } else if (v !== undefined && v !== null) {
      out[k] = v;
    }
  }
  return out;
}

export class UxaSedcardManager extends LitElement {
  static properties = {
    open: { state: true },
    loading: { state: true },
    saving: { state: true },
    error: { state: true },
    original: { state: true },
    cards: { state: true },
    selected: { state: true },
    editing: { state: true },
    filter: { state: true },
  };

  open = false;
  loading = false;
  saving = false;
  error = "";
  original: Sedcard[] = [];
  cards: Sedcard[] = [];
  selected = 0;
  editing = false;
  filter = "";

  createRenderRoot() { return this; }

  private get canEdit(): boolean {
    return legacy()?.can("editor") ?? true;
  }

  private get dirty(): boolean {
    return JSON.stringify(this.cards.map(normalizeCard)) !== JSON.stringify(this.original.map(normalizeCard));
  }

  /** Open the dialog, loading the latest uploaded cards from the server. */
  async show(opts?: { cardId?: string | number; edit?: boolean }) {
    this.open = true;
    this.loading = true;
    this.error = "";
    this.filter = "";
    this.editing = Boolean(opts?.edit && this.canEdit);
    await this.updateComplete;
    const dlg = this.querySelector<MdDialog>("md-dialog");
    if (dlg) dlg.open = true;
    try {
      const list = (await getJson("/api/persona-cards")) as Sedcard[];
      this.original = cloneCards(list);
      this.cards = cloneCards(list);
      const idx = cardIndexFromId(opts?.cardId);
      this.selected = idx >= 0 && idx < this.cards.length ? idx : 0;
      if (!this.cards.length && this.canEdit) {
        this.addCard();
      }
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.loading = false;
    }
  }

  private async closeDialog(force = false) {
    if (!force && this.dirty && window.uxaUI) {
      const ok = await window.uxaUI.confirm({
        icon: "id-card",
        title: "Discard unsaved changes?",
        text: "You edited your persona sedcards without saving. Close anyway?",
        confirm: "Discard",
      });
      if (!ok) return;
    }
    const dlg = this.querySelector<MdDialog>("md-dialog");
    if (dlg) dlg.open = false;
    this.open = false;
    this.editing = false;
  }

  private onDialogClosed() {
    this.open = false;
    this.editing = false;
  }

  private matchInfo(index: number): { matched?: Data; persona?: Data; unmatched?: Data } {
    const data = legacy()?.data() as Data;
    const cr = data?.cards;
    if (!cr) return {};
    const cid = `team_${index}`;
    const m = (cr.matched || []).find((x: Data) => x.card_id === cid);
    if (m) return { matched: m, persona: h().persona(m.persona) };
    const u = (cr.unmatched || []).find((x: Data) => x.card_id === cid);
    if (u) return { unmatched: u };
    return {};
  }

  private patchSelected(patch: Sedcard) {
    this.cards = this.cards.map((c, i) => (i === this.selected ? { ...c, ...patch } : c));
  }

  private addCard() {
    if (this.cards.length >= 30) {
      window.uxaUI?.snackbar("You can store up to 30 persona sedcards.");
      return;
    }
    const blank: Sedcard = {
      name: "",
      title: "",
      role: "",
      description: "",
      goals: [],
      key_pages: [],
      channels: [],
      devices: [],
    };
    this.cards = [...this.cards, blank];
    this.selected = this.cards.length - 1;
    this.editing = true;
  }

  private deleteSelected() {
    const next = this.cards.filter((_, i) => i !== this.selected);
    this.cards = next;
    this.selected = Math.max(0, Math.min(this.selected, next.length - 1));
    if (!next.length) this.editing = false;
  }

  private downloadJson() {
    const payload = { personas: this.cards.map(normalizeCard) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: "persona-sedcards.json" });
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  private async save() {
    const cleaned = this.cards.map(normalizeCard);
    for (let i = 0; i < cleaned.length; i++) {
      if (!asStr(cleaned[i].name).trim() && !asStr(cleaned[i].title).trim()) {
        this.selected = i;
        this.editing = true;
        window.uxaUI?.alert("Missing name or title", `Persona card #${i + 1} needs a name or a title before saving.`);
        return;
      }
    }
    this.saving = true;
    try {
      const r = await fetch("/api/persona-cards", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personas: cleaned }),
      });
      if (!r.ok) {
        let msg = `Something went wrong on the server (${r.status}). Try again`;
        try { msg = (await r.json()).detail || msg; } catch { /* not JSON */ }
        throw new Error(msg);
      }
      const res = await r.json();
      this.original = cloneCards(res.personas ?? cleaned);
      this.cards = cloneCards(res.personas ?? cleaned);
      this.editing = false;
      await legacy()?.refresh("Updating your sedcards and comparing them with the data…");
      const count = res.cards ?? cleaned.length;
      const matched = res.report?.matched?.length ?? 0;
      window.uxaUI?.snackbar(
        count ? `${count} sedcard${count === 1 ? "" : "s"} saved: ${matched} matched to the data` : "All sedcards removed",
      );
    } catch (e) {
      failed("Could not save persona sedcards", e);
    } finally {
      this.saving = false;
    }
  }

  private renderList() {
    const q = this.filter.trim().toLowerCase();
    const items = this.cards
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !q || `${asStr(c.name)} ${asStr(c.title)} ${asStr(c.role)} ${asStr(c.segment)}`.toLowerCase().includes(q));
    return html`<aside class="m3-sc-list" aria-label="Uploaded persona sedcards">
      ${this.cards.length > 5 ? html`<div class="m3-sc-search">
        <label class="m3-field bare"><span class="sr-only">Filter personas</span>
          <input type="search" placeholder="Filter personas…" .value=${this.filter} @input=${(e: Event) => { this.filter = val(e); }}>
        </label></div>` : nothing}
      <ul class="m3-list dense">
        ${items.map(({ c, idx }) => {
          const on = idx === this.selected;
          const info = this.matchInfo(idx);
          const name = asStr(c.name) || asStr(c.title) || `Persona #${idx + 1}`;
          const sub = asStr(c.name) ? asStr(c.title) || asStr(c.role) : asStr(c.role);
          const badge = info.matched
            ? html`<span class="m3-sc-dot matched" title=${`Matched (${fitPct(info.matched.fit)})`}>${icon("circle-check", "sm")}</span>`
            : info.unmatched
              ? html`<span class="m3-sc-dot unmatched" title="Not matched to a behaviour group">${icon("circle", "sm")}</span>`
              : nothing;
          return html`<li><button type="button" class="m3-list-item interactive ${on ? "selected" : ""}"
              aria-current=${on ? "true" : "false"}
              @click=${() => { this.selected = idx; }}>
            <div class="m3-list-text">
              <div class="m3-list-headline">${name}</div>
              ${sub ? html`<div class="m3-list-supporting">${sub}</div>` : nothing}
            </div>
            <span class="m3-trailing">${badge}</span>
          </button></li>`;
        })}
      </ul>
      ${this.canEdit ? html`<div class="m3-sc-list-foot">
        <md-text-button @click=${() => this.addCard()}><span slot="icon">${icon("add")}</span>Add persona</md-text-button>
      </div>` : nothing}
    </aside>`;
  }

  private renderView(c: Sedcard) {
    const info = this.matchInfo(this.selected);
    const name = asStr(c.name) || asStr(c.title) || `Persona #${this.selected + 1}`;
    const title = asStr(c.name) ? asStr(c.title) : "";
    const role = asStr(c.role);
    const segment = asStr(c.segment);
    const quote = asStr(c.quote);
    const description = asStr(c.description);
    const goals = asList(c.goals);
    const keyPages = asList(c.key_pages);
    const channels = asList(c.channels);
    const devices = asList(c.devices);
    const age = asStr(c.age);
    const gender = asStr(c.gender);
    const tags = asList(c.tags);

    const extraEntries = Object.entries(c).filter(
      ([k, v]) => !CORE_KEYS.has(k) && k !== "segment" && k !== "quote" && k !== "tags" && v != null && (Array.isArray(v) ? v.length > 0 : String(v).trim() !== ""),
    );

    const facts: [string, string][] = [];
    if (role) facts.push(["Role", role]);
    if (segment) facts.push(["Segment", segment]);
    if (age) facts.push(["Age", age]);
    if (gender) facts.push(["Gender", gender]);
    if (channels.length) facts.push(["Channels", channels.join(", ")]);
    if (devices.length) facts.push(["Devices", devices.join(", ")]);

    return html`<div class="m3-sc-detail">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${name}</h3>
          ${title ? html`<p class="m3-supporting">${title}</p>` : nothing}
          ${info.matched && info.persona ? html`<p class="m3-sc-match matched">
            ${icon("circle-check", "sm")} Matched to <strong>${info.persona.alias}</strong> (${fitPct(info.matched.fit)} ${fitStrength(info.matched.fit).toLowerCase()})
            <button type="button" class="m3-link-btn" @click=${() => { this.closeDialog(); legacy()?.navigate("personas", info.persona.id); }}>Open persona</button>
          </p>` : info.unmatched ? html`<p class="m3-sc-match unmatched">
            ${icon("circle-x", "sm")} Not matched to a behaviour group (best fit ${fitPct(info.unmatched.best_fit)})
          </p>` : nothing}
        </div>
        ${this.canEdit ? html`<div class="m3-sc-head-actions">
          <md-filled-tonal-button @click=${() => { this.editing = true; }}>
            <span slot="icon">${icon("pencil", "", false)}</span>Edit
          </md-filled-tonal-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${() => this.deleteSelected()}>
            ${icon("delete")}
          </md-icon-button>
        </div>` : nothing}
      </div>

      ${quote ? html`<blockquote class="m3-sc-quote">“${quote}”</blockquote>` : nothing}
      ${description ? html`<p class="m3-body">${description}</p>` : nothing}

      ${facts.length ? html`<dl class="m3-facts m3-sc-facts">
        ${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}
      </dl>` : nothing}

      ${tags.length ? html`<div class="m3-sc-section">
        <h4 class="m3-overline">Tags</h4>
        <div class="m3-chips-inline tight">${tags.map((t) => html`<span class="m3-assist plain">${t}</span>`)}</div>
      </div>` : nothing}

      ${goals.length ? html`<div class="m3-sc-section">
        <h4 class="m3-overline">Goals</h4>
        <ul class="m3-bullets">${goals.map((g) => html`<li>${g}</li>`)}</ul>
      </div>` : nothing}

      ${keyPages.length ? html`<div class="m3-sc-section">
        <h4 class="m3-overline">Key pages &amp; topics</h4>
        <div class="m3-chips-inline tight">${keyPages.map((kp) => html`<span class="m3-assist plain">${kp}</span>`)}</div>
      </div>` : nothing}

      ${extraEntries.map(([k, v]) => html`<div class="m3-sc-section">
        <h4 class="m3-overline">${niceLabel(k)}</h4>
        ${Array.isArray(v)
          ? html`<ul class="m3-bullets">${v.map((item) => html`<li>${typeof item === "string" ? item : JSON.stringify(item)}</li>`)}</ul>`
          : html`<p class="m3-body">${typeof v === "string" ? v : JSON.stringify(v)}</p>`}
      </div>`)}
    </div>`;
  }

  private renderEdit(c: Sedcard) {
    const extraKeys = Object.keys(c).filter((k) => !CORE_KEYS.has(k));
    const keepLines = (e: Event) => val(e).split("\n");
    const keepComma = (e: Event) => val(e).split(",").map((s) => s.trimStart());

    return html`<div class="m3-sc-detail m3-sc-form">
      <div class="m3-sc-head">
        <div>
          <h3 class="m3-title-large">${asStr(c.name) || asStr(c.title) || "New persona"}</h3>
          <p class="m3-supporting">Changes are applied to the analysis when you click Save.</p>
        </div>
        <div class="m3-sc-head-actions">
          <md-text-button @click=${() => { this.editing = false; }}>Preview</md-text-button>
          <md-icon-button aria-label="Remove this persona" title="Remove this persona" @click=${() => this.deleteSelected()}>
            ${icon("delete")}
          </md-icon-button>
        </div>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Name</span>
          <input .value=${asStr(c.name)} placeholder="Dr. Lena" @input=${(e: Event) => this.patchSelected({ name: val(e) })}>
        </label>
        <label class="m3-field"><span>Title</span>
          <input .value=${asStr(c.title)} placeholder="Immunology postdoc" @input=${(e: Event) => this.patchSelected({ title: val(e) })}>
        </label>
      </div>

      <div class="m3-sc-grid-3">
        <label class="m3-field"><span>Role</span>
          <input .value=${asStr(c.role)} placeholder="Postdoctoral researcher" @input=${(e: Event) => this.patchSelected({ role: val(e) })}>
        </label>
        <label class="m3-field"><span>Age</span>
          <input .value=${asStr(c.age)} placeholder="25-34" @input=${(e: Event) => this.patchSelected({ age: val(e) })}>
        </label>
        <label class="m3-field"><span>Gender</span>
          <input .value=${asStr(c.gender)} placeholder="female" @input=${(e: Event) => this.patchSelected({ gender: val(e) })}>
        </label>
      </div>

      <label class="m3-field"><span>Description</span>
        <textarea class="m3-prose-input" rows="4" .value=${asStr(c.description)}
          placeholder="Short summary of who this persona is and what matters to them."
          @input=${(e: Event) => this.patchSelected({ description: val(e) })}></textarea>
      </label>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Goals (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${asList(c.goals).join("\n")}
            placeholder="Find the right product&#10;Follow a proven protocol"
            @input=${(e: Event) => this.patchSelected({ goals: keepLines(e) })}></textarea>
        </label>
        <label class="m3-field"><span>Key pages or topics (one per line)</span>
          <textarea class="m3-prose-input" rows="4" .value=${asList(c.key_pages).join("\n")}
            placeholder="/products/...&#10;protocols and MACS Handbook"
            @input=${(e: Event) => this.patchSelected({ key_pages: keepLines(e) })}></textarea>
        </label>
      </div>

      <div class="m3-sc-grid-2">
        <label class="m3-field"><span>Channels (comma-separated)</span>
          <input .value=${asList(c.channels).join(", ")} placeholder="organic, referral, email"
            @input=${(e: Event) => this.patchSelected({ channels: keepComma(e) })}>
          <small>e.g. organic, referral, social, email, paid, direct, ai_assistant</small>
        </label>
        <label class="m3-field"><span>Devices (comma-separated)</span>
          <input .value=${asList(c.devices).join(", ")} placeholder="desktop, mobile"
            @input=${(e: Event) => this.patchSelected({ devices: keepComma(e) })}>
          <small>e.g. desktop, mobile, tablet</small>
        </label>
      </div>

      ${extraKeys.length ? html`<fieldset class="m3-fieldset">
        <legend>Additional card fields</legend>
        ${extraKeys.map((k) => {
          const v = c[k];
          if (Array.isArray(v) && v.every((x) => typeof x === "string")) {
            return html`<label class="m3-field"><span>${niceLabel(k)} (one per line)</span>
              <textarea class="m3-prose-input" rows=${Math.min(6, Math.max(2, v.length))}
                .value=${v.join("\n")}
                @input=${(e: Event) => this.patchSelected({ [k]: keepLines(e) })}></textarea>
            </label>`;
          }
          if (typeof v === "string" || v == null) {
            const s = asStr(v);
            return s.length > 90
              ? html`<label class="m3-field"><span>${niceLabel(k)}</span>
                  <textarea class="m3-prose-input" rows="3" .value=${s}
                    @input=${(e: Event) => this.patchSelected({ [k]: val(e) })}></textarea></label>`
              : html`<label class="m3-field"><span>${niceLabel(k)}</span>
                  <input .value=${s} @input=${(e: Event) => this.patchSelected({ [k]: val(e) })}></label>`;
          }
          return nothing;
        })}
      </fieldset>` : nothing}
    </div>`;
  }

  render() {
    const current = this.cards[this.selected];
    const dirty = this.dirty;
    return html`<md-dialog class="m3-sc-dialog" aria-label="Uploaded persona sedcards"
        @cancel=${(e: Event) => { if (this.dirty) { e.preventDefault(); this.closeDialog(); } }}
        @closed=${() => this.onDialogClosed()}>
      <div slot="headline" class="m3-sc-headline">
        <span>${icon("id-card", "sm")} Uploaded persona sedcards</span>
        <span class="m3-count">${this.cards.length}</span>
        ${dirty ? html`<span class="m3-sc-unsaved">Unsaved changes</span>` : nothing}
        <md-icon-button class="m3-sc-close" aria-label="Close" @click=${() => this.closeDialog()}>${icon("close")}</md-icon-button>
      </div>
      <div slot="content" class="m3-sc-body">
        ${this.loading ? html`<p class="m3-supporting">Loading uploaded personas…</p>`
          : this.error ? html`<div class="m3-banner error">${icon("circle-alert")}<p>${this.error}</p></div>`
          : !this.cards.length ? html`<div class="m3-empty">
              ${icon("id-card", "lg")}
              <h3 class="m3-title-large">No uploaded persona sedcards</h3>
              <p class="m3-supporting">Add a persona card here, or upload a JSON/YAML file under Connectors.</p>
              ${this.canEdit ? html`<div class="m3-actions">
                <md-filled-tonal-button @click=${() => this.addCard()}><span slot="icon">${icon("add")}</span>Add persona</md-filled-tonal-button>
              </div>` : nothing}
            </div>`
          : html`<div class="m3-sc-layout">
              ${this.renderList()}
              <div class="m3-sc-pane">${current ? (this.editing && this.canEdit ? this.renderEdit(current) : this.renderView(current)) : nothing}</div>
            </div>`}
      </div>
      <div slot="actions" class="m3-sc-actions">
        ${this.cards.length ? html`<md-text-button @click=${() => this.downloadJson()}>
          <span slot="icon">${icon("download")}</span>Download JSON
        </md-text-button>` : nothing}
        <span class="m3-sc-spacer"></span>
        ${dirty && this.canEdit ? html`
          <md-text-button ?disabled=${this.saving} @click=${() => { this.cards = cloneCards(this.original); this.selected = Math.min(this.selected, Math.max(0, this.cards.length - 1)); this.editing = false; }}>Discard</md-text-button>
          <md-filled-button ?disabled=${this.saving} @click=${() => this.save()}>${this.saving ? "Saving…" : "Save changes"}</md-filled-button>
        ` : html`<md-text-button @click=${() => this.closeDialog(true)}>Close</md-text-button>`}
      </div>
    </md-dialog>`;
  }
}

customElements.define("uxa-sedcard-manager", UxaSedcardManager);

/** Singleton helper: ensures one <uxa-sedcard-manager> exists in the document and opens it. */
export function openSedcardManager(opts?: { cardId?: string | number; edit?: boolean }) {
  let el = document.querySelector("uxa-sedcard-manager") as UxaSedcardManager | null;
  if (!el) {
    el = document.createElement("uxa-sedcard-manager") as UxaSedcardManager;
    document.body.append(el);
  }
  el.show(opts);
}

declare global {
  interface Window { uxaOpenSedcards?: (opts?: { cardId?: string | number; edit?: boolean }) => void }
}
window.uxaOpenSedcards = openSedcardManager;
