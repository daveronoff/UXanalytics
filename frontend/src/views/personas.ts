// Personas, as the M3 list-detail canonical layout: the persona list (grouped) on the left, the chosen
// persona on the right. On compact windows only one pane shows: the list, or the detail with a back button.
// Choosing a persona sets the persona focus, the same filter the top app bar shows, so every section follows.
import { html, nothing } from "lit";
import "@material/web/tabs/tabs.js";
import "@material/web/tabs/secondary-tab.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import { legacy } from "../legacy";
import { openSedcardManager } from "../components/sedcard-manager";
import { LightView, cardHead, exportMenu, h, icon, pageHeader, periodLine, periodRow, raw, statRow, type Data } from "./ui";
import { fitExplainer, fitParts, fitPct, fitStrength } from "./fit";

const TABS = ["Profile", "Jobs and pains", "Journey", "Evidence"] as const;

export class UxaPersonas extends LightView {
  static properties = { ...LightView.properties, tab: { state: true }, sortBy: { state: true } };
  tab = 0;
  sortBy: "share" | "conv" | "friction" = "share";

  private sortedGroups(d: Data): Data[] {
    const gs = [...(d.groups || [])];
    if (this.sortBy === "conv") return gs.sort((a, b) => (b.metrics?.conversion_rate || 0) - (a.metrics?.conversion_rate || 0));
    if (this.sortBy === "friction") return gs.sort((a, b) => (b.metrics?.friction_per_session || 0) - (a.metrics?.friction_per_session || 0));
    return gs.sort((a, b) => (b.share || 0) - (a.share || 0));
  }

  private list(d: Data) {
    const H = h(), u = window.uxa!;
    return html`<nav class="m3-card m3-list-pane" aria-label="Personas">
      ${this.sortedGroups(d).map((g: Data) => {
        const gKey = `group:${g.id}`, gOn = this.scope === gKey;
        return html`<section class="m3-pgroup" aria-labelledby=${`pg-${g.id}`}>
        <h2 class="m3-pgroup-head" id=${`pg-${g.id}`} style="--gc:${H.gc(g)};--gshape:var(--md-shape-${H.gshape(g)})">
          <button type="button" class="m3-pgroup-btn ${gOn ? "selected" : ""}" aria-current=${gOn ? "true" : "false"}
            @click=${(e: Event) => { this.tab = 0; this.go("personas", gOn ? "all" : gKey, gOn ? null : (e.currentTarget as Element)); }}>
            <span class="m3-swatch sm">${icon(g.icon)}</span><span class="m3-pgroup-name">${g.label}</span>
            <span class="m3-pgroup-share">${H.pct(g.share)} of engaged visitors</span></button></h2>
        <ul class="m3-list m3-pgroup-list">${g.personas.map((id: string) => {
          const p = d.personas.find((x: Data) => x.id === id), on = id === this.scope;
          return html`<li><button class="m3-list-item interactive ${on ? "selected" : ""}" aria-current=${on ? "true" : "false"}
              style="--gc:${H.gc(p.group)}" @click=${(e: Event) => { this.tab = 0; this.go("personas", on ? "all" : p.id, on ? null : (e.currentTarget as Element)); }}>
            <span class="m3-lead">${raw(u.avatar(p, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${p.alias}
              ${p.continuity && p.continuity.emerging ? html`<span class="m3-badge-new">New</span>` : nothing}</span>
              <span class="m3-list-supporting">${p.title}</span></span>
            <span class="m3-trailing">${H.pct(p.share)}</span></button></li>`;
        })}</ul></section>`;
      })}
    </nav>`;
  }

