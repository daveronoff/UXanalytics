// Share dialog for generating, copying, previewing, and revoking tokenized public briefs:
// the persona brief and the journey brief (kind "journey": the journey stage by stage, with a micro persona).
import { LitElement, html, nothing } from "lit";
import "@material/web/dialog/dialog.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import { getJson, send } from "../api";
import { icon, type Data } from "../views/ui";
import { legacy } from "../state";

export interface ShareLinkItem {
  token: string;
  url: string;
  persona_id: string;
  period?: string | null;
  from?: string | null;
  to?: string | null;
  created_at?: string | null;
  created_by?: string | null;
  expires_at?: string | null;
  kind?: ShareKind;
}

export type ShareKind = "persona" | "journey";

export interface SharePeriodContext {
  period?: string;
  from?: string;
  to?: string;
  label?: string;
}

/** the period the brief links to, as the page shows it */
export function sharePeriodFor(d: Data): SharePeriodContext {
  const rawPeriod = legacy()?.state().period || "";
  const label = d.period?.label || "";
  if (rawPeriod.includes("_")) {
    const [from, to] = rawPeriod.split("_", 2);
    return { from, to, label };
  }
  return rawPeriod ? { period: rawPeriod, label } : { label };
}

/** what the person has chosen as the focus: one persona or a persona group, else nothing to share */
export function shareSubject(d: Data): Data | null {
  if (d._persona) return d._persona;
  if (d._group) return { id: `group:${d._group.id}`, alias: d._group.label };
  return null;
}

export class UxaPersonaShareDialog extends LitElement {
  static properties = {
    open: { state: true },
    loading: { state: true },
    busy: { state: true },
    error: { state: true },
    copied: { state: true },
    persona: { state: true },
    periodCtx: { state: true },
    current: { state: true },
    links: { state: true },
    expiry: { state: true },
    kind: { state: true },
  };

  open = false;
  loading = false;
  busy = false;
  error = "";
  copied = false;
  persona: Data | null = null;
  periodCtx: SharePeriodContext = {};
  current: ShareLinkItem | null = null;
  links: ShareLinkItem[] = [];
  /** "" = the workspace default; "0" = never expires; otherwise a number of days */
  expiry = "";
  kind: ShareKind = "persona";

  createRenderRoot() { return this; }

  async show(persona: Data, periodCtx: SharePeriodContext = {}, kind: ShareKind = "persona") {
    this.persona = persona;
    this.kind = kind;
    this.periodCtx = periodCtx;
    this.open = true;
    this.loading = true;
    this.error = "";
    this.copied = false;
    this.current = null;
    this.links = [];
    await this.updateComplete;
    this.querySelector<MdDialog>("md-dialog")?.show();
    await this.ensureLink(false);
  }

  close() {
    this.open = false;
    this.querySelector<MdDialog>("md-dialog")?.close();
  }

  private fullUrl(item: ShareLinkItem): string {
    return `${location.origin}${item.url}`;
  }

  private async refreshList() {
    if (!this.persona) return;
    const res = await getJson(`/api/personas/${encodeURIComponent(this.persona.id)}/share-links?kind=${this.kind}`);
    this.links = res.links || [];
  }

  private async ensureLink(fresh: boolean) {
    if (!this.persona) return;
    this.busy = true;
    this.error = "";
    try {
      const created: ShareLinkItem = await send(
        "POST",
        `/api/personas/${encodeURIComponent(this.persona.id)}/share-links`,
        {
          period: this.periodCtx.period || null,
          from: this.periodCtx.from || null,
          to: this.periodCtx.to || null,
          fresh,
          kind: this.kind,
          ...(this.expiry === "" ? {} : { expires_in_days: Number(this.expiry) }),
        },
      );
      this.current = created;
      await this.refreshList();
    } catch (e) {
      this.error = e instanceof Error ? e.message : "Could not create share link.";
    } finally {
      this.loading = false;
      this.busy = false;
    }
  }

  private async copyUrl(item: ShareLinkItem) {
    try {
      await navigator.clipboard.writeText(this.fullUrl(item));
      this.copied = true;
      setTimeout(() => { this.copied = false; }, 2000);
    } catch {
      this.error = "Could not copy to clipboard — please select and copy the link manually.";
    }
  }

  /** editors and admins revoke every link; a viewer only the ones they made (the server checks the same) */
  private canRevoke(item: ShareLinkItem): boolean {
    const b = legacy();
    if (!b || b.can("editor")) return true;
    const u = b.me().user;
    return !!item.created_by && !!u && (item.created_by === u.email || item.created_by === u.name);
  }

  private async revoke(item: ShareLinkItem) {
    if (!this.persona) return;
    this.busy = true;
    this.error = "";
    try {
      await send("DELETE", `/api/personas/${encodeURIComponent(this.persona.id)}/share-links/${encodeURIComponent(item.token)}`);
      if (this.current?.token === item.token) this.current = null;
      await this.refreshList();
      if (!this.current && this.links.length) this.current = this.links[0];
    } catch (e) {
      this.error = e instanceof Error ? e.message : "Could not revoke link.";
    } finally {
      this.busy = false;
    }
  }

  private expiryText(item: ShareLinkItem): string {
    return item.expires_at ? ` · Expires ${this.formatDate(item.expires_at + "T12:00:00")}` : "";
  }

