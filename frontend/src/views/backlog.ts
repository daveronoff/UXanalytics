// Backlog (/backlog): every pain of the period in one list, ranked by the key conversions it likely
// costs, then by severity. The team gives each an owner, an effort (S, M, L), a status and the link to
// its ticket; "Create issue" opens a pre-filled issue in Jira or Azure DevOps (Setup › Issue tracker),
// signed in as whoever clicks, so the app never holds a tracker token. "Copy" works without a tracker.
import { html, nothing } from "lit";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/select/outlined-select.js";
import "@material/web/select/select-option.js";
import "@material/web/textfield/outlined-text-field.js";
import "../components/select-chip";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, statRow, type Data } from "./ui";
import { failed, getJson } from "./settings-ui";
import { STATUS } from "./pains";

let statusFilter = "all";
const EFFORT: Record<string, string> = { S: "Small (days)", M: "Medium (1–2 weeks)", L: "Large (more)" };

/** Ranked by impact: conversions lost first, then severity. Pains without an estimate go after those with one. */
export function rankPains(pains: Data[]): Data[] {
  return [...pains].sort((a, b) => (b.impact?.lost_conversions || 0) - (a.impact?.lost_conversions || 0) || b.severity - a.severity);
}

/** Title and description of an issue for one pain, with the evidence and a link back to the app. */
export function issueText(p: Data, d: Data, H: Data): { title: string; body: string } {
  const lost = p.impact?.lost_conversions;
  const lines = [
    p.statement,
    "",
    `Who: ${H.num(p.visitors)} visitors (${H.pct(p.share, 1)} of all) in ${d.period.label}.`,
    `Signal: ${p.signal_label}${p.basis === "derived" ? " (derived from behaviour)" : ""}.`,
    p.path ? `Page: ${p.path}` : "",
    lost ? `Estimated cost: about ${lost} key conversion${lost === 1 ? "" : "s"} in this period (those with the pain converted at ${H.pct(p.impact.rate_with)}, those without at ${H.pct(p.impact.rate_without)}; an estimate, not proof).`
      : p.impact ? "Estimated cost: no conversion loss seen." : "",
    `Severity: ${p.severity} (share of visitors × signal weight).`,
    "",
    `Evidence in UX Analytics: ${location.origin}/backlog`,
  ].filter((x, i, a) => x !== "" || (a[i - 1] !== "" && i > 0));
  const title = p.statement.length > 110 ? `${p.statement.slice(0, 107).trimEnd()}…` : p.statement;
  return { title, body: lines.join("\n") };
}

export function trackerUrl(t: Data, title: string, body: string): string | null {
  if (!t || !t.tool || !t.url) return null;
  const e = encodeURIComponent;
  if (t.tool === "jira") return `${t.url}/secure/CreateIssueDetails!init.jspa?pid=${e(t.project)}&issuetype=${e(t.issue_type)}&summary=${e(title)}&description=${e(body)}`;
  if (t.tool === "azure") return `${t.url}/${e(t.project)}/_workitems/create/${e(t.issue_type)}?[System.Title]=${e(title)}&[System.Description]=${e(body.replace(/\n/g, "<br>"))}`;
  return null;
}

export class UxaBacklog extends LightView {
  static properties = { ...LightView.properties, statuses: { state: true }, editing: { state: true }, tracker: { state: true }, status: { state: true }, saving: { state: true } };
  statuses: Record<string, Data> | null = null;
  editing: { id: string; status: string; owner: string; effort: string; ticket: string } | null = null;
  tracker: Data = null;
  status = statusFilter;
  saving = false;

  connectedCallback() {
    super.connectedCallback();
    getJson("/api/settings/tracker").then((t) => { this.tracker = t; }).catch(() => { this.tracker = { tool: "" }; });
  }

  private entry(id: string): Data { return (this.statuses || this.data.pain_status || {})[id] || { status: "open" }; }

