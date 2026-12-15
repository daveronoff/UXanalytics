// Backlog (/backlog): every pain of the period in one list, ranked by the key conversions it likely
// costs, then by severity. "Create issue" opens a pre-filled issue in Jira or Azure DevOps
// (Setup › Issue tracker), signed in as whoever clicks, so the app never holds a tracker token.
// "Copy as issue text" works without a tracker.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "../components/select-chip";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, statRow, type Data } from "./ui";
import { getJson } from "./settings-ui";
import { severityBadge, severityTier } from "./pains";

let signalFilter = "all";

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
    `Severity: ${p.severity} (${severityTier(Number(p.severity) || 0).label}; % of visitors × signal weight, higher is worse).`,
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
  static properties = { ...LightView.properties, tracker: { state: true }, signal: { state: true } };
  tracker: Data = null;
  signal = signalFilter;

  connectedCallback() {
    super.connectedCallback();
    getJson("/api/settings/tracker").then((t) => { this.tracker = t; }).catch(() => { this.tracker = { tool: "" }; });
  }

  private async copy(p: Data) {
    const t = issueText(p, this.data, h());
    try { await navigator.clipboard.writeText(`${t.title}\n\n${t.body}`); window.uxaUI?.snackbar("Copied. Paste it into a new issue."); }
    catch { window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Select the text of the pain and copy it by hand."); }
  }

  private row(p: Data, rank: number, maxSev: number) {
    const H = h(), i = p.impact;
    const t = issueText(p, this.data, H), url = trackerUrl(this.tracker, t.title, t.body);
    const toolName = this.tracker?.tool === "jira" ? "Jira" : this.tracker?.tool === "azure" ? "Azure DevOps" : "";
    const tier = severityTier(Number(p.severity) || 0);
    return html`<li class="m3-list-item m3-backlog-row">
      <span class="m3-backlog-rank" aria-label=${`Rank ${rank}`}>${rank}</span>
      <div class="m3-list-text">
        <div class="m3-list-headline wrap m3-pain-headline">${p.statement}</div>
        <div class="m3-list-supporting">${icon(H.SIGNAL_ICON[p.signal] || "triangle-alert", "sm")} ${H.short(p.signal_label)} · ${H.num(p.visitors)} visitors (${H.pct(p.share, 1)}) · Severity ${Number(p.severity).toFixed(1)} (${tier.label})</div>
        <div class="m3-actions start">
          ${url ? html`<md-text-button href=${url} target="_blank" rel="noopener"><span slot="icon">${icon("bug")}</span>Create ${toolName} issue</md-text-button>` : nothing}
          <md-text-button @click=${() => this.copy(p)}><span slot="icon">${icon("content-copy")}</span>Copy as issue text</md-text-button>
        </div>
      </div>
      ${i && i.lost_conversions > 0
        ? html`<span class="m3-metric m3-backlog-impact"><strong>≈ ${H.num(i.lost_conversions)}</strong><span class="m3-hint">conversions lost</span></span>`
        : p.overlay_only ? severityBadge(p.severity, maxSev)
        : html`<span class="m3-metric m3-backlog-impact"><span class="m3-hint">${i ? "No conversion loss seen" : "Too few visitors to estimate"}</span></span>`}
    </li>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h();
    const ranked = rankPains(d.pains);
    const bySignal: Record<string, Data[]> = {};
    ranked.forEach((p) => { (bySignal[p.signal] = bySignal[p.signal] || []).push(p); });
    if (this.signal !== "all" && !bySignal[this.signal]) this.signal = signalFilter = "all";
    const shown = this.signal === "all" ? ranked : (bySignal[this.signal] || []);
    const withLoss = ranked.filter((p) => (p.impact?.lost_conversions || 0) > 0);
    const topLost = withLoss.reduce((m, p) => Math.max(m, p.impact?.lost_conversions || 0), 0);
    const maxSev = ranked.reduce((m, p) => Math.max(m, Number(p.severity) || 0), 1);
    const admin = legacy()?.can("admin");
    return html`
      ${pageHeader("Backlog", `${periodLine(d, false)}. Every pain, ranked by the key conversions it likely costs, then by severity. Open any item in your issue tracker or copy it as issue text.`,
        exportMenu(this, "pains"), filterRow(this, "backlog", Object.keys(bySignal).length > 1 ? html`<uxa-select-chip label="Signal" icon="triangle-alert" .value=${this.signal}
          .options=${Object.entries(bySignal).map(([s, rows]) => ({ value: s, label: H.short(rows[0].signal_label), count: rows.length, icon: H.SIGNAL_ICON[s] || "triangle-alert" }))}
          @change=${(e: CustomEvent<string>) => { this.signal = signalFilter = e.detail; }}></uxa-select-chip>` : nothing))}
      ${statRow([
        { icon: "list-checks", label: "Pains ranked", value: ranked.length },
        { icon: "triangle-alert", label: "Signals", value: Object.keys(bySignal).length },
        { icon: "target", label: "With conversion gap", value: withLoss.length, hint: topLost ? `Largest single gap: ≈ ${H.num(topLost)}` : "No conversion gap estimated" },
      ])}
      ${this.tracker && !this.tracker.tool ? html`<section class="m3-card m3-banner">${icon("info")}<p>
        ${admin ? "Connect Jira or Azure DevOps to open each pain as a pre-filled issue." : "An admin can connect Jira or Azure DevOps so each pain opens as a pre-filled issue."}
        Until then, “Copy as issue text” gives you the evidence to paste.</p>
        ${admin ? html`<md-text-button @click=${() => this.go("tracker")}>Set up the issue tracker</md-text-button>` : nothing}</section>` : nothing}
      <section class="m3-card">${cardHead("list-checks", "Ranked by impact", html`<span class="m3-hint">${shown.length} of ${ranked.length}</span>`)}
        ${shown.length ? html`<ol class="m3-list divided m3-backlog">${shown.map((p) => this.row(p, ranked.indexOf(p) + 1, maxSev))}</ol>`
          : html`<p class="m3-supporting">No pains found for this selection.</p>`}
        <p class="m3-note">Conversions lost: of the visitors who were there, those with the pain reached a key conversion less often than those without;
          the difference times the visitors affected. An estimate for this period, not proof that a fix wins them back.</p>
      </section>`;
  }
}
customElements.define("uxa-backlog", UxaBacklog);
