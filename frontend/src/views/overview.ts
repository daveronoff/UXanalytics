// Overview, as an M3 feed with a supporting pane: headline numbers, then what changed and why
// (insight cards with lists), and beside it the persona groups as a list to focus on.
import "@material/web/button/filled-button.js";
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, raw, statRow, type Data } from "./ui";

export function periodStats(d: Data, open?: (tab: string) => void) {
  const per = d.trends.periods, H = h();
  if (!per || !per.current) return nothing;
  const c = per.current, p = per.previous;
  const pts = (a: number | null, b: number | null, hib: boolean) => (a == null || b == null ? H.delta(null) : H.delta(a - b, hib, { points: true }));
  return statRow([
    { icon: "users", label: "Visitors", value: H.num(c.visitors), delta: H.delta(per.change.visitors, true) },
    { icon: "target", label: "Key conversion rate", value: H.pct(c.conversion_rate, 1), delta: pts(c.conversion_rate, p.conversion_rate, true),
      open: open && (() => open("conversions")), hint: "See which goals it counts and how it is defined" },
    { icon: "circle-check", label: "Task success rate", value: H.pct(c.task_success_rate), delta: pts(c.task_success_rate, p.task_success_rate, true) },
    { icon: "triangle-alert", label: "Friction signals per visit", value: (c.friction_per_session ?? 0).toFixed(2), delta: H.delta(per.change.friction_per_session, false) },
    { icon: "layers", label: "Pages per visit", value: (c.pages_per_session ?? 0).toFixed(1), delta: H.delta(per.change.pages_per_session, null) },
  ]);
}

export function insightCards(ins: Data) {
  const H = h();
  return ins.groups.map((g: Data) => {
    const items = ins.items.filter((i: Data) => i.group === g.id);
    if (!items.length) return nothing;
    return html`<section class="m3-card">${cardHead(g.icon, g.label)}
      <ul class="m3-list">${items.map((i: Data) => html`<li class="m3-list-item">
        <span class="m3-lead tone-${i.tone}">${icon(H.TONE_ICON[i.tone])}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${i.title}</div>
          <div class="m3-list-supporting">${i.text} ${i.basis !== "measured" ? raw(H.ev({ basis: i.basis, confidence: i.confidence, why: "" }, { compact: true })) : nothing}</div></div>
      </li>`)}</ul></section>`;
  });
}

export class UxaOverview extends LightView {
  private groupsPane(d: Data) {
    const H = h(), u = window.uxa!;
    return html`<section class="m3-card m3-pane">
      ${cardHead("users", "Persona groups")}
      <p class="m3-supporting">Choose a persona group or an individual persona to focus every section.${d.metrics?.bounced_visitors ? ` Shows ${H.num(d.metrics.engaged_visitors)} engaged visitors (${H.num(d.metrics.bounced_visitors)} single-page exits excluded).` : ""}</p>
      ${d.groups?.length ? html`<div class="m3-share-ribbon" aria-hidden="true">${d.groups.map((g: Data) => html`<span style="width:${Math.max(2, Math.round(100 * g.share))}%;background:${H.gc(g)}" title="${g.label}: ${H.pct(g.share)}"></span>`)}</div>` : nothing}
      <div class="m3-pgroups">
      ${d.groups.map((g: Data) => html`<section class="m3-pgroup" aria-labelledby=${`og-${g.id}`}>
        <h3 class="m3-pgroup-head" id=${`og-${g.id}`} style="--gc:${H.gc(g)};--gshape:var(--md-shape-${H.gshape(g)})">
          <button type="button" class="m3-pgroup-btn" data-scope=${`group:${g.id}`}>
            <span class="m3-swatch sm">${icon(g.icon)}</span><span class="m3-pgroup-name">${g.label}</span>
            <span class="m3-pgroup-share">${H.pct(g.share)} of engaged visitors</span></button></h3>
        <ul class="m3-list dense m3-pgroup-list">${g.personas.map((id: string) => {
          const p = d.personas.find((x: Data) => x.id === id);
          return html`<li><button class="m3-list-item interactive" data-scope=${p.id} style="--gc:${H.gc(p.group)}">
            <span class="m3-lead">${raw(u.avatar(p, 40))}</span>
            <span class="m3-list-text"><span class="m3-list-headline">${p.alias}</span><span class="m3-list-supporting">${p.title}</span></span>
            <span class="m3-trailing">${H.pct(p.share)}</span></button></li>`;
        })}</ul></section>`)}
      </div>
    </section>`;
  }