  private formatDate(iso?: string | null): string {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return "";
    }
  }

  render() {
    const p = this.persona;
    const active = this.current;
    return html`<md-dialog ?open=${this.open} @closed=${() => { this.open = false; }} style="min-width:min(540px,92vw);max-width:600px">
      <div slot="headline" style="display:flex;align-items:center;gap:10px">
        ${icon("share-2")}
        <span>${this.kind === "journey" ? `Share ${p ? `${p.alias}'s` : "the"} journey brief` : `Share ${p ? `${p.alias}'s` : "persona"} manager brief`}</span>
      </div>
      <div slot="content" style="display:flex;flex-direction:column;gap:14px">
        <p class="m3-supporting" style="margin:0">
          ${this.kind === "journey"
            ? "Creates a single page with a micro persona (situation, job, needs, where they come from) and the journey stage by stage: reach, what they do, how it feels, the main problem, where they go next and who converts later."
            : "Creates a single-page, manager-level summary with primary JTBD, KPIs, journey stages, tasks, needs, and obstacles."}
          Anyone with the link can view or print it as PDF without signing in (cohort-level k-anonymous data only).
        </p>

        ${this.periodCtx.label ? html`<div class="m3-note" style="margin:0">
          Linked period: <strong>${this.periodCtx.label}</strong>
        </div>` : nothing}

        <label class="m3-supporting" style="display:flex;align-items:center;gap:8px;margin:0">Link expires
          <select aria-label="Link expiry for the next link" .value=${this.expiry}
            @change=${(e: Event) => { this.expiry = (e.target as HTMLSelectElement).value; }}
            style="padding:6px 8px;border-radius:8px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);font:inherit">
            <option value="">Workspace default</option><option value="0">Never</option>
            <option value="30">After 30 days</option><option value="90">After 90 days</option><option value="365">After 1 year</option>
          </select>
          <span>applies to the next new link</span></label>

        ${this.error ? html`<p class="m3-supporting" style="color:var(--md-sys-color-error);margin:0">${this.error}</p>` : nothing}

        ${this.loading ? html`<p class="m3-supporting" style="margin:0">Creating public share link…</p>`
          : active ? html`
            <div style="display:flex;gap:8px;align-items:center">
              <input type="text" readonly .value=${this.fullUrl(active)}
                aria-label="Public share link"
                @focus=${(e: Event) => (e.target as HTMLInputElement).select()}
                style="flex:1;min-width:0;padding:10px 12px;border-radius:8px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);font:inherit;font-size:13px" />
              <md-filled-button ?disabled=${this.busy} @click=${() => this.copyUrl(active)}>
                ${this.copied ? "Copied!" : "Copy link"}
              </md-filled-button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <md-filled-tonal-button @click=${() => window.open(active.url, "_blank", "noopener")}>
                <span slot="icon">${icon("external-link", "", false)}</span>Open brief
              </md-filled-tonal-button>
              <md-outlined-button ?disabled=${this.busy} @click=${() => this.ensureLink(true)}>
                New link
              </md-outlined-button>
            </div>
            <p class="m3-supporting" style="margin:0" data-share-expiry-note>${active.expires_at ? `This link stops working after ${this.formatDate(active.expires_at + "T12:00:00")}.` : "This link does not expire. You can revoke it below at any time."}</p>
          ` : html`
            <div>
              <md-filled-button ?disabled=${this.busy} @click=${() => this.ensureLink(true)}>
                Create public link
              </md-filled-button>
            </div>
          `}

        ${this.links.length ? html`
          <div style="border-top:1px solid var(--md-sys-color-outline-variant);padding-top:12px">
            <div class="m3-label-medium" style="margin-bottom:8px;color:var(--md-sys-color-on-surface-variant)">
              Active public links for ${p?.alias || "this persona"} (${this.links.length})
            </div>
            <ul class="m3-list" style="margin:0;padding:0;display:flex;flex-direction:column;gap:6px">
              ${this.links.map((item) => html`
                <li style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:var(--md-sys-color-surface-container-low);font-size:12.5px">
                  <div style="min-width:0;flex:1">
                    <div style="font-family:monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${item.url}</div>
                    <div class="m3-supporting" style="font-size:11.5px;margin:0">
                      ${item.period || (item.from && item.to ? `${item.from} – ${item.to}` : "Default period")}
                      ${item.created_at ? ` · Created ${this.formatDate(item.created_at)}` : ""}${this.expiryText(item)}
                    </div>
                  </div>
                  <div style="display:flex;gap:4px;flex-shrink:0">
                    <md-text-button @click=${() => this.copyUrl(item)}>Copy</md-text-button>
                    ${this.canRevoke(item) ? html`<md-text-button ?disabled=${this.busy} @click=${() => this.revoke(item)}>Revoke</md-text-button>` : nothing}
                  </div>
                </li>
              `)}
            </ul>
          </div>
        ` : nothing}
      </div>
      <div slot="actions">
        <md-text-button @click=${() => this.close()}>Done</md-text-button>
      </div>
    </md-dialog>`;
  }
}

if (!customElements.get("uxa-persona-share-dialog")) {
  customElements.define("uxa-persona-share-dialog", UxaPersonaShareDialog);
}

let _inst: UxaPersonaShareDialog | null = null;

export function openPersonaShareDialog(persona: Data, periodCtx: SharePeriodContext = {}, kind: ShareKind = "persona") {
  if (!_inst || !_inst.isConnected) {
    _inst = document.createElement("uxa-persona-share-dialog") as UxaPersonaShareDialog;
    document.body.appendChild(_inst);
  }
  return _inst.show(persona, periodCtx, kind);
}
