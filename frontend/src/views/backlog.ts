// Backlog (/backlog): every pain of the period in one list, ranked by the key conversions it likely
// costs, then by severity. "Copy as issue text" puts the pain with its evidence, persona and period on the
// clipboard. Jira and Azure DevOps buttons are hidden for now: the app does no ticket management yet
// (see the app review plan). trackerUrl() and the tracker settings stay in place for when that returns.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "../components/select-chip";
import { legacy, periodQuery } from "../state";
import { getJson, send } from "../api";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, statRow, type Data } from "./ui";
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
    personaFocus() ? `Persona focus: ${personaFocus()}` : "",
    `Signal: ${p.signal_label}${p.basis === "derived" ? " (derived from behaviour)" : ""}.`,
    p.path ? `Page: ${p.path}` : "",
    lost ? `Estimated cost: about ${lost} key conversion${lost === 1 ? "" : "s"} in this period (those with the pain converted at ${H.pct(p.impact.rate_with)}, those without at ${H.pct(p.impact.rate_without)}; an estimate, not proof).`
      : p.impact ? "Estimated cost: no conversion loss seen." : "",
    `Severity: ${p.severity} (${severityTier(Number(p.severity) || 0).label}; % of visitors × signal weight, higher is worse).`,
    "",
    `Evidence in UX Analytics: ${backlogLink()}`,
  ].filter((x, i, a) => x !== "" || (a[i - 1] !== "" && i > 0));
  const title = p.statement.length > 110 ? `${p.statement.slice(0, 107).trimEnd()}…` : p.statement;
  return { title, body: lines.join("\n") };
}

/** The persona focus of the app, if one is chosen ("" for all visitors). */
function personaFocus(): string {
  const scope = legacy()?.state().scope;
  return scope && scope !== "all" ? scope : "";
}

/** A link back to this backlog with the same persona focus and period the issue text was copied from. */
function backlogLink(): string {
  const st = legacy()?.state();
  const qs = new URLSearchParams();
  if (st?.scope && st.scope !== "all") qs.set("persona", st.scope);
  if (st?.period) qs.set("period", st.period);
  return `${location.origin}/pains${qs.toString() ? `?${qs}` : ""}`;
}

export function trackerUrl(t: Data, title: string, body: string): string | null {
  if (!t || !t.tool || !t.url) return null;
  const e = encodeURIComponent;
  if (t.tool === "jira") return `${t.url}/secure/CreateIssueDetails!init.jspa?pid=${e(t.project)}&issuetype=${e(t.issue_type)}&summary=${e(title)}&description=${e(body)}`;
  if (t.tool === "azure") return `${t.url}/${e(t.project)}/_workitems/create/${e(t.issue_type)}?[System.Title]=${e(title)}&[System.Description]=${e(body.replace(/\n/g, "<br>"))}`;
  return null;
}

/** A drafted user story as text to paste into a tracker. */
export function storyText(s: Data): string {
  const lines = [s.title, "", s.story, "", s.context, "", `Hypothesis: ${s.hypothesis}`, `Check first: ${s.validate_first}`, "",
    "Acceptance criteria:", ...(s.acceptance_criteria || []).map((c: string) => `- ${c}`), "",
    `Success measure: ${s.measure?.metric} (now ${s.measure?.baseline}, target ${s.measure?.target})`];
  if (s.effort_guess) lines.push(`Effort guess: ${s.effort_guess}`);
  if ((s.open_questions || []).length) lines.push("", "Open questions:", ...s.open_questions.map((q: string) => `- ${q}`));
  lines.push("", `Drafted by ${s.model_name} from UX Analytics data (${s.period}). Evidence: ${backlogLink()}`);
  return lines.join("\n");
}

export class UxaBacklog extends LightView {
  static properties = { ...LightView.properties, signal: { state: true }, ai: { state: true }, drafting: { state: true }, open: { state: true } };
  signal = signalFilter;
  /** {ai_on, stories} from the server */
  ai: Data | null = null;
  /** the pain whose story is being drafted */
  drafting = "";
  /** pains whose story is shown */
  open: Set<string> = new Set();
  private asked = false;

  connectedCallback() {
    super.connectedCallback();
    if (!this.asked) { this.asked = true; this.loadStories(); }
  }

  private async loadStories() {
    try { this.ai = await getJson("/api/backlog/stories"); } catch { this.ai = null; }
  }

  private toggle(id: string) {
    const o = new Set(this.open);
    if (o.has(id)) o.delete(id); else o.add(id);
    this.open = o;
  }

  private async draft(p: Data) {
    this.drafting = p.id;
    try {
      const q = periodQuery();
      const st = await send("POST", `/api/backlog/stories${q ? `?${q}` : ""}`, { pain_id: p.id });
      this.ai = { ...(this.ai || {}), stories: { ...(this.ai?.stories || {}), [p.id]: st } };
      this.open = new Set([...this.open, p.id]);
    } catch (err) {
      window.uxaUI?.alert("Could not draft the story", err instanceof Error ? err.message : String(err));
    } finally { this.drafting = ""; }
  }

