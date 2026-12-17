// Accessible Material 3 typeahead combobox supporting single-value and multi-chip inputs.
import { LitElement, css, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { iconStyles } from "../styles";

export interface AutocompleteOption {
  value: string;
  label?: string;
  title?: string;
  badge?: string;
  count?: number | null;
  keywords?: string;
  meta?: string;
}

const BOUNDARY = /(?:^|[\s_\-/:.])/;

export function rankOptions(
  options: AutocompleteOption[],
  query: string,
  exclude: Set<string> = new Set(),
  limit = 8,
): AutocompleteOption[] {
  const q = query.trim().toLowerCase();
  const scored: { opt: AutocompleteOption; score: number }[] = [];
  for (const opt of options) {
    if (exclude.has(opt.value)) continue;
    if (!q) {
      scored.push({ opt, score: Math.log10((opt.count || 0) + 1) });
      continue;
    }
    const v = opt.value.toLowerCase(), lbl = (opt.label || "").toLowerCase();
    const ttl = (opt.title || "").toLowerCase(), kw = (opt.keywords || "").toLowerCase();
    let base = 0;
    if (v === q || lbl === q) base = 120;
    else if (v.startsWith(q) || lbl.startsWith(q)) base = 100;
    else if (new RegExp(`${BOUNDARY.source}${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(v)) base = 75;
    else if (ttl.includes(q) || kw.includes(q)) base = 50;
    else if (v.includes(q) || lbl.includes(q)) base = 25;
    if (base) scored.push({ opt, score: base + Math.log10((opt.count || 0) + 1) - v.length * 0.01 });
  }
  scored.sort((a, b) => b.score - a.score || (b.opt.count || 0) - (a.opt.count || 0) || a.opt.value.localeCompare(b.opt.value));
  return scored.slice(0, limit).map((x) => x.opt);
}

function highlight(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return text;
  return html`${text.slice(0, idx)}<mark>${text.slice(idx, idx + q.length)}</mark>${text.slice(idx + q.length)}`;
}

export class UxaAutocomplete extends LitElement {
  static properties = {
    mode: {}, value: {}, values: { attribute: false }, options: { attribute: false },
    placeholder: {}, label: {}, helper: {}, allowCustom: { type: Boolean, attribute: "allow-custom" },
    customLabel: { attribute: "custom-label" }, inputLabel: { attribute: "input-label" }, validate: { attribute: false },
    open: { state: true }, query: { state: true }, activeIdx: { state: true },
    errorMsg: { state: true }, statusMsg: { state: true },
  };

  mode: "single" | "multi" = "single";
  value = "";
  values: string[] = [];
  options: AutocompleteOption[] = [];
  placeholder = "";
  label = "";
  helper = "";
  allowCustom = true;
  customLabel = "Use custom";
  /** accessible name for the input when there is no visible label (e.g. inside a table row) */
  inputLabel = "";
  validate?: (v: string) => string | null;

  open = false;
  query = "";
  activeIdx = -1;
  errorMsg = "";
  statusMsg = "";
  private blurTimer?: number;

  willUpdate(changed: Map<string, unknown>) {
    if (changed.has("value") && this.mode === "single" && this.value !== this.query) {
      this.query = this.value || "";
    }
  }

  private get excluded(): Set<string> {
    return this.mode === "multi" ? new Set(this.values || []) : new Set();
  }

  private get filtered(): AutocompleteOption[] {
    return rankOptions(this.options || [], this.query, this.excluded, 8);
  }

  private get showCustom(): boolean {
    const q = this.query.trim();
    if (!this.allowCustom || !q) return false;
    if (this.mode === "multi" && this.excluded.has(q)) return false;
    return !this.filtered.some((o) => o.value.toLowerCase() === q.toLowerCase());
  }

  private get totalItems(): number {
    return this.filtered.length + (this.showCustom ? 1 : 0);
  }

  private emit(name: string, detail: unknown) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private commit(val: string) {
    const v = val.trim();
    if (!v) return;
    const err = this.validate ? this.validate(v) : null;
    if (err) {
      this.errorMsg = err;
      this.statusMsg = err;
      return;
    }
    this.errorMsg = "";
    if (this.mode === "multi") {
      if (!this.values.includes(v)) {
        const next = [...this.values, v];
        this.values = next;
        this.emit("change", next);
        this.statusMsg = `Added ${v}`;
      }
      this.query = "";
    } else {
      this.value = v;
      this.query = v;
      this.emit("change", v);
      this.emit("commit", v);
      this.statusMsg = `Selected ${v}`;
    }
    this.open = false;
    this.activeIdx = -1;
  }

  private removeChip(val: string) {
    const next = this.values.filter((x) => x !== val);
    this.values = next;
    this.emit("change", next);
    this.statusMsg = `Removed ${val}`;
    this.renderRoot.querySelector<HTMLInputElement>("input")?.focus();
  }

  private onInput(e: Event) {
    const v = (e.target as HTMLInputElement).value;
    this.query = v;
    this.errorMsg = "";
    this.open = true;
    this.activeIdx = -1;   // nothing pre-highlighted: Enter keeps what was typed
    if (this.mode === "single") {
      this.value = v;
      this.emit("change", v);
    }
    const n = this.totalItems;
    this.statusMsg = n ? `${n} suggestion${n === 1 ? "" : "s"} available` : "No suggestions";
  }

  private onKeyDown(e: KeyboardEvent) {
    const total = this.totalItems;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!this.open) this.open = true;
      if (total) this.activeIdx = (this.activeIdx + (e.key === "ArrowDown" ? 1 : total - 1)) % total;
      this.scrollActive();
    } else if (e.key === "Enter") {
      const list = this.filtered;
      if (this.open && this.activeIdx >= 0 && this.activeIdx < list.length) {
        e.preventDefault();
        this.commit(list[this.activeIdx].value);
      } else if (this.query.trim() && (this.allowCustom || list.some((o) => o.value === this.query.trim()))) {
        e.preventDefault();
        this.commit(this.query);
      } else if (this.open) {
        this.open = false;
      }
    } else if (e.key === "Escape") {
      if (this.open) {
        e.preventDefault();
        e.stopPropagation();
        this.open = false;
        this.activeIdx = -1;
      }
    } else if (e.key === "Backspace" && this.mode === "multi" && !this.query && this.values.length) {
      this.removeChip(this.values[this.values.length - 1]);
    }
  }

  private scrollActive() {
    this.updateComplete.then(() => {
      const el = this.renderRoot.querySelector(`#opt-${this.activeIdx}`);
      el?.scrollIntoView({ block: "nearest" });
    });
  }

  render() {
    const list = this.filtered;
    const custom = this.showCustom;
    const isOpen = this.open && (list.length > 0 || custom);
    const activeId = isOpen && this.activeIdx >= 0 ? `opt-${this.activeIdx}` : undefined;
    const desc = [this.helper ? "helper" : "", this.errorMsg ? "err" : ""].filter(Boolean).join(" ");

    return html`
      <div class="wrap">
        ${this.label ? html`<label class="lbl" for="combo">${this.label}</label>` : nothing}
        <div class="box ${this.errorMsg ? "invalid" : ""}" @mousedown=${() => clearTimeout(this.blurTimer)}>
          ${this.mode === "multi" && this.values.length ? html`<div class="chips" role="list" aria-label="Selected items">
            ${this.values.map((v) => { const t = this.options?.find((o) => o.value === v)?.label || v; return html`<span class="chip" role="listitem" title=${v}>
              <span class="chip-txt">${t}</span>
              <button type="button" class="chip-rm" aria-label=${`Remove ${t}`} @click=${() => this.removeChip(v)}>
                ${unsafeHTML(ICON("close", "sm"))}</button></span>`; })}
          </div>` : nothing}
          <input id="combo" type="text" role="combobox" spellcheck="false" autocomplete="off"
            .value=${this.query} placeholder=${this.placeholder}
            aria-label=${!this.label && this.inputLabel ? this.inputLabel : nothing} aria-autocomplete="list" aria-expanded=${isOpen ? "true" : "false"}
            aria-controls=${isOpen ? "listbox" : nothing} aria-activedescendant=${activeId || nothing}
            aria-invalid=${this.errorMsg ? "true" : "false"} aria-describedby=${desc || nothing}
            @focus=${() => { clearTimeout(this.blurTimer); this.open = this.mode === "multi" || !this.query; }}
            @blur=${() => { this.blurTimer = window.setTimeout(() => { this.open = false; this.activeIdx = -1; }, 140); }}
            @input=${this.onInput} @keydown=${this.onKeyDown}>
        </div>
        ${isOpen ? html`<ul id="listbox" class="menu" role="listbox" aria-label=${this.label || "Suggestions"}>
          ${list.map((o, i) => html`<li id=${`opt-${i}`} role="option" class="opt ${i === this.activeIdx ? "active" : ""}"
            aria-selected=${i === this.activeIdx ? "true" : "false"}
            @mousedown=${(e: MouseEvent) => { e.preventDefault(); this.commit(o.value); }}>
            <div class="opt-main"><span class="opt-val">${highlight(o.label || o.value, this.query)}</span>
              ${o.title && o.title !== (o.label || o.value) ? html`<span class="opt-sub">${highlight(o.title, this.query)}</span>` : nothing}</div>
            <div class="opt-end">${o.badge ? html`<span class="badge">${o.badge}</span>` : nothing}
              ${o.count != null ? html`<span class="cnt">${o.count.toLocaleString("en-US")}</span>` : nothing}</div>
          </li>`)}
          ${custom ? html`<li id=${`opt-${list.length}`} role="option" class="opt custom ${list.length === this.activeIdx ? "active" : ""}"
            aria-selected=${list.length === this.activeIdx ? "true" : "false"}
            @mousedown=${(e: MouseEvent) => { e.preventDefault(); this.commit(this.query); }}>
            <span class="opt-val">+ ${this.customLabel} “${this.query.trim()}”</span>
            <span class="badge">Custom</span>
          </li>` : nothing}
        </ul>` : nothing}
        ${this.errorMsg ? html`<div id="err" class="err" role="alert">${this.errorMsg}</div>` : nothing}
        ${this.helper ? html`<div id="helper" class="helper">${this.helper}</div>` : nothing}
        <span class="sr-only" role="status" aria-live="polite" aria-atomic="true">${this.statusMsg}</span>
      </div>`;
  }

  static styles = [iconStyles, css`
    :host { display: block; position: relative; min-width: 0; font-family: var(--md-ref-typeface-plain, sans-serif); }
    .wrap { display: grid; gap: 4px; position: relative; }
    .lbl { font-size: 12px; font-weight: 500; color: var(--md-sys-color-on-surface-variant); }
    .box { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 44px; padding: 6px 10px; box-sizing: border-box;
      border: 1px solid var(--md-sys-color-outline); border-radius: var(--md-sys-shape-corner-small, 8px);
      background: transparent; color: var(--md-sys-color-on-surface); }
    .box:focus-within { outline: 2px solid var(--md-sys-color-primary); outline-offset: -1px; border-color: transparent; }
    .box.invalid { border-color: var(--md-sys-color-error); }
    .box.invalid:focus-within { outline-color: var(--md-sys-color-error); }
    input { flex: 1 1 160px; min-width: 0; min-height: 30px; border: 0; background: transparent; color: inherit;
      font: inherit; font-size: 14px; outline: none; padding: 0; }
    input::placeholder { color: var(--md-sys-color-on-surface-variant); opacity: 1; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; max-width: 100%; }
    .chip { display: inline-flex; align-items: center; gap: 4px; min-height: 28px; padding: 2px 4px 2px 10px; box-sizing: border-box; border-radius: 8px;
      background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container);
      font-size: 13px; font-weight: 500; max-width: 100%; }
    .chip-txt { overflow-wrap: anywhere; }
    .chip-rm { position: relative; display: inline-grid; place-items: center; width: 24px; height: 24px; border: 0;
      border-radius: 50%; background: transparent; color: inherit; cursor: pointer; padding: 0; }
    .chip-rm::after { content: ""; position: absolute; inset: -10px; }
    .chip-rm .ico { width: 16px; height: 16px; }
    .chip-rm:focus-visible { outline: 2px solid var(--md-sys-color-primary); }
    .menu { position: absolute; left: 0; right: 0; top: 100%; margin: 4px 0 0; padding: 4px; list-style: none; z-index: 30;
      max-height: 288px; overflow-y: auto; border-radius: var(--md-sys-shape-corner-medium, 12px);
      background: var(--md-sys-color-surface-container, #fff); color: var(--md-sys-color-on-surface);
      border: 1px solid var(--md-sys-color-outline-variant); box-shadow: 0 4px 16px rgb(0 0 0 / 0.14); }
    .opt { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; padding: 6px 12px;
      border-radius: 8px; cursor: pointer; box-sizing: border-box; transition: background-color 120ms ease; }
    .opt:hover, .opt.active { background: var(--md-sys-color-surface-container-highest); }
    .opt-main { display: grid; gap: 2px; min-width: 0; }
    .opt-val { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .opt-sub { font-size: 12px; color: var(--md-sys-color-on-surface-variant); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .opt-end { display: inline-flex; align-items: center; gap: 6px; flex: none; }
    .badge { font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: 6px; white-space: nowrap;
      background: var(--md-sys-color-surface-container-high); color: var(--md-sys-color-on-surface-variant); }
    .cnt { font-size: 12px; color: var(--md-sys-color-on-surface-variant); font-variant-numeric: tabular-nums; }
    mark { background: color-mix(in srgb, var(--md-sys-color-primary-container) 75%, transparent); color: inherit; border-radius: 2px; padding: 0 1px; }
    .err { font-size: 12px; color: var(--md-sys-color-error); }
    .helper { font-size: 12px; color: var(--md-sys-color-on-surface-variant); }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    @media (prefers-reduced-motion: reduce) { .opt { transition: none; } }
  `];
}
customElements.define("uxa-autocomplete", UxaAutocomplete);
