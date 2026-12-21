// Overview: headline KPIs, sortable Persona Health Scorecard with inline visuals,
// Journey Friction Ribbon, grouped Period Insights, and Who they are cards.
import { html, nothing, svg } from "lit";
import { legacy } from "../state";
import "./briefing";
import { openPersonaShareDialog, sharePeriodFor } from "../components/persona-share-dialog";
import { LightView, cardHead, exportMenu, h, icon, pageHeader, periodLine, siteWideRow, raw, statRow, type Data } from "./ui";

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

type SortKey = "share" | "change" | "taskSuccess" | "friction" | "conv";

/** The last six complete weeks (the week in progress is left out), from the backend's week_trend.
 *  Weeks hidden for privacy (fewer than k visitors) are skipped in the line. */
function weeklySeries(p: Data): number[] {
  const wk = (p.trend?.week_trend?.points || []).filter((v: number | null): v is number => v != null);
  return wk.length >= 2 ? wk : [];
}

/** Change from the first to the last week of the same sparkline, so number, sign, colour and line agree. */
function trendChange(p: Data): number | null {
  const ch = p.trend?.week_trend?.change;
  return ch != null && Number.isFinite(ch) ? ch : null;
}

function trendTitle(p: Data): string {
  const t = p.trend?.week_trend;
  if (!t?.from || !t?.to) return "Not enough complete weeks to show a trend";
  const f = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" });
  return `Active visitors in the week of ${f(t.to)} against the week of ${f(t.from)} (complete weeks only)`;
}

function fmtSignedPct(v: number | null): string {
  if (v == null || !Number.isFinite(v)) return "–";
  const n = Math.round(v * 100);
  return `${n > 0 ? "+" : ""}${n}%`;
}

function frictionDots(val: number, maxRef: number): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  const scale = Math.max(2.0, maxRef);
  return Math.max(1, Math.min(5, Math.round((val / scale) * 5)));
}

function miniSparkline(values: number[], color: string, w = 68, hgt = 22) {
  const min = Math.min(...values) * 0.9;
  const max = Math.max(...values) * 1.06;
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 8) + 4;
    const y = hgt - 4 - ((v - min) / span) * (hgt - 8);
    return [x, y] as const;
  });
  const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return svg`<svg class="ov-spark" width=${w} height=${hgt} viewBox=${`0 0 ${w} ${hgt}`} aria-hidden="true">
    <polyline fill="none" stroke=${color} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points=${poly}></polyline>
    <circle cx=${last[0].toFixed(1)} cy=${last[1].toFixed(1)} r="2.8" fill=${color}></circle>
  </svg>`;
}

function ringGauge(rate: number, color: string) {
  const r = 10, c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, (rate || 0) / 0.25));
  const offset = c * (1 - pct);
  return svg`<svg class="ov-ring" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r=${r} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="3"></circle>
    <circle cx="13" cy="13" r=${r} fill="none" stroke=${color} stroke-width="3"
      stroke-dasharray=${c.toFixed(1)} stroke-dashoffset=${offset.toFixed(1)}
      transform="rotate(-90 13 13)" stroke-linecap="round"></circle>
  </svg>`;
}

export class UxaOverview extends LightView {
  static properties = {
    ...LightView.properties,
    sortKey: { state: true },
    sortDir: { state: true },
    groupFilter: { state: true },
    showDormant: { state: true },
  };

  sortKey: SortKey = "share";
  sortDir: 1 | -1 = -1;
  groupFilter = "all";
  showDormant = false;

  private setSort(key: SortKey) {
    if (this.sortKey === key) this.sortDir = this.sortDir === -1 ? 1 : -1;
    else { this.sortKey = key; this.sortDir = -1; }
  }

