// The journey map, redrawn as a Material 3 component. One column per stage, read top to bottom:
//   reach      how many visitors get to the stage (a bar on a shared scale, so stages compare at a glance)
//   emotion    one mood curve across the stages, tinted green above and red below neutral; compare
//              personas on demand (all visitors stay as the reference line when a persona is in focus)
//   doing      the top topics as small bars
//   problem    the strongest pain as an error-tinted card with the page's title, not its URL
//   next       where visitors go from here, with conversions and exits marked, and later conversion
// The first column holds the row labels and stays in place while the stages scroll sideways.
// On compact windows each stage becomes a card in a vertical list, with the same rows inside.
import { html, nothing, svg, type TemplateResult } from "lit";
import { h, icon, raw, type Data } from "./ui";

const store = { get: (k: string, d: string) => { try { return localStorage.getItem(k) || d; } catch { return d; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* blocked */ } } };
let compare = store.get("uxa-emo", "aggregated") === "individual";

const signed = (v: number) => (Math.abs(v) < 0.05 ? "0.0" : v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1));
const FEEL_TONE: Record<string, string> = { positive: "positive", neutral: "neutral", frustrated: "negative" };
/** "/path/page.html (Page title)" -> ["Page title", "/path/page.html"] */
const splitWhere = (w: string) => { const m = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(w || ""); return m ? [m[2], m[1]] : [w, ""]; };
/** the last part of a path, enough to recognise the page: "/a/b/page.html" -> "…/page.html" */
const tail = (path: string) => { const parts = path.split("/").filter(Boolean); return parts.length > 1 ? `…/${parts[parts.length - 1]}` : path; };

/** "18% struggled" (share of the stage's visitors whose weighted friction reached one rage click) */
const struggled = (s: Data) => (s.struggle_share != null ? `${Math.round(100 * s.struggle_share)}% struggled` : `${s.friction_rate.toFixed(2)} friction signals per page`);
/** How the label is decided, in plain words, from the site's own settings. */
function feelTip(jm: Data): string {
  const f = jm.feeling_settings || { band: 1.25, floor: 0.02 }, avg = Math.round(100 * (jm.struggle_baseline || 0));
  const more = Math.round(100 * (f.band - 1)), fewer = Math.round(100 * (1 - 1 / f.band));
  return `A visitor struggled when the friction they hit in this stage weighs at least as much as one rage click `
    + `(a dead click counts 0.6, a quick exit 0.3). Across the site, ${avg}% of visitors struggle per stage. `
    + `Frustrated: at least ${more}% more struggle here than that. Positive: at least ${fewer}% fewer, `
    + `or under ${Math.round(100 * f.floor)}% overall. Neutral: in between.`;
}

interface Line { id: string; name: string; color: string; ref?: boolean; values: Record<string, Data> }

function lines(d: Data, scope: string): Line[] {
  const all = window.uxa?.data() as Data, H = h();
  const mk = (id: string, name: string, jm: Data, color: string, ref = false): Line =>
    ({ id, name, color, ref, values: Object.fromEntries(((jm && jm.stages) || []).map((s: Data) => [s.stage, s])) });
  const p = scope !== "all" && d._persona;
  if (p) return [mk("all", "All visitors", all.journey_map, "var(--md-sys-color-outline)", true), mk(p.id, p.alias, d.journey_map, H.gc(p.group))];
  const g = scope !== "all" && d._group;
  if (g) {
    if (compare && g.personas?.length > 1) {
      const members = g.personas.map((id: string) => all.personas.find((x: Data) => x.id === id)).filter(Boolean);
      return [mk("all", "All visitors", all.journey_map, "var(--md-sys-color-outline)", true),
        ...members.map((x: Data, i: number) => mk(x.id, x.alias, x.journey_map, `var(--emo-${(i % 10) + 1})`))];
    }
    return [mk("all", "All visitors", all.journey_map, "var(--md-sys-color-outline)", true), mk(`group:${g.id}`, g.label, d.journey_map, H.gc(g))];
  }
  if (!compare) return [mk("all", "All visitors", d.journey_map, "var(--series-1)")];
  return all.personas.map((x: Data, i: number) => mk(x.id, x.alias, x.journey_map, H.gc(x.group) || `var(--emo-${(i % 10) + 1})`));
}

