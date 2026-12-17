// The opportunity landscape for jobs to be done, redrawn as a Material 3 component.
//   x = satisfaction (observed task success, 0 to 10), y = importance (the team's 1-10 rating in Setup › Jobs)
//   the plot is split into the three opportunity zones of outcome-driven innovation:
//     underserved            opportunity above 10 (important and badly served)
//     appropriately served   between
//     overserved             satisfaction above importance
//   each job is a bubble: area = visitors, colour = job dimension, number = its rank in the list below.
//   A bubble is a link: click or Enter opens the job (/jobs/<id>).
// Zones are drawn in an SVG that stretches with the card; bubbles, numbers and labels are HTML laid over
// it in percentages, so they stay round and legible at any width. Bubbles that would cover each other are
// nudged apart, with a thin line back to the exact point.
import { html, svg } from "lit";
import { h, icon, type Data } from "./ui";

// Tonal non-persona colors so corporate colors (--g1..--g6) stay strictly reserved for persona groups
export const DIM_COLOR: Record<string, string> = { functional: "var(--md-sys-color-primary)", emotional: "var(--md-sys-color-secondary)", social: "var(--md-sys-color-outline)" };
const DIM_HINT: Record<string, string> = {
  functional: "Getting something done",
  emotional: "How it makes them feel",
  social: "How it makes them look to others",
};
export const zoneOf = (t: Data) => (t.satisfaction > t.importance ? "overserved" : t.opportunity > 10 ? "underserved" : "served");
export const ZONE_LABEL: Record<string, string> = { underserved: "Underserved", served: "Appropriately served", overserved: "Overserved" };

// nominal plot size for the overlap check (the drawn plot scales from it); compact windows draw bubbles
// at three quarters of their size on a narrower plot, so they are checked at that size
const compact = () => window.matchMedia("(max-width: 599px)").matches;

interface Bubble { t: Data; n: number; r: number; x: number; y: number; px: number; py: number }

function layout(tasks: Data[], PW: number, PH: number, k: number): Bubble[] {
  const max = Math.max(1, ...tasks.map((t) => t.visitors));
  const bs: Bubble[] = tasks.map((t, i) => {
    const px = (t.satisfaction / 10) * PW, py = (1 - t.importance / 10) * PH;
    return { t, n: i + 1, r: k * (12 + 16 * Math.sqrt(t.visitors / max)), x: px, y: py, px, py };
  });
  // a few rounds of pushing overlapping bubbles apart, keeping each one inside the plot
  for (let round = 0; round < 60; round++) {
    let moved = false;
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.01, min = a.r + b.r + 2;
      if (dist < min) {
        const push = (min - dist) / 2, ux = dx / dist, uy = dy / dist;
        a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push; moved = true;
      }
    }
    bs.forEach((b) => { b.x = Math.min(PW, Math.max(0, b.x)); b.y = Math.min(PH, Math.max(0, b.y)); });
    if (!moved) break;
  }
  return bs;
}

