// Trends: period stats, logged events as assist chips, four weekly charts, then what is moving:
// personas, pains, searches, channels and tasks. The old tables become lists with trailing numbers.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, raw, type Data } from "./ui";
import { periodStats } from "./overview";

export class UxaTrends extends LightView {
  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), t = d.trends, w = t.weeks, ann = t.annotations;
    const s = (key: string) => w.map((x: Data) => x[key]);
    const chart = (title: string, series: Data[], fmt?: (v: number) => string) =>
      raw(H.lineChart({ weeks: w, annotations: ann, title, series, ...(fmt ? { fmt } : {}) }));
    const moving = t.pains.filter((p: Data) => Math.min(p.exposed_visitors.current, p.exposed_visitors.previous) >= 20).slice(0, 8);
    const friction = { basis: d.available.click_signals ? "measured" : "derived", confidence: "medium",
      why: d.available.click_signals ? "Click-level friction from session analytics plus GA4 behaviour." : "Derived from GA4 behaviour only." };
    return html`
      ${pageHeader("Trends", `${periodLine(d)}. The weekly charts show all ${w.length} stored weeks; a dashed line is the week in progress.`, exportMenu(this, "trends"), filterRow(this, "trends"))}
      ${periodStats(d, (tab) => this.go(tab))}
      ${ann.length ? html`<section class="m3-card">${cardHead("flag", "Logged events", html`<span class="m3-hint">Marked on every chart</span>`)}
        <div class="m3-chips-inline">${ann.map((a: Data) => html`<span class="m3-assist">${icon(H.KIND_ICON[a.kind] || "flag", "sm")}
          <strong>${a.label}</strong>&nbsp;${H.fmtDate(a.start)}${a.end ? ` to ${H.fmtDate(a.end)}` : " onward"}</span>`)}</div></section>` : nothing}
      <div class="m3-charts">
        <section class="m3-card">${cardHead("users", "Visitors per week")}${chart("Visitors per week",
          [{ name: "Active visitors", values: s("visitors"), color: "var(--series-1)" }, { name: "New visitors", values: s("new_visitors"), color: "var(--series-2)" }])}</section>
        <section class="m3-card">${cardHead("target", "Key conversion rate", html`<md-text-button class="m3-head-action" @click=${() => this.go("conversions")}>How it's counted</md-text-button>`)}${chart("Conversion rate per week",
          [{ name: "Conversion rate", values: s("conversion_rate"), color: "var(--series-1)" }], (v) => H.pct(v))}
          <p class="m3-note">Each point counts one week's visitors and visits, so it sits below the ${t.periods.days}-day rate of ${H.pct(d.metrics.conversion_rate, 1)}:
            over a longer period people have more visits in which to convert.</p></section>
        <section class="m3-card">${cardHead("circle-check", "Task success rate", d.tasks[0] ? raw(H.ev(d.tasks[0].claims.success)) : nothing)}${chart("Task success per week",
          [{ name: "Task success", values: s("task_success_rate"), color: "var(--series-1)" }], (v) => H.pct(v))}</section>
        <section class="m3-card">${cardHead("triangle-alert", "Friction signals per visit", raw(H.ev(friction)))}${chart("Friction per visit per week",
          [{ name: "Friction per visit", values: s("friction_per_session"), color: "var(--series-1)" }], (v) => v.toFixed(2))}</section>
      </div>
      <div class="m3-grid-2">
        ${!d._persona ? html`<section class="m3-card">${cardHead("users", "How each persona develops", html`<span class="m3-hint">Active visitors in this period against the ${t.periods.days} days before</span>`)}
          <ul class="m3-list sparks">${d.personas.filter((p: Data) => !d._group || (d._group.personas || []).includes(p.id)).map((p: Data) => { const r = t.personas.find((x: Data) => x.id === p.id) || {}; return html`<li>
            <button class="m3-list-item interactive" data-scope=${p.id} style="--gc:${H.gc(p.group)}">
              <span class="m3-lead">${raw(legacy()!.avatar(p, 40))}</span>
              <div class="m3-list-text"><div class="m3-list-headline">${p.alias}</div><div class="m3-list-supporting">${p.title}</div></div>
              <span class="m3-spark">${raw(H.sparkline(r.weekly || [], H.gc(p.group)))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${H.num(r.current)}</strong>${raw(H.delta(r.change, null))}</span></button></li>`; })}</ul></section>` : nothing}
        <section class="m3-card">${cardHead("activity", "Pains on the move", html`<span class="m3-hint">Share of visitors on that page who hit it</span>`)}
          ${moving.length ? html`<ul class="m3-list divided sparks">${moving.map((p: Data) => {
            const up = ["rising", "new"].includes(p.direction), down = ["falling", "resolved"].includes(p.direction);
            const tone = up ? "negative" : down ? "positive" : "neutral";
            const ev = p.linked_event && Math.min(p.exposed_visitors.current, p.exposed_visitors.previous) >= 40 ? p.linked_event : null;
            return html`<li class="m3-list-item">
              <span class="m3-lead tone-${tone}">${icon(up ? "trending-up" : down ? "trending-down" : "minus")}</span>
              <div class="m3-list-text"><div class="m3-list-headline wrap">${p.statement}</div>
                <div class="m3-list-supporting">${icon(H.SIGNAL_ICON[p.signal] || "triangle-alert", "sm")} ${H.short(p.signal_label || p.signal)}</div>
                ${ev ? html`<div class="m3-chips-inline"><span class="m3-assist plain">${icon(H.KIND_ICON[ev.kind] || "flag", "sm")}Changed around “${ev.label}”, ${H.fmtDate(ev.start)} ${raw(H.ev(ev.claim, { compact: true }))}</span></div>` : nothing}</div>
              <span class="m3-spark">${raw(H.sparkline(p.weekly, up ? "var(--bad)" : down ? "var(--good)" : "var(--ink-3)"))}</span>
              <span class="m3-trailing m3-num-stack"><strong>${H.pct(p.current_share)}</strong><span class="m3-hint">was ${H.pct(p.previous_share)}</span></span></li>`; })}</ul>`
            : html`<p class="m3-supporting">No significant changes.</p>`}</section>
      </div>
      <div class="m3-grid-3">
        <section class="m3-card">${cardHead("search", "Searches gaining ground")}
          ${raw(H.bars(H.dedupeTerms(t.searches).slice(0, 8).map((x: Data) => ({ ...x, label: x.term })), { value: "current", icon: () => "search",
            tip: (r: Data) => `${r.term}: ${r.current} visitors in this period (was ${r.previous})` }))}
          <p class="m3-note">Visitors who searched for it in this period, sorted by growth.</p></section>
        <section class="m3-card">${cardHead("share-2", "Channel mix")}
          <ul class="m3-list dense">${t.channels.map((c: Data) => html`<li class="m3-list-item">
            <span class="m3-lead">${icon(H.CHANNEL_ICON[c.channel] || "link")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${H.cap(c.channel)}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${H.pct(c.current_share)}</strong>${raw(H.delta(c.change, null))}</span></li>`)}</ul>
          <p class="m3-note">Share of visitors arriving through each channel at least once in this period, so the shares add up to more than 100%.</p></section>
        <section class="m3-card">${cardHead("list-checks", "Task success change", html`<span class="m3-hint">Against the ${t.periods.days} days before</span>`)}
          <ul class="m3-list dense no-lead">${t.tasks.map((x: Data) => html`<li class="m3-list-item">
            <div class="m3-list-text"><div class="m3-list-headline wrap">${x.label}</div></div>
            <span class="m3-trailing m3-num-stack"><strong>${H.pct(x.current)}</strong>${raw(H.delta(x.change_points, true, { points: true }))}</span></li>`)}</ul></section>
      </div>`;
  }
}
customElements.define("uxa-trends", UxaTrends);