  private groupDetail(d: Data, g: Data) {
    const H = h(), u = window.uxa!, col = H.gc(g);
    const members = g.personas.map((id: string) => d.personas.find((x: Data) => x.id === id)).filter(Boolean);
    return html`<article class="m3-detail" aria-label=${`Persona group ${g.label}`} style="--gc:${col};--gshape:var(--md-shape-${H.gshape(g)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${() => this.go("personas", "all")}>${icon("arrow-back")}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        <span class="m3-swatch lg">${icon(g.icon)}</span>
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${g.label}</h2>
          <p class="m3-supporting">${H.num(g.visitors)} visitors, ${H.pct(g.share)} of engaged visitors · ${members.length} persona${members.length === 1 ? "" : "s"}</p>
          <p class="m3-body-large">Aggregated behaviour for all personas in ${g.label}. Choose any persona below to inspect their individual journeys, jobs and pains.</p>
          <div class="m3-actions">
            <md-filled-button @click=${() => this.go("journeys")}>Group journey map</md-filled-button>
            <md-text-button @click=${() => this.go("jobs")}>Jobs to be done</md-text-button>
            <md-text-button @click=${() => this.go("pains")}>Pains and needs</md-text-button>
            <md-text-button @click=${() => this.go("personas", "all")}>Show all visitors</md-text-button></div>
        </div>
      </section>
      ${g.metrics ? statRow([
        { icon: "target", label: "Converts", value: H.pct(g.metrics.conversion_rate) },
        { icon: "circle-check", label: "Task success", value: H.pct(g.metrics.task_success_rate) },
        { icon: "triangle-alert", label: "Friction per visit", value: (g.metrics.friction_per_session ?? 0).toFixed(2) },
        { icon: "layers", label: "Pages per visit", value: (g.metrics.pages_per_session ?? 0).toFixed(1) },
      ], "compact") : nothing}
      <section class="m3-card">${cardHead("users", `Personas in ${g.label}`)}
        <ul class="m3-list divided">${members.map((p: Data) => html`<li class="m3-list-item">
          <span class="m3-lead">${raw(u.avatar(p, 44))}</span>
          <div class="m3-list-text">
            <div class="m3-list-headline">${p.alias}, ${p.title}</div>
            <div class="m3-list-supporting">${H.num(p.visitors)} visitors (${H.pct(p.share)}) · Converts ${H.pct(p.metrics.conversion_rate)} · Task success ${H.pct(p.metrics.task_success_rate)}</div>
            <div class="m3-actions" style="margin-top:8px">
              <md-text-button @click=${() => this.go("personas", p.id)}>Open profile</md-text-button>
              <md-text-button @click=${() => this.go("journeys", p.id)}>Journey</md-text-button>
              <md-text-button @click=${() => this.go("jobs", p.id)}>Jobs</md-text-button>
              <md-text-button @click=${() => this.go("pains", p.id)}>Pains</md-text-button>
            </div>
          </div>
          <span class="m3-trailing">${H.pct(p.share)}</span>
        </li>`)}</ul>
      </section>
    </article>`;
  }

  private empty(d: Data) {
    const H = h();
    return html`<div class="m3-detail-empty">
      <section class="m3-card m3-empty">${icon("users", "lg")}
        <h2 class="m3-title-large">Choose a persona</h2>
        <p class="m3-supporting">Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is
          matched to the hypothesis it fits best. The marker next to each name shows how sure that match is.</p></section>
      ${d.unsupported_hypotheses.length ? html`<section class="m3-card outlined">${cardHead("circle-x", "Hypotheses without their own behaviour group")}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${d.unsupported_hypotheses.map((x: Data) => html`<li class="m3-list-item"><span class="m3-lead tone-neutral">${icon("user")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${x.alias}, ${x.title} ${raw(H.ev({ basis: "assumption", confidence: "low", why: x.rationale, validate: x.validate }))}</div>
          <div class="m3-list-supporting">${x.summary || ""} ${unmatchedNote(x, H)}</div></div></li>`)}</ul></section>` : nothing}
      ${raw(H.continuityCard(d))}
      <p class="m3-supporting">${icon("id-card", "sm")} Upload your team's own persona sedcards in
        <a href="/connectors" data-tab-link="connectors" data-anchor="sedcards">Connectors</a>.</p>
    </div>`;
  }

