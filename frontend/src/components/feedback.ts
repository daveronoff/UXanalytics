// Feedback the way Material 3 does it: a basic dialog to confirm a step that removes or replaces data,
// a dialog for an error the person has to read, and a snackbar for a short note after an action
// (with at most one action, such as Undo). Exposed on window.uxaUI for the plain-JS dashboard.
import { LitElement, css, html, nothing } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import "@material/web/dialog/dialog.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import { iconStyles } from "../styles";

export interface ConfirmOptions { title: string; text: string; confirm?: string; cancel?: string; icon?: string }
export interface SnackOptions { action?: string; onAction?: () => void; duration?: number }
export interface FeedbackUI {
  confirm(o: ConfirmOptions): Promise<boolean>;
  alert(title: string, text: string): Promise<void>;
  snackbar(text: string, o?: SnackOptions): void;
}
declare global { interface Window { uxaUI?: FeedbackUI } }

interface Dlg extends ConfirmOptions { alert?: boolean; resolve: (ok: boolean) => void }
interface Snack extends SnackOptions { text: string; id: number }

export class UxaFeedback extends LitElement {
  static properties = { dlg: { state: true }, snack: { state: true } };
  dlg: Dlg | null = null;
  snack: Snack | null = null;
  private timer = 0;
  private queue: Snack[] = [];
  private n = 0;

  static styles = [iconStyles, css`
    /* its own stacking context above the app bar and the navigation, so the scrim covers them */
    :host { position: fixed; z-index: 100; }
    md-dialog { max-width: min(560px, calc(100vw - 48px)); --md-dialog-container-color: var(--md-sys-color-surface-container-high); }
    md-dialog [slot="headline"] { font-family: inherit; }
    md-dialog [slot="icon"] { color: var(--md-sys-color-secondary); }
    md-dialog [slot="icon"] .ico { width: 24px; height: 24px; }
    md-dialog p { margin: 0; white-space: pre-line; color: var(--md-sys-color-on-surface-variant); }
    .snackbar { position: fixed; z-index: 50; left: 50%; bottom: 24px; transform: translateX(-50%); box-sizing: border-box;
      min-width: min(344px, calc(100vw - 32px)); max-width: min(672px, calc(100vw - 32px)); min-height: 48px; padding: 4px 4px 4px 16px;
      display: flex; gap: 4px; align-items: center; border-radius: var(--md-sys-shape-corner-extra-small);
      background: var(--md-sys-color-inverse-surface); color: var(--md-sys-color-inverse-on-surface); box-shadow: var(--md-sys-elevation-level3);
      font-size: var(--md-sys-typescale-body-medium-size); line-height: var(--md-sys-typescale-body-medium-line-height);
      animation: in var(--md-sys-motion-spring-spatial-default-duration) var(--md-sys-motion-spring-spatial-default) both; }
    .snackbar .text { flex: 1; padding: 10px 0; }
    .snackbar md-text-button { --md-text-button-label-text-color: var(--md-sys-color-inverse-primary);
      --md-text-button-hover-label-text-color: var(--md-sys-color-inverse-primary); --md-text-button-focus-label-text-color: var(--md-sys-color-inverse-primary);
      --md-text-button-pressed-label-text-color: var(--md-sys-color-inverse-primary); }
    .snackbar md-icon-button { --md-icon-button-icon-color: var(--md-sys-color-inverse-on-surface);
      --md-icon-button-hover-icon-color: var(--md-sys-color-inverse-on-surface); color: var(--md-sys-color-inverse-on-surface); }
    @keyframes in { from { transform: translate(-50%, 24px); opacity: 0; } }
    /* above the bottom of a compact window, clear of the thumb */
    @media (max-width: 599px) { .snackbar { bottom: 16px; } }
    @media (prefers-reduced-motion: reduce) { .snackbar { animation: none; } }
  `];

  connectedCallback() {
    super.connectedCallback();
    window.uxaUI = {
      confirm: (o) => new Promise((resolve) => { this.dlg = { ...o, resolve }; }),
      alert: (title, text) => new Promise((resolve) => { this.dlg = { title, text, alert: true, confirm: "OK", icon: "circle-alert", resolve: () => resolve() }; }),
      snackbar: (text, o = {}) => this.enqueue({ text, ...o, id: ++this.n }),
    };
  }

  private enqueue(s: Snack) {
    if (this.snack) { this.queue.push(s); return; }
    this.snack = s;
    // 4 to 10 seconds; longer when there is an action to reach
    this.timer = window.setTimeout(() => this.dismiss(), s.duration ?? (s.action ? 8000 : 5000));
  }
  private dismiss() {
    clearTimeout(this.timer);
    this.snack = null;
    const next = this.queue.shift();
    if (next) setTimeout(() => this.enqueue(next), 150);
  }

  protected updated() {
    const d = this.renderRoot.querySelector<MdDialog>("md-dialog");
    if (d && this.dlg && !d.open) d.show();
  }

  private closed(e: Event) {
    const ok = (e.target as MdDialog).returnValue === "ok";
    const r = this.dlg?.resolve;
    this.dlg = null;
    r?.(ok);
  }

  render() {
    const d = this.dlg, s = this.snack;
    return html`
      ${d ? html`<md-dialog type=${d.alert ? "alert" : nothing} @closed=${this.closed}>
        ${d.icon ? html`<span slot="icon">${unsafeHTML(ICON(d.icon))}</span>` : nothing}
        <div slot="headline">${d.title}</div>
        <form slot="content" id="f" method="dialog"><p>${d.text}</p></form>
        <div slot="actions">
          ${d.alert ? nothing : html`<md-text-button form="f" value="cancel" autofocus>${d.cancel || "Cancel"}</md-text-button>`}
          <md-text-button form="f" value="ok" ?autofocus=${!!d.alert}>${d.confirm || "OK"}</md-text-button>
        </div>
      </md-dialog>` : nothing}
      <div role="status" aria-live="polite">${s ? html`<div class="snackbar" @mouseenter=${() => clearTimeout(this.timer)}
          @mouseleave=${() => { this.timer = window.setTimeout(() => this.dismiss(), 3000); }}>
        <span class="text">${s.text}</span>
        ${s.action ? html`<md-text-button @click=${() => { this.dismiss(); s.onAction?.(); }}>${s.action}</md-text-button>` : nothing}
        <md-icon-button aria-label="Close" @click=${() => this.dismiss()}>${unsafeHTML(ICON("close"))}</md-icon-button>
      </div>` : nothing}</div>`;
  }
}
customElements.define("uxa-feedback", UxaFeedback);
document.body.append(document.createElement("uxa-feedback"));
