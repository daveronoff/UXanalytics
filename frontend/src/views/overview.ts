// Overview: editorial persona-first bento combining the Persona Health Constellation (2D quadrant),
// Persona Spotlight, Audience Share Mosaic, 6-axis Behavioral Fingerprint Radar, and sortable
// Persona Health Scorecard alongside headline KPIs, journey emotion ribbon, insights, and whoCards.
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, svg } from "lit";
import { legacy } from "../legacy";
import { LightView, cardHead, exportMenu, h, icon, pageHeader, periodLine, periodRow, raw, statRow, type Data } from "./ui";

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

function initials(name: string): string {
  return String(name || "?").split(/\s+/).map((w) => w[0] || "").slice(0, 2).join("").toUpperCase();
}

function weeklySeries(p: Data): number[] {
  const wk = (p.trend?.weekly || []).filter((v: number | null): v is number => v != null);
  if (wk.length >= 2) return wk.slice(-6);
  const hist = (p.continuity?.history || []).map((x: Data) => x.visitors).filter((v: number | null) => v != null);
  if (hist.length >= 2) return hist.slice(-6);
  return [p.visitors || 0, p.visitors || 0];
}

function trendChange(p: Data): number | null {
  const ch = p.trend?.change;
  if (ch != null && Number.isFinite(ch)) return ch;
  const hist = p.continuity?.history || [];
  if (hist.length >= 2 && hist[hist.length - 2].visitors > 0) {
    return (hist[hist.length - 1].visitors - hist[hist.length - 2].visitors) / hist[hist.length - 2].visitors;
  }
  return null;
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

function areaSparkline(values: number[], color: string) {
  const w = 280, hgt = 74;
  const min = Math.min(...values) * 0.85;
  const max = Math.max(...values) * 1.1;
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 24) + 12;
    const y = hgt - 12 - ((v - min) / span) * (hgt - 28);
    return [x, y, v] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${pts[0][0].toFixed(1)},${hgt - 6} ${line} ${pts[pts.length - 1][0].toFixed(1)},${hgt - 6}`;
  return svg`<svg class="ov-area-svg" viewBox=${`0 0 ${w} ${hgt}`} aria-hidden="true">
    <polygon points=${area} fill=${color} fill-opacity="0.14"></polygon>
    <polyline points=${line} fill="none" stroke=${color} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></polyline>
    ${pts.map(([x, y, v], idx) => (idx === 0 || idx === pts.length - 1 || pts.length <= 4)
      ? svg`<circle cx=${x.toFixed(1)} cy=${y.toFixed(1)} r="3.2" fill=${color}></circle>
        <text x=${x.toFixed(1)} y=${Math.max(12, y - 7).toFixed(1)} text-anchor="middle" class="ov-svg-val">${v}</text>`
      : svg`<circle cx=${x.toFixed(1)} cy=${y.toFixed(1)} r="2.5" fill=${color}></circle>`)}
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
    spotlightId: { state: true },
    radarIds: { state: true },
    sortKey: { state: true },
    sortDir: { state: true },
    groupFilter: { state: true },
  };

  spotlightId = "";
  radarIds: string[] = [];
  sortKey: SortKey = "share";
  sortDir: 1 | -1 = -1;
  groupFilter = "all";

  private activePersonas(d: Data): Data[] {
    const all: Data[] = d.personas || [];
    if (d._group) {
      const ids = new Set(d._group.personas || []);
      return all.filter((p) => ids.has(p.id));
    }
    return all;
  }

  private resolvedSpotlight(personas: Data[]): Data | null {
    if (!personas.length) return null;
    const found = personas.find((p) => p.id === this.spotlightId);
    if (found) return found;
    // Default to fastest-growing persona with positive momentum, else largest share
    const movers = personas.filter((p) => (trendChange(p) ?? -Infinity) > 0);
    if (movers.length) {
      return [...movers].sort((a, b) => (trendChange(b) ?? 0) - (trendChange(a) ?? 0))[0];
    }
    return [...personas].sort((a, b) => (b.share || 0) - (a.share || 0))[0];
  }

  private resolvedRadarIds(personas: Data[]): string[] {
    const valid = this.radarIds.filter((id) => personas.some((p) => p.id === id));
    if (valid.length) return valid;
    const spot = this.resolvedSpotlight(personas);
    const byShare = [...personas].sort((a, b) => (b.share || 0) - (a.share || 0));
    const seed: string[] = [];
    for (const p of byShare) {
      if (seed.length < 2) seed.push(p.id);
    }
    if (spot && !seed.includes(spot.id) && seed.length < 3) seed.push(spot.id);
    else if (byShare[2] && seed.length < 3) seed.push(byShare[2].id);
    return seed;
  }

  private toggleRadar(id: string, personas: Data[]) {
    this.spotlightId = id;
    const cur = [...this.resolvedRadarIds(personas)];
    const idx = cur.indexOf(id);
    if (idx !== -1) {
      if (cur.length > 1) cur.splice(idx, 1);
    } else {
      if (cur.length >= 3) cur.shift();
      cur.push(id);
    }
    this.radarIds = cur;
  }

  private setSort(key: SortKey) {
    if (this.sortKey === key) this.sortDir = this.sortDir === -1 ? 1 : -1;
    else { this.sortKey = key; this.sortDir = -1; }
  }

  /** Option 2 Spotlight card: highlights fastest mover or clicked persona with growth area chart */
  private spotlightCard(p: Data, isDefaultMover: boolean) {
    const H = h(), u = window.uxa!;
    const col = H.gc(p.group);
    const chg = trendChange(p);
    const series = weeklySeries(p);
    const topPain = p.pains?.[0];
    const quote = p.team_card?.quote || p.summary;

    return html`<section class="m3-card ov-spotlight" style="--gc:${col}" aria-label=${`Spotlight: ${p.alias}`}>
      <div class="ov-spot-top">
        <span class="ov-pill-badge ${chg != null && chg > 0 ? "tone-pos" : ""}">
          ${isDefaultMover && chg != null && chg > 0 ? `Fastest-growing · ${fmtSignedPct(chg)}` : `${p.group.label}${chg != null ? ` · ${fmtSignedPct(chg)}` : ""}`}
        </span>
        <span class="ov-muted-sm">${H.num(p.visitors)} visitors</span>
      </div>

      <div class="ov-spot-head">
        ${raw(u.avatar(p, 52))}
        <div class="ov-spot-title">
          <h2>${p.alias}</h2>
          <p class="m3-supporting">${p.title}</p>
        </div>
      </div>

      ${quote ? html`<p class="ov-spot-quote">${quote}</p>` : nothing}

      <div class="ov-spot-chart">
        <div class="ov-spot-chart-label">Recent visitor trend</div>
        ${areaSparkline(series, col)}
      </div>

      ${topPain ? html`<div class="ov-spot-pain">
        <span class="ov-spot-pain-head">${icon("triangle-alert", "sm")} Top friction (${H.pct(topPain.share)})</span>
        <span>${topPain.statement}</span>
      </div>` : nothing}

      <div class="ov-spot-kpis">
        <div><span>Share</span><strong>${H.pct(p.share)}</strong></div>
        <div><span>Task success</span><strong>${H.pct(p.metrics?.task_success_rate)}</strong></div>
        <div><span>Converts</span><strong>${H.pct(p.metrics?.conversion_rate, 1)}</strong></div>
      </div>

      <div class="m3-actions ov-spot-actions">
        <md-filled-button @click=${() => this.go("personas", p.id)}>Open profile</md-filled-button>
        <button type="button" class="m3-btn-sec" @click=${() => this.go("journeys", p.id)}>Journey</button>
      </div>
    </section>`;
  }

  /** Option 1 Persona Health Constellation: 2D quadrant scatter (Task Success vs Friction) */
  private constellationCard(d: Data, personas: Data[], sel: Data) {
    const H = h();
    const w = 620, hgt = 330, padL = 52, padR = 26, padT = 26, padB = 42;

    const tsVals = personas.map((p) => (p.metrics?.task_success_rate ?? 0.5) * 100);
    const frVals = personas.map((p) => p.metrics?.friction_per_session ?? 0);
    const avgTs = ((d.metrics?.task_success_rate ?? (tsVals.reduce((a, b) => a + b, 0) / (tsVals.length || 1) / 100)) * 100);
    const avgFr = d.metrics?.friction_per_session ?? (frVals.reduce((a, b) => a + b, 0) / (frVals.length || 1));

    const minTs = Math.max(0, Math.floor((Math.min(...tsVals, avgTs) - 8) / 5) * 5);
    const maxTs = Math.min(100, Math.ceil((Math.max(...tsVals, avgTs) + 8) / 5) * 5);
    const tsSpan = Math.max(15, maxTs - minTs);

    const minFr = Math.max(0, Math.floor((Math.min(...frVals, avgFr) - 0.3) * 5) / 5);
    const maxFr = Math.ceil((Math.max(...frVals, avgFr, 0.8) + 0.35) * 5) / 5;
    const frSpan = Math.max(0.6, maxFr - minFr);

    const xOf = (v: number) => padL + ((v - minTs) / tsSpan) * (w - padL - padR);
    const yOf = (v: number) => padT + ((v - minFr) / frSpan) * (hgt - padT - padB);

    const midX = xOf(avgTs);
    const midY = yOf(avgFr);

    const xTicks = [minTs + tsSpan * 0.15, minTs + tsSpan * 0.5, minTs + tsSpan * 0.85].map((v) => Math.round(v));
    const yTicks = [minFr + frSpan * 0.15, minFr + frSpan * 0.5, minFr + frSpan * 0.85];

    const groupsSeen = d.groups || [];

    // Precompute bubble geometry + deterministic label collision avoidance
    const nodes = personas.map((p) => {
      const ts = (p.metrics?.task_success_rate ?? 0.5) * 100;
      const fr = p.metrics?.friction_per_session ?? 0;
      const r = Math.max(12, Math.min(22, Math.sqrt((p.share || 0.04) * 100) * 4.3));
      return {
        p,
        fr,
        cx: xOf(ts),
        cy: yOf(fr),
        r,
        firstName: String(p.alias || "").split(" ")[0],
        isSel: p.id === sel.id,
        lx: 0,
        ly: 0,
        anchor: "middle" as "middle" | "start" | "end",
      };
    });

    // Gentle iterative bubble separation (max 8px drift) so nearly identical points don't hide each other
    for (let iter = 0; iter < 6; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = b.cx - a.cx, dy = b.cy - a.cy;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = a.r + b.r + 4;
          if (dist < minDist) {
            const push = Math.min(2.5, (minDist - dist) / 2);
            const ux = dx / dist, uy = dy / dist;
            a.cx = Math.max(padL + a.r, Math.min(w - padR - a.r, a.cx - ux * push));
            a.cy = Math.max(padT + a.r, Math.min(hgt - padB - a.r, a.cy - uy * push));
            b.cx = Math.max(padL + b.r, Math.min(w - padR - b.r, b.cx + ux * push));
            b.cy = Math.max(padT + b.r, Math.min(hgt - padB - b.r, b.cy + uy * push));
          }
        }
      }
    }

    // Place each label at the lowest-collision candidate (top, bottom, right, left)
    const placedLabels: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const n of nodes) {
      const lw = Math.max(36, n.firstName.length * 7.2);
      const lh = 13;
      const cands: { x: number; y: number; anchor: "middle" | "start" | "end"; x1: number; y1: number; x2: number; y2: number }[] = [
        { x: n.cx, y: n.cy - n.r - 7, anchor: "middle", x1: n.cx - lw / 2, y1: n.cy - n.r - 7 - lh, x2: n.cx + lw / 2, y2: n.cy - n.r - 5 },
        { x: n.cx, y: n.cy + n.r + 14, anchor: "middle", x1: n.cx - lw / 2, y1: n.cy + n.r + 2, x2: n.cx + lw / 2, y2: n.cy + n.r + 15 },
        { x: n.cx + n.r + 7, y: n.cy + 4, anchor: "start", x1: n.cx + n.r + 6, y1: n.cy - 8, x2: n.cx + n.r + 7 + lw, y2: n.cy + 6 },
        { x: n.cx - n.r - 7, y: n.cy + 4, anchor: "end", x1: n.cx - n.r - 7 - lw, y1: n.cy - 8, x2: n.cx - n.r - 6, y2: n.cy + 6 },
      ];
      let best = cands[0], bestScore = Infinity;
      for (const c of cands) {
        let score = 0;
        if (c.x1 < padL || c.x2 > w - padR || c.y1 < padT || c.y2 > hgt - padB) score += 200;
        for (const o of nodes) {
          if (o === n) continue;
          const nx = Math.max(c.x1, Math.min(o.cx, c.x2));
          const ny = Math.max(c.y1, Math.min(o.cy, c.y2));
          const d2 = Math.hypot(o.cx - nx, o.cy - ny);
          if (d2 < o.r + 5) score += 100 + (o.r + 5 - d2) * 10;
        }
        for (const pl of placedLabels) {
          if (!(c.x2 < pl.x1 - 3 || c.x1 > pl.x2 + 3 || c.y2 < pl.y1 - 2 || c.y1 > pl.y2 + 2)) score += 90;
        }
        if (score < bestScore) { bestScore = score; best = c; }
      }
      n.lx = best.x;
      n.ly = best.y;
      n.anchor = best.anchor;
      placedLabels.push({ x1: best.x1, y1: best.y1, x2: best.x2, y2: best.y2 });
    }
    // Render selected node last so it always sits on top
    nodes.sort((a, b) => (a.isSel ? 1 : 0) - (b.isSel ? 1 : 0));

    return html`<section class="m3-card ov-constellation" aria-labelledby="ov-const-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-const-h" class="ov-card-title">Persona Health Constellation</h2>
          <p class="m3-supporting">Task success vs. friction per visit · Size = visitor share · Shape = persona group · Click a persona to inspect</p>
        </div>
        <span class="ov-chip-note">Dashed lines = site average</span>
      </div>

      <div class="ov-svg-wrap">
        <svg class="ov-const-svg" viewBox=${`0 0 ${w} ${hgt}`} role="group" aria-label="Persona Health Constellation scatter plot">
          <!-- Quadrant tints -->
          <rect x=${midX.toFixed(1)} y=${padT} width=${Math.max(0, w - padR - midX).toFixed(1)} height=${Math.max(0, midY - padT).toFixed(1)}
            fill="var(--md-sys-color-success)" fill-opacity="0.07" rx="4"></rect>
          <rect x=${padL} y=${midY.toFixed(1)} width=${Math.max(0, midX - padL).toFixed(1)} height=${Math.max(0, hgt - padB - midY).toFixed(1)}
            fill="var(--md-sys-color-error)" fill-opacity="0.07" rx="4"></rect>

          <!-- Quadrant labels -->
          <text x=${w - padR - 8} y=${padT + 16} text-anchor="end" class="ov-quad-good">Thriving &amp; smooth</text>
          <text x=${padL + 8} y=${hgt - padB - 10} text-anchor="start" class="ov-quad-bad">High-friction priority</text>

          <!-- Site average crosshairs -->
          <line x1=${midX.toFixed(1)} y1=${padT} x2=${midX.toFixed(1)} y2=${hgt - padB} stroke="var(--md-sys-color-outline-variant)" stroke-width="1.5" stroke-dasharray="4 4"></line>
          <line x1=${padL} y1=${midY.toFixed(1)} x2=${w - padR} y2=${midY.toFixed(1)} stroke="var(--md-sys-color-outline-variant)" stroke-width="1.5" stroke-dasharray="4 4"></line>

          <!-- Axes -->
          <line x1=${padL} y1=${hgt - padB} x2=${w - padR} y2=${hgt - padB} stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></line>
          <line x1=${padL} y1=${padT} x2=${padL} y2=${hgt - padB} stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></line>

          <!-- Ticks -->
          ${xTicks.map((v) => svg`<text x=${xOf(v).toFixed(1)} y=${hgt - padB + 16} text-anchor="middle" class="ov-axis-tick">${v}%</text>`)}
          <text x=${((padL + w - padR) / 2).toFixed(1)} y=${hgt - 5} text-anchor="middle" class="ov-axis-label">Task success rate →</text>

          ${yTicks.map((v) => svg`<text x=${padL - 8} y=${(yOf(v) + 4).toFixed(1)} text-anchor="end" class="ov-axis-tick">${v.toFixed(1)}</text>`)}
          <text x="15" y=${((padT + hgt - padB) / 2).toFixed(1)} text-anchor="middle" class="ov-axis-label"
            transform=${`rotate(-90 15 ${((padT + hgt - padB) / 2).toFixed(1)})`}>← Less friction / More friction →</text>

          <!-- Persona Nodes -->
          ${nodes.map(({ p, fr, cx, cy, r, firstName, isSel, lx, ly, anchor }) => {
            const col = H.gc(p.group);
            const gColor = p.group?.color || 1;
            const op = isSel ? 0.34 : 0.2;
            const sw = isSel ? 2.8 : 1.75;

            let shape;
            if (gColor === 1) {
              shape = svg`<circle cx=${cx.toFixed(1)} cy=${cy.toFixed(1)} r=${r.toFixed(1)} fill=${col} fill-opacity=${op} stroke=${col} stroke-width=${sw}></circle>`;
            } else if (gColor === 2) {
              shape = svg`<rect x=${(cx - r).toFixed(1)} y=${(cy - r).toFixed(1)} width=${(r * 2).toFixed(1)} height=${(r * 2).toFixed(1)} rx=${Math.round(r * 0.42)} fill=${col} fill-opacity=${op} stroke=${col} stroke-width=${sw}></rect>`;
            } else if (gColor === 3) {
              const pts = `${cx.toFixed(1)},${(cy - r * 1.15).toFixed(1)} ${(cx + r * 1.15).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + r * 1.15).toFixed(1)} ${(cx - r * 1.15).toFixed(1)},${cy.toFixed(1)}`;
              shape = svg`<polygon points=${pts} fill=${col} fill-opacity=${op} stroke=${col} stroke-width=${sw}></polygon>`;
            } else {
              const pts = [0, 1, 2, 3, 4, 5].map((i) => {
                const a = (Math.PI / 3) * i - Math.PI / 6;
                return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
              }).join(" ");
              shape = svg`<polygon points=${pts} fill=${col} fill-opacity=${op} stroke=${col} stroke-width=${sw}></polygon>`;
            }

            return svg`<g class="ov-bubble ${isSel ? "selected" : ""}" role="button" tabindex="0"
              aria-label=${`${p.alias}: ${H.pct(p.share)} share, ${H.pct(p.metrics?.task_success_rate)} task success, ${fr.toFixed(2)} friction per visit`}
              @click=${() => { this.spotlightId = p.id; }}
              @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.spotlightId = p.id; } }}>
              ${isSel ? svg`<circle cx=${cx.toFixed(1)} cy=${cy.toFixed(1)} r=${(r + 5).toFixed(1)} fill="none" stroke="var(--md-sys-color-primary)" stroke-width="1.6" stroke-dasharray="3 3"></circle>` : nothing}
              ${shape}
              <text x=${cx.toFixed(1)} y=${(cy + 4).toFixed(1)} text-anchor="middle" class="ov-bubble-init">${initials(p.alias)}</text>
              <text x=${lx.toFixed(1)} y=${ly.toFixed(1)} text-anchor=${anchor} class="ov-bubble-name ${isSel ? "bold" : ""}">${firstName}</text>
            </g>`;
          })}
        </svg>
      </div>

      ${groupsSeen.length ? html`<div class="ov-legend" aria-label="Persona group shapes">
        ${groupsSeen.map((g: Data) => html`<span class="ov-legend-item" style="--gc:${H.gc(g)}">
          <span class="ov-shape-key s${g.color || 1}" aria-hidden="true"></span>${g.label} (${H.pct(g.share)})
        </span>`)}
      </div>` : nothing}
    </section>`;
  }

  /** Option 2 Audience Share Mosaic: proportional tiles sized by visitor share */
  private mosaicCard(d: Data, personas: Data[], radarIds: string[]) {
    const H = h(), u = window.uxa!;
    return html`<section class="m3-card ov-mosaic" aria-labelledby="ov-mosaic-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-mosaic-h" class="ov-card-title">Audience Share Mosaic</h2>
          <p class="m3-supporting">Tile width reflects share of engaged visitors${d.metrics?.bounced_visitors ? ` (${H.num(d.metrics.bounced_visitors)} single-page exits excluded)` : ""} · Click a tile to compare on the radar</p>
        </div>
      </div>

      <div class="ov-mosaic-grid">
        ${personas.map((p) => {
          const col = H.gc(p.group);
          const on = radarIds.includes(p.id);
          const chg = trendChange(p);
          const sharePct = Math.round((p.share || 0) * 100);
          const tsPct = Math.round((p.metrics?.task_success_rate ?? 0) * 100);
          const basis = Math.max(28, Math.min(58, Math.round(sharePct * 1.9)));
          return html`<button type="button" class="ov-tile ${on ? "on" : ""}" style="flex:${Math.max(8, sharePct)} 1 ${basis}%;--gc:${col}"
            aria-pressed=${on ? "true" : "false"}
            @click=${() => this.toggleRadar(p.id, personas)}>
            <div class="ov-tile-top">
              ${raw(u.avatar(p, 30))}
              ${chg != null ? html`<span class="ov-tile-chg ${chg >= 0 ? "tone-pos" : "tone-neg"}">${fmtSignedPct(chg)}</span>` : nothing}
            </div>
            <div class="ov-tile-body">
              <span class="ov-tile-name">${p.alias}</span>
              <span class="ov-tile-meta">${H.pct(p.share)} · ${H.num(p.visitors)}</span>
            </div>
            <div class="ov-tile-bar" aria-hidden="true"><span style="width:${tsPct}%"></span></div>
          </button>`;
        })}
      </div>
    </section>`;
  }

  /** Option 2 Behavioral Fingerprint Radar: 6-axis multi-persona comparison */
  private radarCard(personas: Data[], radarIds: string[]) {
    const H = h();
    const maxShare = Math.max(0.15, ...personas.map((p) => p.share || 0));
    const maxConv = Math.max(0.1, ...personas.map((p) => p.metrics?.conversion_rate || 0));
    const maxFr = Math.max(1.8, ...personas.map((p) => p.metrics?.friction_per_session || 0));
    const maxChg = Math.max(0.25, ...personas.map((p) => Math.max(0, trendChange(p) || 0)));

    const axes = [
      { label: "Audience share", get: (p: Data) => (p.share || 0) / maxShare },
      { label: "Conversion", get: (p: Data) => (p.metrics?.conversion_rate || 0) / maxConv },
      { label: "Task success", get: (p: Data) => p.metrics?.task_success_rate ?? 0.5 },
      { label: "Smoothness", get: (p: Data) => Math.max(0.08, 1 - (p.metrics?.friction_per_session || 0) / (maxFr * 1.15)) },
      { label: "Intent depth", get: (p: Data) => (p.metrics?.avg_intent || 50) / 100 },
      { label: "Momentum", get: (p: Data) => Math.max(0.1, ((trendChange(p) ?? 0) + maxChg * 0.4) / (maxChg * 1.4)) },
    ];

    const cx = 190, cy = 152, rad = 100;
    const angle = (i: number) => (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    const picked = radarIds.map((id) => personas.find((p) => p.id === id)).filter(Boolean);
    const strokes = ["var(--g1)", "var(--g2)", "var(--g3)"];
    const dashes = ["", "6 3", "2 3"];

    return html`<section class="m3-card ov-radar" aria-labelledby="ov-radar-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-radar-h" class="ov-card-title">Behavioral Fingerprint Comparison</h2>
          <p class="m3-supporting">Compare up to 3 personas across 6 dimensions · Toggle pills below</p>
        </div>
        <div class="ov-radar-keys">
          ${picked.map((p, idx) => html`<span class="ov-radar-key">
            <span class="ov-radar-swatch d${idx}" style="--rc:${strokes[idx % 3]}" aria-hidden="true"></span>
            ${String(p.alias).split(" ")[0]}
          </span>`)}
        </div>
      </div>

      <div class="ov-radar-layout">
        <svg class="ov-radar-svg" viewBox="0 0 380 305" role="img"
          aria-label=${`Radar chart comparing ${picked.map((p) => p.alias).join(", ")} across 6 behavioral metrics`}>
          ${[0.33, 0.66, 1].map((f) => {
            const pts = axes.map((_, i) => `${(cx + rad * f * Math.cos(angle(i))).toFixed(1)},${(cy + rad * f * Math.sin(angle(i))).toFixed(1)}`).join(" ");
            return svg`<polygon points=${pts} fill="none" stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></polygon>`;
          })}
          ${axes.map((ax, i) => {
            const a = angle(i);
            const x2 = cx + rad * Math.cos(a), y2 = cy + rad * Math.sin(a);
            const lx = cx + (rad + 18) * Math.cos(a), ly = cy + (rad + 16) * Math.sin(a);
            const anchor = Math.abs(Math.cos(a)) < 0.2 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
            return svg`<line x1=${cx} y1=${cy} x2=${x2.toFixed(1)} y2=${y2.toFixed(1)} stroke="var(--md-sys-color-outline-variant)" stroke-width="1"></line>
              <text x=${lx.toFixed(1)} y=${(ly + 4).toFixed(1)} text-anchor=${anchor} class="ov-axis-tick">${ax.label}</text>`;
          })}
          ${picked.map((p, idx) => {
            const col = strokes[idx % 3];
            const pts = axes.map((ax, i) => {
              const v = Math.max(0.08, Math.min(1, ax.get(p)));
              const a = angle(i);
              return `${(cx + rad * v * Math.cos(a)).toFixed(1)},${(cy + rad * v * Math.sin(a)).toFixed(1)}`;
            }).join(" ");
            return svg`<polygon points=${pts} fill=${col} fill-opacity="0.18" stroke=${col} stroke-width="2.2" stroke-dasharray=${dashes[idx % 3]}></polygon>`;
          })}
        </svg>

        <div class="ov-radar-picker">
          <div class="ov-muted-sm">Select up to 3 personas</div>
          <div class="ov-pill-wrap">
            ${personas.map((p) => {
              const idx = radarIds.indexOf(p.id);
              const on = idx !== -1;
              return html`<button type="button" class="ov-pick-pill ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"}
                @click=${() => this.toggleRadar(p.id, personas)}>
                ${on ? html`<span class="ov-pick-dot" style="background:${strokes[idx % 3]}" aria-hidden="true"></span>` : nothing}
                ${String(p.alias).split(" ")[0]}
              </button>`;
            })}
          </div>
          ${picked.length >= 2 ? html`<p class="m3-note">
            ${picked.map((p) => `${String(p.alias).split(" ")[0]}: ${H.pct(p.metrics?.conversion_rate, 1)} conv · ${H.pct(p.metrics?.task_success_rate)} task`).join(" · ")}
          </p>` : nothing}
        </div>
      </div>
    </section>`;
  }

  /** Option 3 Persona Health Scorecard: sortable table with inline sparklines, bullet bars, friction dots & rings */
  private scorecardCard(d: Data, personas: Data[], sel: Data) {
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
      .filter((p) => d._group || this.groupFilter === "all" || p.group?.id === this.groupFilter)
      .sort((a, b) => (valOf(a, this.sortKey) - valOf(b, this.sortKey)) * this.sortDir);

    const sortBtn = (key: SortKey, label: string, alignRight = false) => {
      const on = this.sortKey === key;
      const arrow = on ? (this.sortDir === -1 ? " ↓" : " ↑") : "";
      return html`<button type="button" class="ov-sort-btn ${on ? "on" : ""} ${alignRight ? "right" : ""}"
        aria-sort=${on ? (this.sortDir === -1 ? "descending" : "ascending") : "none"}
        @click=${() => this.setSort(key)}>${label}${arrow}</button>`;
    };

    return html`<section class="m3-card ov-scorecard" aria-labelledby="ov-score-h">
      <div class="ov-card-top">
        <div>
          <h2 id="ov-score-h" class="ov-card-title">Persona Health Scorecard</h2>
          <p class="m3-supporting">Inline weekly sparklines, task-success bullet bars (tick = ${avgTsPct}% avg), friction severity dots, and conversion rings</p>
        </div>
        ${!d._group && d.groups?.length > 1 ? html`<div class="ov-group-filters" role="group" aria-label="Filter scorecard by persona group">
          <button type="button" class="m3-sort-pill ${this.groupFilter === "all" ? "active" : ""}" @click=${() => { this.groupFilter = "all"; }}>All (${personas.length})</button>
          ${d.groups.map((g: Data) => html`<button type="button" class="m3-sort-pill ${this.groupFilter === g.id ? "active" : ""}"
            @click=${() => { this.groupFilter = this.groupFilter === g.id ? "all" : g.id; }}>${g.label}</button>`)}
        </div>` : nothing}
      </div>

      <div class="ov-table-wrap">
        <table class="ov-table">
          <thead>
            <tr>
              <th scope="col">${sortBtn("share", "Persona & Share")}</th>
              <th scope="col">${sortBtn("change", "Weekly Trend")}</th>
              <th scope="col">${sortBtn("taskSuccess", "Task Success")}</th>
              <th scope="col">${sortBtn("friction", "Friction")}</th>
              <th scope="col" class="right">${sortBtn("conv", "Converts", true)}</th>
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
              const isSel = p.id === sel.id;
              return html`<tr class=${isSel ? "active" : ""}>
                <td>
                  <button type="button" class="ov-row-persona" style="--gc:${col}" @click=${() => { this.spotlightId = p.id; }}>
                    ${raw(u.avatar(p, 34))}
                    <span class="ov-row-text">
                      <span class="ov-row-name">${p.alias}</span>
                      <span class="ov-row-sub">${H.pct(p.share)} · ${H.num(p.visitors)} visits</span>
                    </span>
                  </button>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    ${miniSparkline(weeklySeries(p), col)}
                    <span class="ov-num ${chg != null && chg > 0 ? "tone-pos" : chg != null && chg < 0 ? "tone-neg" : ""}">${fmtSignedPct(chg)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <div class="ov-bullet" aria-hidden="true">
                      <span class="ov-bullet-fill" style="width:${tsPct}%;background:${col}"></span>
                      <span class="ov-bullet-avg" style="left:${avgTsPct}%" title=${`Site average ${avgTsPct}%`}></span>
                    </div>
                    <span class="ov-num">${H.pct(p.metrics?.task_success_rate)}</span>
                  </div>
                </td>
                <td>
                  <div class="ov-cell-flex">
                    <span class="ov-dots" aria-hidden="true">
                      ${[1, 2, 3, 4, 5].map((i) => html`<i class=${i <= dots ? (dots >= 4 ? "hot" : "warm") : ""}></i>`)}
                    </span>
                    <span class="ov-num ${dots >= 4 ? "tone-neg" : ""}">${fr.toFixed(2)}</span>
                  </div>
                </td>
                <td class="right">
                  <div class="ov-cell-flex right">
                    <span class="ov-num strong">${H.pct(p.metrics?.conversion_rate, 1)}</span>
                    ${ringGauge(p.metrics?.conversion_rate || 0, col)}
                  </div>
                </td>
                <td class="right">
                  <button type="button" class="ov-focus-btn" @click=${() => this.go("personas", p.id)} aria-label=${`Open ${p.alias}'s profile`}>Open</button>
                </td>
              </tr>`;
            })}
          </tbody>
        </table>
      </div>
    </section>`;
  }

  /** Option 2 Journey Friction Ribbon: stage reach & emotional sentiment for top personas */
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
                <span class="ov-feel-dot ${st.feeling || "neutral"}" title=${H.cap(st.feeling || "neutral")} aria-label=${H.cap(st.feeling || "neutral")}></span>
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
    const sel = hasMulti ? this.resolvedSpotlight(personas) : null;
    const radarIds = hasMulti ? this.resolvedRadarIds(personas) : [];
    const defaultMover = hasMulti && (!this.spotlightId || this.spotlightId === sel?.id);

    return html`
      ${pageHeader("Overview", periodLine(d), exportMenu(this, "overview", "Print the report or save it as PDF"), periodRow(this, "overview"))}
      ${d.has_demo === false && !d.metrics?.visitors && !d.personas?.length ? html`<section class="m3-card m3-banner">${icon("database")}
        <p><strong>No visits for this site yet.</strong> ${legacy()?.can("admin")
          ? "Upload an export from Google Analytics or Mouseflow, or set up a live source. Every page fills in once there is data."
          : "An admin needs to connect a data source first. Every page fills in once there is data."}</p>
        ${legacy()?.can("admin") ? html`<md-text-button @click=${() => this.go("connectors", "all")}>Open connectors</md-text-button>` : nothing}</section>` : nothing}
      ${periodStats(d, (tab) => this.go(tab))}

      ${hasMulti && sel ? html`
        <div class="ov-bento-hero">
          ${this.spotlightCard(sel, defaultMover)}
          ${this.constellationCard(d, personas, sel)}
        </div>

        <div class="ov-bento-compare">
          ${this.mosaicCard(d, personas, radarIds)}
          ${this.radarCard(personas, radarIds)}
        </div>

        ${this.scorecardCard(d, personas, sel)}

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