  private async copyStory(s: Data) {
    try { await navigator.clipboard.writeText(storyText(s)); window.uxaUI?.snackbar("Story copied. Paste it into a new issue."); }
    catch { window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Select the story text and copy it by hand."); }
  }

  private story(s: Data) {
    const H = h(), admin = !!legacy()?.can("admin");
    return html`<div class="uxa-story" role="region" aria-label="Drafted user story">
      <p class="uxa-story-title">${s.title}</p>
      <p class="m3-body"><strong>${s.story}</strong></p>
      <p class="m3-body">${s.context}</p>
      <dl class="m3-facts">
        <div><dt>Likely cause</dt><dd>${s.hypothesis}</dd></div>
        <div><dt>Check first</dt><dd>${s.validate_first}</dd></div>
        <div><dt>Success measure</dt><dd>${s.measure?.metric}<div class="m3-hint">now ${s.measure?.baseline}, target ${s.measure?.target}</div></dd></div>
        ${s.effort_guess ? html`<div><dt>Effort guess</dt><dd>${s.effort_guess}</dd></div>` : nothing}
      </dl>
      <h4 class="m3-subhead">Acceptance criteria</h4>
      <ul class="uxa-story-list">${(s.acceptance_criteria || []).map((c: string) => html`<li>${c}</li>`)}</ul>
      ${(s.open_questions || []).length ? html`<h4 class="m3-subhead">Open questions</h4>
        <ul class="uxa-story-list">${s.open_questions.map((q: string) => html`<li>${q}</li>`)}</ul>` : nothing}
      <p class="m3-hint uxa-story-foot">${icon("sparkles", "sm")}<span>Drafted by ${s.model_name} on ${H.fmtDateTime(s.generated_at)} from this pain's numbers for ${s.period}.
        A starting point: edit it in your tracker.${admin && s.cost_usd != null ? ` Cost: $${Number(s.cost_usd).toFixed(3)}.` : ""}</span></p>
    </div>`;
  }

  private async copy(p: Data) {
    const t = issueText(p, this.data, h());
    try { await navigator.clipboard.writeText(`${t.title}\n\n${t.body}`); window.uxaUI?.snackbar("Copied. Paste it into a new issue."); }
    catch { window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Select the text of the pain and copy it by hand."); }
  }

  private row(p: Data, rank: number, maxSev: number) {
    const H = h(), i = p.impact;
    const tier = severityTier(Number(p.severity) || 0);
    const story = this.ai?.stories?.[p.id];
    const shown = !!story && this.open.has(p.id);
    const canDraft = !!this.ai?.ai_on && !!legacy()?.can("editor");
    return html`<li class="m3-list-item m3-backlog-row">
      <span class="m3-backlog-rank" aria-label=${`Rank ${rank}`}>${rank}</span>
      <div class="m3-list-text">
        <div class="m3-list-headline wrap m3-pain-headline">${p.statement}</div>
        <div class="m3-list-supporting">${icon(H.SIGNAL_ICON[p.signal] || "triangle-alert", "sm")} ${H.short(p.signal_label)} · ${H.num(p.visitors)} visitors (${H.pct(p.share, 1)}) · Severity ${Number(p.severity).toFixed(1)} (${tier.label})</div>
        <div class="m3-actions start">
          <md-text-button @click=${() => this.copy(p)}><span slot="icon">${icon("content-copy")}</span>Copy as issue text</md-text-button>
          ${story ? html`
            <md-text-button @click=${() => this.toggle(p.id)} aria-expanded=${shown ? "true" : "false"}><span slot="icon">${icon("sparkles", "", false)}</span>${shown ? "Hide user story" : "Show user story"}</md-text-button>
            ${shown ? html`<md-text-button @click=${() => this.copyStory(story)}><span slot="icon">${icon("content-copy")}</span>Copy story</md-text-button>` : nothing}`
          : nothing}
          ${canDraft ? html`<md-text-button @click=${() => this.draft(p)} ?disabled=${!!this.drafting}>
            <span slot="icon">${icon("sparkles", "", false)}</span>${this.drafting === p.id ? "Drafting…" : story ? "Draft again" : "Draft user story"}</md-text-button>` : nothing}
        </div>
        ${story && shown ? this.story(story) : nothing}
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
    return html`
      ${pageHeader("Backlog", `${periodLine(d, false)}. Every pain, ranked by the key conversions it likely costs, then by severity. Copy any item as issue text, with its evidence and the persona and period you are looking at${this.ai?.ai_on ? ", or let Claude draft a user story from it" : ""}.`,
        exportMenu(this, "pains"), filterRow(this, "backlog", Object.keys(bySignal).length > 1 ? html`<uxa-select-chip label="Signal" icon="triangle-alert" .value=${this.signal}
          .options=${Object.entries(bySignal).map(([s, rows]) => ({ value: s, label: H.short(rows[0].signal_label), count: rows.length, icon: H.SIGNAL_ICON[s] || "triangle-alert" }))}
          @change=${(e: CustomEvent<string>) => { this.signal = signalFilter = e.detail; }}></uxa-select-chip>` : nothing))}
      ${statRow([
        { icon: "list-checks", label: "Pains ranked", value: ranked.length },
        { icon: "triangle-alert", label: "Signals", value: Object.keys(bySignal).length },
        { icon: "target", label: "With conversion gap", value: withLoss.length, hint: topLost ? `Largest single gap: ≈ ${H.num(topLost)}` : "No conversion gap estimated" },
      ])}
      <section class="m3-card">${cardHead("list-checks", "Ranked by impact", html`<span class="m3-hint">${shown.length} of ${ranked.length}</span>`)}
        ${shown.length ? html`<ol class="m3-list divided m3-backlog">${shown.map((p) => this.row(p, ranked.indexOf(p) + 1, maxSev))}</ol>`
          : html`<p class="m3-supporting">No pains found for this selection.</p>`}
        <p class="m3-note">Conversions lost: of the visitors who were there, those with the pain reached a key conversion less often than those without;
          the difference times the visitors affected. An estimate for this period, not proof that a fix wins them back.</p>
      </section>`;
  }
}
customElements.define("uxa-backlog", UxaBacklog);