  /** Sortable Persona Health Scorecard with inline sparklines, bullet bars, friction dots & rings */
  private scorecardCard(d: Data, personas: Data[]) {
    const H = h(), u = window.uxa!;
    const avgTsPct = Math.round((d.metrics?.task_success_rate ?? 0.7) * 100);
    const maxFr = Math.max(1.5, ...personas.map((p) => p.metrics?.friction_per_session || 0));

    const valOf = (p: Data, k: SortKey): number => {
      if (k === "share") return p.share || 0;
      if (k === "change") return trendChange(p) ?? -999;
      if (k === "taskSuccess") return p.metrics?.task_success_rate ?? -1;
      if (k === "friction") return p.metrics?.friction_per_session ?? 0;
      return p.metrics?.conversion_rate ?? 0;
    };

    const filtered = personas
      .filter((p) => this.groupFilter === "all" || p.group?.id === this.groupFilter)
      .sort((a, b) => (valOf(a, this.sortKey) - valOf(b, this.sortKey)) * this.sortDir);

    // aria-sort belongs on the column header (th), not on the button inside it
    const ariaSort = (key: SortKey) => (this.sortKey === key ? (this.sortDir === -1 ? "descending" : "ascending") : "none");
    const sortBtn = (key: SortKey, label: string, alignRight = false) => {
      const on = this.sortKey === key;
      const arrow = on ? (this.sortDir === -1 ? " ↓" : " ↑") : "";
      return html`<button type="button" class="ov-sort-btn ${on ? "on" : ""} ${alignRight ? "right" : ""}"
        @click=${() => this.setSort(key)}>${label}${arrow}</button>`;
    };

    const dormant: Data[] = d.dormant_personas || [];
    const filteredDormant = this.showDormant
      ? dormant.filter((dp) => this.groupFilter === "all" || dp.group?.id === this.groupFilter)
      : [];

    return html`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Weekly sparklines over the last 6 complete weeks, task-success bullet bars (tick = ${avgTsPct}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${(d.groups?.length > 1 || dormant.length > 0) ? html`<div class="ov-group-filters" role="group" aria-label="Filter scorecard by persona group">
          ${d.groups?.length > 1 ? html`
            <button type="button" class="m3-sort-pill ${this.groupFilter === "all" ? "active" : ""}" aria-pressed=${this.groupFilter === "all" ? "true" : "false"} @click=${() => { this.groupFilter = "all"; }}>All (${personas.length})</button>
            ${d.groups.map((g: Data) => html`<button type="button" class="m3-sort-pill ${this.groupFilter === g.id ? "active" : ""}"
              aria-pressed=${this.groupFilter === g.id ? "true" : "false"} @click=${() => { this.groupFilter = this.groupFilter === g.id ? "all" : g.id; }}>${g.label}</button>`)}` : nothing}
          ${dormant.length ? html`<button type="button" class="m3-sort-pill ${this.showDormant ? "active" : ""}"
            aria-pressed=${this.showDormant ? "true" : "false"}
            @click=${() => { this.showDormant = !this.showDormant; }}>Dormant (${dormant.length})</button>` : nothing}
        </div>` : nothing}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table m3-card-table">
          <thead>
            <tr>
              <th scope="col" aria-sort=${ariaSort("share")}>${sortBtn("share", "Persona & Share")}</th>
              <th scope="col" aria-sort=${ariaSort("change")}>${sortBtn("change", "Weekly Trend")}</th>
              <th scope="col" aria-sort=${ariaSort("taskSuccess")}>${sortBtn("taskSuccess", "Task Success")}</th>
              <th scope="col" aria-sort=${ariaSort("friction")}>${sortBtn("friction", "Friction")}</th>
              <th scope="col" class="right" aria-sort=${ariaSort("conv")}>${sortBtn("conv", "Converts", true)}</th>
              <th scope="col" class="right"><span class="ov-th-plain">Profile</span></th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((p) => {
              const col = H.gc(p.group);
              const chg = trendChange(p);
              const tsPct = Math.round((p.metrics?.task_success_rate ?? 0) * 100);
              const fr = p.metrics?.friction_per_session ?? 0;
              const dots = frictionDots(fr, maxFr);
              return html`<tr>
                <td data-label="Persona & Share">
                  <button type="button" class="ov-row-persona" style="--gc:${col}" @click=${() => this.go("personas", p.id)}>
                    ${raw(u.avatar(p, 34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${p.alias}</span>
                      <span class="ov-row-sub">${H.pct(p.share)} · ${H.num(p.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td data-label="Weekly Trend">
                  <div class="ov-cell-flex" title=${trendTitle(p)}>
                    ${weeklySeries(p).length ? miniSparkline(weeklySeries(p), col) : nothing}
                    <span class="ov-num ${chg != null && chg > 0 ? "tone-pos" : chg != null && chg < 0 ? "tone-neg" : ""}">${fmtSignedPct(chg)}</span>
                  </div>
                </td>
                <td data-label="Task Success">
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${tsPct}%;background:${col}"></span>
                      <span class="ov-bullet-avg" style="left:${avgTsPct}%" title=${`Site average ${avgTsPct}%`}></span>
                    </div>
                    <span class="ov-num">${H.pct(p.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td data-label="Friction">
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1, 2, 3, 4, 5].map((i) => html`<i class=${i <= dots ? (dots >= 4 ? "hot" : "warm") : ""}></i>`)}
                    </span>
                    <span class="ov-num ${dots >= 4 ? "tone-neg" : ""}">${fr.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right" data-label="Converts">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${H.pct(p.metrics?.conversion_rate, 1)}</span>
                    ${ringGauge(p.metrics?.conversion_rate || 0, col)}
                  </div>
                </td>
                <td class="right" data-label="Profile">
                  <button type="button" class="ov-focus-btn" @click=${() => this.go("personas", p.id)} aria-label=${`Open ${p.alias}'s profile`}>Open</button>
                  <button type="button" class="ov-focus-btn" @click=${() => openPersonaShareDialog(p, sharePeriodFor(d))} aria-label=${`Share ${p.alias}'s brief`}>Share</button>
                </td>
              </tr>`;
            })}
            ${filteredDormant.map((dp) => {
              const histVals = (dp.history || []).map((x: Data) => x.share).filter((v: number | null): v is number => v != null);
              const ts = dp.metrics?.task_success_rate;
              const fr = dp.metrics?.friction_per_session;
              const cv = dp.metrics?.conversion_rate;
              return html`<tr class="ov-row-dormant">
                <td>
                  <button type="button" class="ov-row-persona" @click=${() => this.go("personas", dp.id)}>
                    ${raw(u.avatar(dp, 34, { dormant: true }))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${dp.alias} <span class="m3-dormant-badge status-${dp.status}">${dp.status_label}</span></span>
                      <span class="ov-row-sub">${dp.last_share != null ? `${H.pct(dp.last_share)} last` : dp.title}</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${histVals.length >= 2 ? miniSparkline(histVals, "var(--md-sys-color-on-surface-variant)") : html`<span class="ov-num">–</span>`}
                  </div>
                </td>
                <td><span class="ov-num">${ts != null ? H.pct(ts) : "–"}</span></td>
                <td><span class="ov-num">${fr != null ? fr.toFixed(2) : "–"}</span></td>
                <td class="right"><span class="ov-num">${cv != null ? H.pct(cv, 1) : "–"}</span></td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${() => this.go("personas", dp.id)} aria-label=${`Inspect ${dp.alias}`}>Inspect</button>
                </td>
              </tr>`;
            })}
          </tbody>
        </table>
      </div>
    </section>`;
  }

  /** Journey Friction Ribbon: stage reach & emotional sentiment for top personas */
  private journeyRibbonCard(personas: Data[]) {
    const H = h(), u = window.uxa!;
    const top = personas.filter((p) => p.journey_map?.stages?.length).slice(0, 4);
    if (!top.length) return nothing;
    return html`<section class="m3-card ov-journey-ribbon" aria-labelledby="ov-jr-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-jr-h" class="ov-card-title">Where Top Personas Feel Friction Across the Journey</h2>
          <p class="m3-supporting">Stage reach and observed emotional signal for your largest audiences</p>
        </div>
      </div>
      <div class="ov-jr-list">
        ${top.map((p) => html`<div class="ov-jr-row">
          <button type="button" class="ov-jr-who" style="--gc:${H.gc(p.group)}" @click=${() => this.go("journeys", p.id)}>
            ${raw(u.avatar(p, 28))}<span>${p.alias}</span>
          </button>
          <div class="ov-jr-stages">
            ${p.journey_map.stages.slice(0, 5).map((st: Data) => html`<div class="ov-jr-stage">
              <div class="ov-jr-stage-top">
                <span>${H.cap(st.stage)}</span>
                <span class="ov-feel-dot ${st.feeling || "neutral"}" role="img" title=${H.cap(st.feeling || "neutral")} aria-label=${H.cap(st.feeling || "neutral")}></span>
              </div>
              <strong>${H.pct(st.share)}</strong>
            </div>`)}
          </div>
        </div>`)}
      </div>
    </section>`;
  }

  render() {
    const d = legacy()?.data?.() || this.data;
    if (!d) return nothing;
    const personas: Data[] = d.personas || [];
    const hasMulti = personas.length >= 2;

    return html`
      ${pageHeader("Overview", periodLine(d), exportMenu(this, "overview", "Print the report or save it as PDF"), siteWideRow(this, "overview"))}
      ${d.has_demo === false && !d.metrics?.visitors && !d.personas?.length ? html`<section class="m3-card m3-banner">${icon("database")}
        <p><strong>No visits for this site yet.</strong> ${legacy()?.can("admin")
          ? "Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data."
          : "An admin needs to connect a data source first. Every page fills in once there is data."}</p>
        ${legacy()?.can("admin") ? html`<md-text-button @click=${() => this.go("connectors", "all")}>Open connectors</md-text-button>` : nothing}</section>` : nothing}
      ${periodStats(d, (tab) => this.go(tab))}
      <uxa-briefing-card .site=${d.site?.name || ""}></uxa-briefing-card>

      ${hasMulti ? html`
        ${this.scorecardCard(d, personas)}
        ${this.journeyRibbonCard(personas)}
      ` : nothing}

      <div class="m3-feed single">
        <div class="m3-feed-main">${insightCards(d.insights)}</div>
      </div>

      <h2 class="m3-section-title">Who they are</h2>
      ${raw(h().whoCards(d, null))}`;
  }
}
customElements.define("uxa-overview", UxaOverview);