/** hl: the job id to highlight; onHl is called with an id (or null) when a bubble is hovered or focused */
export function jtbdMap(tasks: Data[], hl: string | null, onHl: (id: string | null) => void) {
  const H = h();
  if (!tasks.length) return html`<p class="m3-supporting">No jobs found in this data.</p>`;
  const small = compact(), PW = small ? 260 : 640, PH = small ? 300 : 340, bs = layout(tasks, PW, PH, small ? 0.75 : 1);
  const pct = (v: number, of: number) => `${(100 * v) / of}%`;
  const dims = [...new Set(tasks.map((t) => t.job_dimension as string))];
  const ticks = [0, 2, 4, 6, 8, 10];
  const counts = { underserved: 0, served: 0, overserved: 0 } as Record<string, number>;
  tasks.forEach((t) => { counts[zoneOf(t)] += 1; });
  return html`<div class="jt" @pointerleave=${() => onHl(null)}>
    <div class="jt-y-title" aria-hidden="true">Importance</div>
    <div class="jt-y-ticks" aria-hidden="true">${ticks.map((v) => html`<span style="bottom:${pct(v, 10)}">${v}</span>`)}</div>
    <div class="jt-plot" role="group" aria-label=${`Opportunity landscape: ${tasks.length} jobs. ${counts.underserved} underserved, ${counts.served} appropriately served, ${counts.overserved} overserved.`}>
      <svg class="jt-zones" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
        ${svg`<polygon class="z-over" points="0,10 10,10 10,0"/>
          <polygon class="z-under" points="0,0 10,0 0,5"/>
          ${ticks.map((v) => svg`<line class="grid" x1=${v} x2=${v} y1="0" y2="10"/><line class="grid" x1="0" x2="10" y1=${v} y2=${v}/>`)}
          <line class="edge" x1="0" y1="10" x2="10" y2="0"/><line class="edge" x1="0" y1="5" x2="10" y2="0"/>`}
      </svg>
      <span class="jt-zone under" aria-hidden="true">${icon("target", "sm")}Underserved <b>${counts.underserved}</b></span>
      <span class="jt-zone served" aria-hidden="true">Appropriately served <b>${counts.served}</b></span>
      <span class="jt-zone over" aria-hidden="true">Overserved <b>${counts.overserved}</b></span>
      ${bs.filter((b) => Math.hypot(b.x - b.px, b.y - b.py) > 3).map((b) => html`<span class="jt-pin" aria-hidden="true"
          style="left:${pct(b.px, PW)};top:${pct(b.py, PH)}"></span>`)}
      <svg class="jt-leaders" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none" aria-hidden="true">
        ${bs.filter((b) => Math.hypot(b.x - b.px, b.y - b.py) > 3).map((b) => svg`<line x1=${b.px} y1=${b.py} x2=${b.x} y2=${b.y}/>`)}
      </svg>
      ${[...bs].sort((a, b) => b.r - a.r).map((b) => {
        const t = b.t, tip = `${b.n}. ${t.label}\n${H.cap(t.job_dimension)} job, ${ZONE_LABEL[zoneOf(t)].toLowerCase()}\nImportance ${t.importance}, satisfaction ${t.satisfaction}, opportunity ${t.opportunity}\n${H.num(t.visitors)} visitors`;
        return html`<a class="jt-bubble ${hl === t.id ? "hl" : ""} ${hl && hl !== t.id ? "dim" : ""}" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}
          aria-label=${`${tip.replace(/\n/g, ". ")}. Open the job`} data-tip=${tip}
          style="left:${pct(b.x, PW)};top:${pct(b.y, PH)};--r:${b.r}px;--c:${DIM_COLOR[t.job_dimension] || "var(--series-1)"}"
          @pointerenter=${() => onHl(t.id)} @focus=${() => onHl(t.id)} @blur=${() => onHl(null)}>${b.n}</a>`;
      })}
    </div>
    <div class="jt-x-ticks" aria-hidden="true">${ticks.map((v) => html`<span style="left:${pct(v, 10)}">${v}</span>`)}</div>
    <div class="jt-x-title" aria-hidden="true">Satisfaction</div>
  </div>
  <div class="jt-legend">
    ${dims.map((dm) => html`<span class="jt-key" title=${DIM_HINT[dm] || ""}><i style="--c:${DIM_COLOR[dm] || "var(--series-1)"}"></i>${H.cap(dm)}</span>`)}
    <span class="jt-key zone"><i class="under"></i>Underserved ${counts.underserved}</span>
    <span class="jt-key zone"><i class="served"></i>Appropriately served ${counts.served}</span>
    <span class="jt-key zone"><i class="over"></i>Overserved ${counts.overserved}</span>
    <span class="jt-key size"><i class="s"></i><i class="l"></i>Bubble size: visitors</span>
    <span class="jt-key">${icon("hash", "sm")}Number: rank in the list below</span>
  </div>`;
}