  private detail(d: Data, p: Data, isScoped = true) {
    const H = h(), u = window.uxa!, col = H.gc(p.group);
    const chg = p.trend && p.trend.change;
    const source = p.identity_source === "team" ? ", named from your sedcard" : p.identity_source === "unexplained" ? ", not explained by any hypothesis" : "";
    return html`<article class="m3-detail" aria-label=${`Persona ${p.alias}`} style="--gc:${col};--gshape:var(--md-shape-${H.gshape(p.group)})">
      <div class="m3-detail-top">
        <md-icon-button class="m3-back" aria-label="All personas" @click=${() => this.go("personas", "all")}>${icon("arrow-back")}</md-icon-button>
      </div>
      <section class="m3-card m3-hero">
        ${raw(u.avatar(p, 84))}
        <div class="m3-hero-text">
          <h2 class="m3-headline-small">${p.alias}, ${p.title} ${raw(H.ev(p.claims.identity))}</h2>
          <p class="m3-supporting">${icon(p.group.icon, "sm")} ${p.group.label}, ${H.num(p.visitors)} visitors, ${H.pct(p.share)} of engaged visitors${source}</p>
          <p class="m3-body-large">${p.summary}</p>
          <div class="m3-actions">
            <md-filled-button @click=${() => this.go("journeys", p.id)}>Journey map</md-filled-button>
            <button type="button" class="m3-btn-sec" @click=${() => this.go("jobs", p.id)}>Jobs</button>
            <button type="button" class="m3-btn-sec" @click=${() => this.go("pains", p.id)}>Pains</button>
            ${isScoped ? html`<md-text-button @click=${() => this.go("personas", "all")}>Show all visitors</md-text-button>` : nothing}</div>
        </div>
      </section>
      ${statRow([
        { icon: "target", label: "Converts", value: H.pct(p.metrics.conversion_rate) },
        { icon: "circle-check", label: "Task success", value: H.pct(p.metrics.task_success_rate) },
        { icon: "triangle-alert", label: "Friction / visit", value: p.metrics.friction_per_session },
        { icon: "gauge", label: "Intent (0–100)", value: p.metrics.avg_intent },
        { icon: "trending-up", label: "30-day change", value: chg == null ? "–" : `${chg > 0 ? "+" : ""}${Math.round(100 * chg)}%` },
      ], "compact")}
      <md-tabs aria-label="Persona details" .activeTabIndex=${this.tab} @change=${(e: Event) => { this.tab = (e.target as HTMLElement & { activeTabIndex: number }).activeTabIndex; }}>
        ${TABS.map((t) => html`<md-secondary-tab>${t}</md-secondary-tab>`)}
      </md-tabs>
      <div class="m3-tab-panel" role="tabpanel" aria-label=${TABS[this.tab]}>${this.panel(d, p)}</div>
    </article>`;
  }