  private async save() {
    const e = this.editing!;
    this.saving = true;
    try {
      const r = await fetch(`/api/pains/${e.id}/status`, { method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: e.status, owner: e.owner, effort: e.effort, ticket: e.ticket }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.detail || `Something went wrong on the server (${r.status}). Try again`);
      this.statuses = body.pain_status;
      this.data.pain_status = body.pain_status;
      this.editing = null;
      window.uxaUI?.snackbar("Saved");
    } catch (err) { failed("Could not save", err); } finally { this.saving = false; }
  }

  private async copy(p: Data) {
    const t = issueText(p, this.data, h());
    try { await navigator.clipboard.writeText(`${t.title}\n\n${t.body}`); window.uxaUI?.snackbar("Copied. Paste it into a new issue."); }
    catch { window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Select the text of the pain and copy it by hand."); }
  }

  private editor(p: Data) {
    const e = this.editing!;
    const set = (patch: Partial<typeof e>) => { this.editing = { ...e, ...patch }; };
    const v = (ev: Event) => (ev.target as HTMLInputElement).value;
    return html`<form class="m3-backlog-edit" @submit=${(ev: Event) => { ev.preventDefault(); this.save(); }}>
      <md-outlined-select label="Status" .value=${e.status} @change=${(ev: Event) => set({ status: v(ev) })}>
        ${Object.entries(STATUS).map(([k, s]) => html`<md-select-option value=${k} ?selected=${e.status === k}><div slot="headline">${s.label}</div></md-select-option>`)}
      </md-outlined-select>
      <md-outlined-select label="Effort" .value=${e.effort} @change=${(ev: Event) => set({ effort: v(ev) })}>
        <md-select-option value="" ?selected=${!e.effort}><div slot="headline">Not estimated</div></md-select-option>
        ${Object.entries(EFFORT).map(([k, s]) => html`<md-select-option value=${k} ?selected=${e.effort === k}><div slot="headline">${s}</div></md-select-option>`)}
      </md-outlined-select>
      <md-outlined-text-field label="Owner" .value=${e.owner} maxlength="60" @input=${(ev: Event) => set({ owner: v(ev) })}></md-outlined-text-field>
      <md-outlined-text-field class="grow" label="Ticket link" type="url" placeholder="https://…" .value=${e.ticket} @input=${(ev: Event) => set({ ticket: v(ev) })}></md-outlined-text-field>
      <div class="m3-actions"><md-text-button type="button" @click=${() => { this.editing = null; }}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit" ?disabled=${this.saving}>Save</md-filled-tonal-button></div>
    </form>`;
  }

  private row(p: Data, rank: number) {
    const H = h(), st = this.entry(p.id), can = legacy()?.can("editor"), i = p.impact;
    const s = STATUS[st.status] || STATUS.open;
    const t = issueText(p, this.data, H), url = trackerUrl(this.tracker, t.title, t.body);
    const toolName = this.tracker?.tool === "jira" ? "Jira" : this.tracker?.tool === "azure" ? "Azure DevOps" : "";
    return html`<li class="m3-list-item m3-backlog-row">
      <span class="m3-backlog-rank" aria-label=${`Rank ${rank}`}>${rank}</span>
      <div class="m3-list-text">
        <div class="m3-list-headline wrap">${p.statement}</div>
        <div class="m3-list-supporting">${icon(H.SIGNAL_ICON[p.signal] || "triangle-alert", "sm")} ${H.short(p.signal_label)}, ${H.num(p.visitors)} visitors (${H.pct(p.share, 1)}), severity ${p.severity}</div>
        <div class="m3-chips-inline m3-backlog-meta">
          <span class="m3-pain-status ${st.status}">${icon(s.icon, "sm")}${s.label}</span>
          ${st.owner ? html`<span class="m3-assist plain">${icon("user", "sm")}${st.owner}</span>` : nothing}
          ${st.effort ? html`<span class="m3-assist plain" title=${EFFORT[st.effort]}>Effort ${st.effort}</span>` : nothing}
          ${st.ticket ? html`<a class="m3-assist m3-link" href=${st.ticket} target="_blank" rel="noopener">${icon("open-in-new", "sm")}Ticket</a>` : nothing}
        </div>
        ${this.editing?.id === p.id ? this.editor(p) : html`<div class="m3-actions start">
          ${can ? html`<md-text-button @click=${() => { this.editing = { id: p.id, status: st.status, owner: st.owner || "", effort: st.effort || "", ticket: st.ticket || "" }; }}>
            <span slot="icon">${icon("pencil")}</span>Edit</md-text-button>` : nothing}
          ${url && !st.ticket ? html`<md-text-button href=${url} target="_blank" rel="noopener"><span slot="icon">${icon("bug")}</span>Create ${toolName} issue</md-text-button>` : nothing}
          <md-text-button @click=${() => this.copy(p)}><span slot="icon">${icon("content-copy")}</span>Copy as issue text</md-text-button>
        </div>`}
      </div>
      <span class="m3-metric m3-backlog-impact">${i && i.lost_conversions > 0 ? html`<strong>≈ ${H.num(i.lost_conversions)}</strong><span class="m3-hint">conversions lost</span>`
        : html`<span class="m3-hint">${i ? "No conversion loss seen" : "Too few visitors to estimate"}</span>`}</span>
    </li>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h();
    const ranked = rankPains(d.pains);
    const shown = ranked.filter((p) => this.status === "all" || this.entry(p.id).status === this.status);
    const counts: Record<string, number> = {};
    ranked.forEach((p) => { const s = this.entry(p.id).status; counts[s] = (counts[s] || 0) + 1; });
    const atStake = ranked.filter((p) => ["open", "in_progress"].includes(this.entry(p.id).status)).reduce((a, p) => a + (p.impact?.lost_conversions || 0), 0);
    const admin = legacy()?.can("admin");
    return html`
      ${pageHeader("Backlog", `${periodLine(d, false)}. Every pain, ranked by the key conversions it likely costs, then by severity. Give each an owner and an effort, and open it as an issue in your tracker.`,
        exportMenu(this, "pains"), filterRow(this, "backlog", html`<uxa-select-chip label="Status" icon="task-alt" .value=${this.status}
          .options=${Object.entries(STATUS).map(([k, v]) => ({ value: k, label: v.label, count: counts[k] || 0, icon: v.icon }))}
          @change=${(e: CustomEvent<string>) => { this.status = statusFilter = e.detail; }}></uxa-select-chip>`))}
      ${statRow([
        { icon: "circle", label: "Open", value: counts.open || 0 },
        { icon: "construction", label: "In progress", value: counts.in_progress || 0 },
        { icon: "build", label: "Fixed, to verify", value: counts.fixed || 0 },
        { icon: "target", label: "Conversions at stake", value: `≈ ${H.num(atStake)}`, hint: "Open and in progress" },
      ])}
      ${this.tracker && !this.tracker.tool ? html`<section class="m3-card m3-banner">${icon("info")}<p>
        ${admin ? "Connect Jira or Azure DevOps to open each pain as a pre-filled issue." : "An admin can connect Jira or Azure DevOps so each pain opens as a pre-filled issue."}
        Until then, “Copy as issue text” gives you the evidence to paste.</p>
        ${admin ? html`<md-text-button @click=${() => this.go("tracker")}>Set up the issue tracker</md-text-button>` : nothing}</section>` : nothing}
      <section class="m3-card">${cardHead("list-checks", "Ranked by impact", html`<span class="m3-hint">${shown.length} of ${ranked.length}</span>`)}
        ${shown.length ? html`<ol class="m3-list divided m3-backlog">${shown.map((p) => this.row(p, ranked.indexOf(p) + 1))}</ol>`
          : html`<p class="m3-supporting">No pain has this status.</p>`}
        <p class="m3-note">Conversions lost: of the visitors who were there, those with the pain reached a key conversion less often than those without;
          the difference times the visitors affected. An estimate for this period, not proof that a fix wins them back.</p>
      </section>`;
  }
}
customElements.define("uxa-backlog", UxaBacklog);