/** Smooth path (Catmull-Rom as cubic Béziers) through points; null breaks the line. */
function smooth(pts: ([number, number] | null)[]) {
  const runs: [number, number][][] = [];
  let run: [number, number][] = [];
  pts.forEach((p) => { if (p) run.push(p); else { if (run.length) runs.push(run); run = []; } });
  if (run.length) runs.push(run);
  return runs.filter((r) => r.length > 1).map((r) => {
    let s = `M${r[0][0]},${r[0][1]}`;
    for (let i = 0; i < r.length - 1; i++) {
      const p0 = r[i - 1] || r[i], p1 = r[i], p2 = r[i + 1], p3 = r[i + 2] || p2;
      s += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    return s;
  }).join(" ");
}

function emotion(d: Data, scope: string, st: Data[], onToggle: () => void): TemplateResult {
  const ls = lines(d, scope), n = st.length, W = 100 * n, Hh = 124, pad = 14, mid = Hh / 2;
  const y = (v: number) => pad + ((2 - Math.max(-2, Math.min(2, v))) / 4) * (Hh - 2 * pad);
  const pts = (l: Line) => st.map((s, i) => { const v = l.values[s.stage]; return v && v.emotion != null ? [100 * i + 50, y(v.emotion)] as [number, number] : null; });
  const main = ls[ls.length - 1];
  const mainPts = pts(main).filter(Boolean) as [number, number][];
  const area = mainPts.length > 1 ? `${smooth(mainPts)} L${mainPts[mainPts.length - 1][0]},${mid} L${mainPts[0][0]},${mid} Z` : "";
  const H = h();
  return html`<div class="jm-emo"><div class="jm-emo-area">
    <svg class="jm-emo-plot" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="jm-up"><rect x="0" y="0" width=${W} height=${mid}/></clipPath><clipPath id="jm-down"><rect x="0" y=${mid} width=${W} height=${mid}/></clipPath></defs>
      ${[pad, pad + (Hh - 2 * pad) * 0.25, pad + (Hh - 2 * pad) * 0.75, Hh - pad].map((v) => svg`<line class="grid" x1="0" x2=${W} y1=${v} y2=${v}/>`)}
      <line class="zero" x1="0" x2=${W} y1=${mid} y2=${mid}/>
      ${ls.length <= 2 && area ? svg`<path class="area up" d=${area} clip-path="url(#jm-up)"/><path class="area down" d=${area} clip-path="url(#jm-down)"/>` : nothing}
      ${ls.map((l, li) => svg`<path class="line pat-${li % 3} ${l.ref ? "ref" : ""} ${ls.length > 2 ? "thin" : ""}" d=${smooth(pts(l))} stroke=${l.color} vector-effect="non-scaling-stroke"/>`)}
    </svg>
    ${ls.flatMap((l) => st.map((s, i) => {
      const v = l.values[s.stage];
      if (!v || v.emotion == null) return nothing;
      const tip = `${l.name}, ${s.stage}: mood ${signed(v.emotion)} (${v.feeling}), ${struggled(v)}, ${H.num(v.visitors)} visitors`;
      const big = ls.length <= 2 && !l.ref;
      return html`<span class="jm-dot ${big ? `big tone-${FEEL_TONE[v.feeling] || "neutral"}` : ""} ${l.ref ? "ref" : ""}" tabindex="0" role="img" aria-label=${tip} data-tip=${tip}
        style="left:${(100 * (i + 0.5)) / n}%;top:${(100 * y(v.emotion)) / Hh}%;--c:${l.color}">${big ? icon(H.FEEL_ICON[v.feeling] || "meh", "sm") : nothing}</span>`;
    }))}
    <div class="jm-emo-scale" aria-hidden="true"><span>smooth</span><span>frustrating</span></div></div>
    <div class="jm-emo-legend">
      ${scope === "all" || (d._group && d._group.personas?.length > 1) ? html`<div class="m3-seg" role="group" aria-label="Emotion curve">
          <button aria-pressed=${String(!compare)} @click=${() => { if (compare) { compare = false; store.set("uxa-emo", "aggregated"); onToggle(); } }}>${!compare ? icon("check", "sm") : nothing}${d._group ? "Group average" : "All visitors"}</button>
          <button aria-pressed=${String(compare)} @click=${() => { if (!compare) { compare = true; store.set("uxa-emo", "individual"); onToggle(); } }}>${compare ? icon("check", "sm") : nothing}Compare personas</button></div>` : nothing}
      ${ls.length > 1 ? ls.map((l, li) => l.id !== "all" && l.id !== scope
          ? html`<button class="jm-key pat-${li % 3}" data-scope=${l.id} style="--c:${l.color}" data-tip=${`Focus on ${l.name}`}><i></i>${l.name}</button>`
          : html`<span class="jm-key pat-${li % 3} ${l.ref ? "ref" : ""}" style="--c:${l.color}"><i></i>${l.name}</span>`) : nothing}
    </div>
  </div>`;
}

export function journeyMap(d: Data, scope: string, rerender: () => void): TemplateResult {
  const H = h(), jm = d.journey_map, st: Data[] = jm.stages || [];
  if (!st.length) return html`<p class="m3-supporting">Not enough data for a journey map.</p>`;
  const c = st[0].claims, n = st.length;
  const maxReach = Math.max(...st.map((s) => s.share), 0.01);
  const rowHead = (ic: string, t: string, evc?: Data, sub?: string) => html`<div class="jm-rowh" role="rowheader"><span class="jm-rowh-t">${icon(ic, "sm")}${t}${evc ? raw(H.ev(evc, { compact: true })) : nothing}</span>${sub ? html`<span class="jm-rowh-s">${sub}</span>` : nothing}</div>`;

  const head = (s: Data, i: number) => html`<div class="jm-stage" style="--i:${i}">
    <span class="jm-step">${i + 1}</span><span class="jm-stage-icon">${icon(H.STAGE_ICON[s.stage] || "flag")}</span>
    <h3 class="jm-stage-name">${H.cap(s.stage)}</h3></div>`;
  const reach = (s: Data) => html`<div class="jm-reach" data-tip=${`${H.num(s.visitors)} visitors reach this stage`}>
    <div class="jm-reach-bar"><span style="height:${(100 * s.share) / maxReach}%"></span></div>
    <div class="jm-reach-n"><strong>${H.pct(s.share)}</strong><span>${H.num(s.visitors)} visitors</span></div></div>`;
  const feel = (s: Data) => html`<div class="jm-feel">
    <span class="jm-feel-chip tone-${FEEL_TONE[s.feeling] || "neutral"}" tabindex="0" data-tip=${feelTip(jm)}>${icon(H.FEEL_ICON[s.feeling] || "meh", "sm")}${H.cap(s.feeling)}${s.emotion != null ? html`<b>${signed(s.emotion)}</b>` : nothing}</span>
    <span class="jm-sub">${struggled(s)}${jm.struggle_baseline != null ? html`<br>site average ${H.pct(jm.struggle_baseline)}` : nothing}${s.median_seconds_per_page ? html`<br>${s.median_seconds_per_page} s per page` : nothing}</span></div>`;
  const doing = (s: Data) => s.doing.length ? html`<ul class="jm-bars">${s.doing.map((x: Data) => html`<li>
      <span class="jm-bar-label">${x.topic}</span><span class="jm-bar-val">${H.pct(x.share)}</span>
      <span class="jm-bar"><span style="width:${100 * x.share}%"></span></span></li>`)}</ul>` : html`<span class="jm-sub">–</span>`;
  const problem = (s: Data) => {
    if (!s.pain) return html`<span class="jm-sub">No problem clears the threshold</span>`;
    const [title, path] = splitWhere(s.pain.where);
    return html`<div class="jm-pain" data-tip=${s.pain.statement}>
      <span class="jm-pain-signal">${icon(H.SIGNAL_ICON[s.pain.signal] || "triangle-alert", "sm")}${H.short(s.pain.signal_label)}</span>
      <span class="jm-pain-where">${H.cap(title)}</span>${path ? html`<span class="jm-pain-path" title=${path}>${tail(path)}</span>` : nothing}
      <span class="jm-pain-n">${H.num(s.pain.visitors)} visitors</span></div>`;
  };
  const next = (s: Data) => html`<ul class="jm-next">${s.next.map((x: Data) => {
      const kind = x.to === "converted" ? "conv" : x.to === "left the site" ? "left" : "";
      const ic = kind === "conv" ? "circle-check" : kind === "left" ? "log-out" : H.STAGE_ICON[x.to] || "arrow-right";
      return html`<li class=${kind}>${icon(ic, "sm")}<span class="jm-next-to">${H.cap(x.to)}</span><span class="jm-next-v">${H.pct(x.share)}</span>
        <span class="jm-bar"><span style="width:${100 * x.share}%"></span></span></li>`; })}</ul>
    <div class="jm-later">${icon("target", "sm")}<span><strong>${H.pct(s.converted_later)}</strong> convert later</span></div>`;

  const rows: [TemplateResult, (s: Data) => unknown][] = [
    [rowHead("users", "Reach", c.stage, "share of visitors"), reach],
    [rowHead("activity", "What they do"), doing],
    [rowHead("smile", "How it feels", c.feeling), feel],
    [rowHead("triangle-alert", "Main problem"), problem],
    [rowHead("arrow-right", "Where they go next"), next],
  ];
  return html`
    <div class="jm" style="--n:${n}" role="table" aria-label="Journey map">
      <div class="jm-row jm-head" role="row"><div class="jm-corner" role="columnheader"><span class="jm-sub">Stage</span></div>
        ${st.map((s, i) => html`<div class="jm-cell" role="columnheader">${head(s, i)}</div>`)}</div>
      <div class="jm-row" role="row">${rows[0][0]}${st.map((s) => html`<div class="jm-cell" role="cell">${rows[0][1](s)}</div>`)}</div>
      <div class="jm-row jm-emo-row" role="row">${rowHead("heart", "Emotion", c.feeling, "+2 smooth, −2 frustrating")}
        <div class="jm-emo-cell" role="cell">${emotion(d, scope, st, rerender)}</div></div>
      ${rows.slice(1).map(([rh, f]) => html`<div class="jm-row" role="row">${rh}${st.map((s) => html`<div class="jm-cell" role="cell">${f(s)}</div>`)}</div>`)}
    </div>
    <div class="jm-cards">${st.map((s, i) => html`<article class="jm-card">
      ${head(s, i)}${reach(s)}
      <h4 class="jm-card-h">How it feels</h4>${feel(s)}
      <h4 class="jm-card-h">What they do</h4>${doing(s)}
      <h4 class="jm-card-h">Main problem</h4>${problem(s)}
      <h4 class="jm-card-h">Where they go next</h4>${next(s)}</article>`)}</div>`;
}