  private panel(d: Data, p: Data) {
    const H = h(), col = H.gc(p.group);
    switch (this.tab) {
      case 0: return raw(H.whoCards(d, p));
      case 1: return html`<div class="m3-grid-2">
        <section class="m3-card">${cardHead("target", "Jobs to be done", raw(H.ev(p.claims.jobs)))}${p.jobs.length ? html`<ol class="m3-numbered">${p.jobs.map((j: string) => html`<li>${j}</li>`)}</ol>`
            : html`<p class="m3-supporting">No task fits this role yet or reaches 10% of this persona.</p>`}
          ${alsoSeen(p.jobs_also_seen, H)}</section>
        <section class="m3-card">${cardHead("list-checks", "Tasks and how well they go", p.tasks[0] ? raw(H.ev(p.tasks[0].claims.success)) : nothing)}
          ${raw(H.bars(p.goals, { label: "task", value: "success_rate", fmt: (v: number) => H.pct(v), max: 1, color: col,
            tip: (r: Data) => `${r.task}: ${H.pct(r.success_rate)} success across ${H.num(r.visitors)} visitors` }))}<p class="m3-note">Bar = task success rate.</p></section>
        <section class="m3-card">${cardHead("triangle-alert", "Pains")}
          ${p.pains.length ? html`<ul class="m3-list">${p.pains.slice(0, 5).map((x: Data) => html`<li class="m3-list-item"><span class="m3-lead tone-negative">${icon(H.SIGNAL_ICON[x.signal] || "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${x.statement}</div><div class="m3-list-supporting">${H.pct(x.share)} of this persona ${raw(H.ev(x.claims.cause, { compact: true }))}</div></div></li>`)}</ul>`
            : html`<p class="m3-supporting">No pain clears the threshold.</p>`}</section>
        <section class="m3-card">${cardHead("book-open", "Needs", raw(H.ev(p.claims.needs)))}${raw(H.bars(p.needs.content_needs.filter((n: Data) => n.core !== false).slice(0, 6), { value: "share", fmt: (v: number) => H.pct(v), max: 1, color: col }))}
          ${alsoSeen(p.needs.content_needs.filter((n: Data) => n.core === false).slice(0, 3), H)}
          ${p.needs.content_gaps.length ? html`<p class="m3-note">${icon("search-x", "sm")} ${p.needs.content_gaps_basis === "measured" ? "Searches that find nothing" : "Searches they struggle with"}: ${p.needs.content_gaps.slice(0, 4).map((g: Data) => `“${g.label || g.query}”`).join(", ")}</p>` : nothing}</section>
      </div>`;
      case 2: return html`<section class="m3-card">${cardHead("route", "Journey at a glance")}
        <ol class="m3-stage-chain">${p.journey_map.stages.map((s: Data) => html`<li class="m3-stage">
          <span class="m3-stage-icon">${icon(H.STAGE_ICON[s.stage] || "flag")}</span>
          <span class="m3-list-headline">${H.cap(s.stage)}</span>
          <span class="m3-list-supporting">${H.pct(s.share)} reach it</span>
          <span class="feel ${s.feeling}">${icon(H.FEEL_ICON[s.feeling], "sm")} ${H.cap(s.feeling)}</span></li>`)}</ol>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("journeys")}>Open ${p.alias}'s journey map</md-filled-button></div></section>`;
      default: return html`<div class="m3-stack">
        ${p.hypothesis ? html`<section class="m3-card">${cardHead("lightbulb", p.identity_source === "team"
            ? `Original hypothesis: ${p.hypothesis.alias}, ${p.hypothesis.title}` : `Our hypothesis: ${p.hypothesis.alias}, ${p.hypothesis.title}`)}
          ${p.identity_source === "team" ? html`<p class="m3-supporting">Your sedcard's name is used instead.</p>` : nothing}
          <p>${p.hypothesis.summary || ""}</p>
          <dl class="m3-defs">
            <dt>Why we assumed it</dt><dd>${p.hypothesis.rationale || ""}</dd>
            <dt>How to check</dt><dd>${p.hypothesis.validate || ""}</dd>
            <dt>Match with the data</dt><dd>${fitPct(p.hypothesis.fit.score)}, ${fitStrength(p.hypothesis.fit.score).toLowerCase()} (${fitParts(p.hypothesis.fit).toLowerCase()})</dd>
            <dt>Origin</dt><dd>${p.hypothesis.origin || ""}</dd></dl>
          <div class="m3-expanders">${fitExplainer()}</div>
          ${String(p.hypothesis.id).startsWith("draft_") ? html`<div class="m3-actions"><md-text-button data-remove-hyp=${p.hypothesis.id}>Remove this accepted draft</md-text-button></div>` : nothing}
        </section>` : nothing}
        ${p.draft ? raw(H.draftPanel(p)) : nothing}
        ${p.team_card ? html`<section class="m3-card">
          ${raw(H.teamCardPanel(p))}
          <div class="m3-actions" style="margin-top:16px">
            <md-outlined-button @click=${() => openSedcardManager({ cardId: p.team_card.card_id, edit: false })}>
              <span slot="icon">${icon("eye", "", false)}</span>View sedcard
            </md-outlined-button>
            ${legacy()?.can("editor") ? html`<md-filled-tonal-button @click=${() => openSedcardManager({ cardId: p.team_card.card_id, edit: true })}>
              <span slot="icon">${icon("pencil", "", false)}</span>Edit sedcard
            </md-filled-tonal-button>` : nothing}
          </div>
        </section>` : nothing}
        <section class="m3-card">${raw(H.historyPanel(p))}</section>
      </div>`;
    }
  }