  private groupBanner(d: Data, g: Data) {
    const H = h();
    const members = g.personas.map((id: string) => d.personas.find((x: Data) => x.id === id)).filter(Boolean);
    return html`<section class="m3-card m3-hero" style="--gc:${H.gc(g)};--gshape:var(--md-shape-${H.gshape(g)})">
      <span class="m3-swatch lg">${icon(g.icon)}</span>
      <div class="m3-hero-text"><h2 class="m3-title-large">${g.label}</h2>
        <p class="m3-supporting">${H.num(g.visitors)} visitors, ${H.pct(g.share)} of engaged visitors · ${members.length} persona${members.length === 1 ? "" : "s"}</p>
        <div class="m3-group-members">${members.map((p: Data) => html`<button type="button" class="m3-member-pill" data-scope=${p.id} style="--gc:${H.gc(g)}">
          ${p.alias} <span>${H.pct(p.share)}</span></button>`)}</div>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("journeys")}>Journey map</md-filled-button>
          <md-text-button @click=${() => this.go("personas")}>Open group in Personas</md-text-button>
          <md-text-button @click=${() => this.go("overview", "all")}>Show all visitors</md-text-button></div></div>
    </section>`;
  }

  private personaBanner(p: Data) {
    const H = h(), u = window.uxa!;
    return html`<section class="m3-card m3-hero" style="--gc:${H.gc(p.group)}">
      ${raw(u.avatar(p, 72))}
      <div class="m3-hero-text"><h2 class="m3-title-large">${p.alias}, ${p.title} ${raw(H.ev(p.claims.identity))}</h2>
        <p class="m3-supporting">${icon(p.group.icon, "sm")} ${p.group.label}, ${H.num(p.visitors)} visitors, ${H.pct(p.share)} of engaged visitors</p>
        <p>${p.summary}</p>
        <div class="m3-actions"><md-filled-button @click=${() => this.go("personas")}>Open persona</md-filled-button>
          <md-text-button @click=${() => this.go("overview", "all")}>Show all visitors</md-text-button></div></div>
    </section>`;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const p = d._persona, g = d._group;
    return html`
      ${pageHeader("Overview", periodLine(d), exportMenu(this, "overview", "Print the report or save it as PDF"), filterRow(this, "overview"))}
      ${p ? this.personaBanner(p) : g ? this.groupBanner(d, g) : nothing}
      ${d.has_demo === false && !d.metrics?.visitors && !d.personas?.length ? html`<section class="m3-card m3-banner">${icon("database")}
        <p><strong>No visits for this site yet.</strong> ${legacy()?.can("admin")
          ? "Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data."
          : "An admin needs to connect a data source first. Every page fills in once there is data."}</p>
        ${legacy()?.can("admin") ? html`<md-text-button @click=${() => this.go("connectors", "all")}>Open connectors</md-text-button>` : nothing}</section>` : nothing}
      ${periodStats(d, (tab) => this.go(tab))}
      <div class="m3-feed ${p || g ? "single" : ""}">
        <div class="m3-feed-main">${insightCards(d.insights)}</div>
        ${p || g ? nothing : html`<aside class="m3-feed-side" aria-label="Persona groups">${this.groupsPane(d)}</aside>`}
      </div>
      <h2 class="m3-section-title">Who they are</h2>
      ${raw(h().whoCards(d, p))}`;
  }
}
customElements.define("uxa-overview", UxaOverview);