  private overviewNotes(d: Data) {
    const H = h();
    return html`<div class="m3-detail-notes">
      ${d.unsupported_hypotheses.length ? html`<section class="m3-card outlined">${cardHead("circle-x", "Hypotheses without their own behaviour group")}
        <p class="m3-supporting">These audiences did not form a separate behaviour group in this period—either because they are too small, land on a single page, or overlap with a larger persona.</p>
        <ul class="m3-list">${d.unsupported_hypotheses.map((x: Data) => html`<li class="m3-list-item"><span class="m3-lead tone-neutral">${icon("user")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${x.alias}, ${x.title} ${raw(H.ev({ basis: "assumption", confidence: "low", why: x.rationale, validate: x.validate }))}</div>
          <div class="m3-list-supporting">${x.summary || ""} ${unmatchedNote(x, H)}</div></div></li>`)}</ul></section>` : nothing}
      ${raw(H.continuityCard(d))}
      <p class="m3-supporting">${icon("id-card", "sm")} Upload your team's own persona sedcards in
        <a href="/connectors" data-tab-link="connectors" data-anchor="sedcards">Connectors</a>.</p>
    </div>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    if (!d.personas.length) return html`${pageHeader("Personas", periodLine(d, false), undefined, periodRow(this, "personas"))}<p class="m3-supporting">Not enough active personas in this period.</p>`;
    const H = h(), p = d._persona, g = d._group;
    const preview = !p && !g ? d.personas[0] : null;
    const uploadedCount = d.cards?.uploaded || 0;
    const canEdit = legacy()?.can("editor");
    const sortBar = html`<div class="m3-filter-row" role="group" aria-label="Filters">
      <uxa-period-filter .data=${d} period=${legacy()?.state().period || ""} tab="personas"></uxa-period-filter>
      <span class="m3-sort-group" role="group" aria-label="Sort persona groups">
        ${([["share", "By share"], ["conv", "By conversion"], ["friction", "By friction"]] as const).map(([k, lbl]) => html`
          <button type="button" class="m3-sort-pill" aria-pressed=${this.sortBy === k ? "true" : "false"} @click=${() => { this.sortBy = k; }}>${lbl}</button>`)}
      </span>
      ${uploadedCount ? html`<button type="button" class="m3-assist" @click=${() => openSedcardManager()}>
        ${icon("id-card", "sm")} ${canEdit ? "Edit" : "View"} uploaded personas (${uploadedCount})
      </button>` : nothing}
    </div>`;
    return html`
      ${pageHeader("Personas", `${periodLine(d, false)}. ${d.personas.length} personas in ${d.groups.length} groups, from behaviour tested against our hypotheses.`
        + (d.metrics?.bounced_visitors ? ` ${H.num(d.metrics.engaged_visitors)} engaged visitors (${H.num(d.metrics.bounced_visitors)} single-page visits excluded).` : "")
        + (d.inactive_personas?.length ? ` Not active in this period: ${d.inactive_personas.map((x: Data) => x.alias).join(", ")}.` : ""),
        exportMenu(this, "personas", p ? `Print ${p.alias}'s brief or save it as PDF` : "Print or save as PDF"), sortBar)}
      <div class="m3-list-detail ${p || g ? "has-detail" : ""}">
        ${this.list(d)}
        <div class="m3-detail-pane">
          ${p ? this.detail(d, p, true) : g ? this.groupDetail(d, g) : preview ? html`${this.detail(d, preview, false)}${this.overviewNotes(d)}` : this.empty(d)}
        </div>
      </div>`;
  }
}
customElements.define("uxa-personas", UxaPersonas);

/** Tasks or needs a few members showed that neither fit the role nor reach 10% of the persona. */
function alsoSeen(rows: Data[] | undefined, H: ReturnType<typeof h>) {
  return rows?.length ? html`<p class="m3-note">Also seen, but not typical for this persona: ${rows.map((r: Data) => `${r.label} (${H.pct(r.share)})`).join("; ")}</p>` : nothing;
}

function unmatchedNote(x: Data, H: ReturnType<typeof h>): string {
  const overlap = x.overlaps_with ? `, overlapping with ${x.overlaps_with}.` : ", but they did not form a separate group.";
  if (x.observed_visitors) return `${H.num(x.observed_visitors)} visitors (${H.pct(x.observed_share)}) showed this role's behaviour${overlap}`;
  if (x.topic_visitors) return `${H.num(x.topic_visitors)} visitors read related pages${overlap}`;
  return x.overlaps_with ? `Its expected behaviour overlaps with ${x.overlaps_with}, who explains that group better.`
    : "Too few visitors matched this behaviour in this period.";
}
