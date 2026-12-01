"use strict";
/* UX Analytics dashboard. Plain JS, no build step. Icons: icons.js (Lucide, ISC). */
const $app = document.getElementById("app");
const $tip = document.getElementById("tip");
let DATA = null;
let currentPersona = null;
let journeyFilter = "all";

// ---------------------------------------------------------------- helpers
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (x, d = 0) => (x == null ? "–" : `${(100 * x).toFixed(d)}%`);
const num = (x) => (x == null ? "–" : Number(x).toLocaleString("en-US"));
const cap = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()).replace(/^Ai\b/, "AI");
const short = (s) => String(s || "").split(" (")[0];
const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
const gc = (g) => `var(--g${(g && g.color) || 1})`;
const persona = (id) => DATA.personas.find((p) => p.id === id);

const CHANNEL_ICON = { direct: "door-open", organic: "search", social: "share-2", referral: "link", email: "mail",
  paid: "megaphone", ai_assistant: "bot", developer_community: "code" };
const DEVICE_ICON = { desktop: "monitor", mobile: "smartphone", tablet: "tablet" };
const STAGE_ICON = { awareness: "eye", consideration: "compass", decision: "flag", onboarding: "door-open",
  adoption: "activity", support: "life-buoy", retention: "undo-2" };
const SIGNAL_ICON = { rage_click: "mouse-pointer-click", dead_click: "ban", u_turn: "undo-2", form_abandon: "file-x",
  form_error: "circle-x", error: "bug", zero_results: "search-x", task_fail: "flag" };
const KIND_ICON = { release: "rocket", campaign: "megaphone", season: "calendar", event: "flag" };
const TONE_ICON = { positive: "circle-check", negative: "triangle-alert", neutral: "info" };
const FEEL_ICON = { positive: "smile", neutral: "meh", frustrated: "frown" };
const DIM_ICON = { functional: "wrench", emotional: "smile", social: "users" };

// ---------------------------------------------------------------- building blocks
function bars(rows, { label = "label", value = "visitors", fmt = num, max = null, tip = null, icon = null, color = null } = {}) {
  if (!rows || !rows.length) return `<p class="muted small">Not enough data (below the k-anonymity threshold).</p>`;
  const m = max ?? Math.max(...rows.map((r) => r[value]));
  return `<div class="bars" ${color ? `style="--bar-color:${color}"` : ""}>${rows.map((r) => {
    const w = m ? Math.max(0.5, (100 * r[value]) / m) : 0;
    const t = tip ? tip(r) : `${r[label]}: ${fmt(r[value])}`;
    const ic = icon ? icon(r) : null;
    return `<div class="bar" data-tip="${esc(t)}"><span class="lab">${ic ? ICON(ic, "sm") : ""}<span>${esc(cap(r[label]))}</span></span>
      <span class="trk"><span class="fill" style="width:${w}%"></span></span><span class="val">${fmt(r[value])}</span></div>`;
  }).join("")}</div>`;
}

function dist(d, title, opts = {}) {
  if (!d) return "";
  if (d.hidden) return "";      // survey-only attribute below the coverage threshold
  const cov = d.coverage < 0.95 ? `Known for ${pct(d.coverage)} of visitors.` : "";
  return `<div><h4>${esc(title)}</h4>${bars(d.values, { value: "share", fmt: (v) => pct(v), max: 1,
    tip: (r) => `${r.label}: ${pct(r.share, 1)} (${num(r.visitors)} visitors)`, ...opts })}
    ${cov || opts.note ? `<p class="note">${esc([cov, opts.note].filter(Boolean).join(" "))}</p>` : ""}</div>`;
}

function hiddenSurveyNote(who) {
  const hidden = ["gender", "age_band", "seniority"].filter((k) => who[k] && who[k].hidden);
  if (!hidden.length) return "";
  const cov = Math.max(...hidden.map((k) => who[k].coverage));
  return `<p class="hidden-note">${ICON("lock", "sm")}<span>Survey-only attributes (${hidden.map((h) => cap(h).replace(" band", "")).join(", ")})
    are hidden: at most ${pct(cov)} answered, below the 30% needed to describe a group reliably.</span></p>`;
}

// higherIsBetter: true / false / null (neutral)
function delta(change, higherIsBetter = true, { points = false, note = "" } = {}) {
  if (change == null) return `<span class="delta flat">–</span>`;
  const v = points ? Math.round(change * 1000) / 10 : Math.round(change * 100);
  if (v === 0) return `<span class="delta flat">${ICON("minus", "sm")} 0${points ? " pts" : "%"}<span class="note">${esc(note)}</span></span>`;
  const up = v > 0;
  const cls = higherIsBetter == null ? "flat" : (up === higherIsBetter ? "good" : "bad");
  return `<span class="delta ${cls}">${ICON(up ? "arrow-up-right" : "arrow-down-right", "sm")}${up ? "+" : "−"}${Math.abs(v)}${points ? " pts" : "%"}<span class="note">${esc(note)}</span></span>`;
}

function kpi(icon, value, label, deltaHtml = "") {
  return `<div class="kpi"><div class="top-row">${ICON(icon, "sm")}<span>${esc(label)}</span></div>
    <div class="v">${value}</div>${deltaHtml}</div>`;
}

function periodKpis(d) {
  const per = d.trends.periods;
  if (!per || !per.current) return "";
  const c = per.current, p = per.previous, note = `vs previous ${per.days} days`;
  const ptsDelta = (a, b, hib) => (a == null || b == null ? delta(null) : delta(a - b, hib, { points: true, note }));
  return `<div class="kpis">
    ${kpi("users", num(c.visitors), `Visitors, last ${per.days} days`, delta(per.change.visitors, true, { note }))}
    ${kpi("target", pct(c.conversion_rate, 1), "Key conversion rate", ptsDelta(c.conversion_rate, p.conversion_rate, true))}
    ${kpi("circle-check", pct(c.task_success_rate), "Task success rate", ptsDelta(c.task_success_rate, p.task_success_rate, true))}
    ${kpi("triangle-alert", (c.friction_per_session ?? 0).toFixed(2), "Friction signals per visit", delta(per.change.friction_per_session, false, { note }))}
    ${kpi("layers", (c.pages_per_session ?? 0).toFixed(1), "Pages per visit", delta(per.change.pages_per_session, null, { note }))}
  </div>`;
}

function cardHead(icon, title, hint = "") {
  return `<div class="card-head"><span class="chip-ico">${ICON(icon)}</span><h3>${esc(title)}</h3>${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>`;
}

function statusFor(rate) {
  if (rate == null) return "";
  const [cls, icon, word] = rate >= 0.6 ? ["good", "circle-check", "healthy"] : rate >= 0.4 ? ["warn", "triangle-alert", "at risk"] : ["bad", "circle-x", "failing"];
  return `<span class="status ${cls}" aria-label="${word}">${ICON(icon, "sm")} ${pct(rate)}</span>`;
}

// ---------------------------------------------------------------- avatars & sedcards
function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

function avatar(p, size = 56) {
  const col = gc(p.group);
  const v = hash(p.alias + p.id) % 4;
  const extra = [
    "",
    `<path d="M21 22 C21 12 43 12 43 22 C40 17 24 17 21 22 Z" fill="var(--text)" opacity=".55"/>`,
    `<circle cx="27.5" cy="25" r="3.6" fill="none" stroke="var(--surface)" stroke-width="1.6"/><circle cx="36.5" cy="25" r="3.6" fill="none" stroke="var(--surface)" stroke-width="1.6"/><path d="M31.1 25h1.8" stroke="var(--surface)" stroke-width="1.6"/>`,
    `<circle cx="32" cy="11" r="5" fill="var(--text)" opacity=".55"/>`,
  ][v];
  const id = `av-${p.id}-${size}`;
  return `<span class="avatar-wrap" style="--gc:${col}">
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Illustration of ${esc(p.alias)}">
      <defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath></defs>
      <g clip-path="url(#${id})">
        <rect width="64" height="64" fill="color-mix(in srgb, ${col} 18%, var(--surface))"/>
        <path d="M8 66 C8 47 19 40 32 40 C45 40 56 47 56 66 Z" fill="${col}"/>
        <circle cx="32" cy="25" r="11" fill="color-mix(in srgb, ${col} 70%, var(--text))"/>
        ${extra}
      </g></svg>
    <span class="badge">${ICON(p.icon || "user")}</span></span>`;
}

// drop the week in progress: a partial week always looks like a collapse
function fullWeeks(values) {
  const w = DATA.trends.weeks;
  return w.length && w[w.length - 1].partial ? values.slice(0, -1) : values;
}

function sparkline(values, color, w = 110, h = 30) {
  values = fullWeeks(values || []);
  const pts = values.map((v, i) => [i, v]).filter(([, v]) => v != null);
  if (pts.length < 2) return `<span class="muted small">–</span>`;
  const max = Math.max(...pts.map(([, v]) => v)), min = Math.min(...pts.map(([, v]) => v));
  const x = (i) => 2 + (i / (values.length - 1)) * (w - 4);
  const y = (v) => h - 3 - ((v - min) / ((max - min) || 1)) * (h - 6);
  const d = pts.map(([i, v], k) => `${k ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const [li, lv] = pts[pts.length - 1];
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <path d="${d}" class="line" style="stroke:${color}"/><circle cx="${x(li)}" cy="${y(lv)}" r="3" fill="${color}"/></svg>`;
}

function topChannel(p) { const v = p.who.channel.values.find((x) => x.label !== "Other / suppressed"); return v ? v.label : null; }
function topDevice(p) { const v = p.who.device.values.find((x) => x.label !== "Other / suppressed"); return v ? v.label : null; }

function sedcard(p, pressed = false) {
  const job = p.goals[0];
  const pain = p.pains[0];
  const ch = topChannel(p), dev = topDevice(p);
  const chg = p.trend && p.trend.change;
  return `<button class="sed" data-persona="${p.id}" aria-pressed="${pressed}" style="--gc:${gc(p.group)}">
    <div class="sed-top">${avatar(p)}<div><h3>${esc(p.alias)}</h3><div class="title">${esc(p.name.replace(/^The /, ""))}</div></div>
      <span class="share" data-tip="${esc(`${num(p.visitors)} visitors`)}">${pct(p.share)}</span></div>
    <div class="sed-stats">
      <div>Converts<b>${pct(p.metrics.conversion_rate)}</b></div>
      <div>Task success<b>${pct(p.metrics.task_success_rate)}</b></div>
      <div>30-day trend<b>${chg == null ? "–" : `${chg > 0 ? "+" : chg < 0 ? "−" : ""}${Math.abs(Math.round(chg * 100))}%`}</b></div>
    </div>
    <dl class="facts">
      ${job ? `<div><dt>${ICON("target", "sm")}</dt><dd><b>Wants to</b> ${esc(job.task.charAt(0).toLowerCase() + job.task.slice(1))}</dd></div>` : ""}
      ${pain ? `<div><dt>${ICON(SIGNAL_ICON[pain.signal] || "triangle-alert", "sm")}</dt><dd><b>Struggles with</b> ${esc(short(pain.signal_label).toLowerCase())} on ${esc(pain.where.split(" (")[1] ? pain.where.split(" (")[1].replace(")", "") : pain.where)}</dd></div>` : ""}
      ${ch ? `<div><dt>${ICON(CHANNEL_ICON[ch] || "link", "sm")}</dt><dd><b>Comes via</b> ${esc(cap(ch).toLowerCase())}${dev ? `, mostly on ${esc(dev)}` : ""}</dd></div>` : ""}
    </dl>
    ${p.trend ? sparkline(p.trend.weekly, gc(p.group), 230, 30) : ""}
  </button>`;
}

// ---------------------------------------------------------------- line chart
function lineChart({ weeks, series, annotations = [], fmt = (v) => num(v), title = "" }) {
  const W = 560, H = 210, L = 46, R = 70, T = 22, B = 28;
  const n = weeks.length;
  const vals = series.flatMap((s) => s.values.filter((v) => v != null));
  if (!vals.length || n < 2) return `<p class="muted small">Not enough data yet.</p>`;
  let max = Math.max(...vals), min = Math.min(0, ...vals);
  if (max === min) max = min + 1;
  const step = niceStep((max - min) / 4);
  max = Math.ceil(max / step) * step;
  const x = (i) => L + (i / (n - 1)) * (W - L - R);
  const y = (v) => H - B - ((v - min) / (max - min)) * (H - T - B);
  const t0 = new Date(weeks[0].week).getTime(), t1 = new Date(weeks[n - 1].week).getTime();
  const xd = (iso) => x(((new Date(iso).getTime() - t0) / (t1 - t0)) * (n - 1));
  let grid = "";
  for (let v = min; v <= max + 1e-9; v += step) grid += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  const xl = weeks.map((w, i) => (i % 2 === 0 || i === n - 1) ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${fmtDate(w.week)}</text>` : "").join("");
  const anns = annotations.filter((a) => a.start >= weeks[0].week && a.start <= weeks[n - 1].week).map((a) => {
    const xs = xd(a.start), xe = a.end ? Math.min(xd(a.end), W - R) : null;
    return `${xe ? `<rect class="ann-band" x="${xs}" y="${T}" width="${Math.max(2, xe - xs)}" height="${H - T - B}"/>` : ""}
      <line class="ann-line" x1="${xs}" x2="${xs}" y1="${T}" y2="${H - B}"/>
      <g transform="translate(${xs - 8},${T - 18})" data-tip="${esc(`${a.label}\n${fmtDate(a.start)}${a.end ? ` – ${fmtDate(a.end)}` : ""}`)}">
        <circle class="ann-dot" cx="8" cy="8" r="9"/><g transform="translate(2,2) scale(.5)" style="color:var(--text-2)">${ICON(KIND_ICON[a.kind] || "flag").replace('class="ico "', "").replace("<svg", '<svg width="24" height="24"')}</g></g>`;
  }).join("");
  const lines = series.map((s) => {
    const pts = s.values.map((v, i) => [i, v]).filter(([, v]) => v != null);
    const full = pts.filter(([i]) => !weeks[i].partial), part = pts.filter(([i]) => i >= n - 2);
    const path = (arr) => arr.map(([i, v], k) => `${k ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const last = full[full.length - 1];
    const lastPart = weeks[n - 1].partial && pts.length && pts[pts.length - 1][0] === n - 1 ? pts[pts.length - 1] : null;
    return `<path class="line" d="${path(full)}" style="stroke:${s.color}"/>
      ${lastPart && part.length === 2 ? `<path class="line" d="${path(part)}" style="stroke:${s.color}" stroke-dasharray="4 4"/>` : ""}
      ${last ? `<text class="dlabel" x="${x(last[0]) + 8}" y="${y(last[1]) + 4}">${esc(series.length > 1 ? s.name : fmt(last[1]))}</text>` : ""}`;
  }).join("");
  const hits = weeks.map((w, i) => {
    const tip = `Week of ${fmtDate(w.week)}${w.partial ? " (in progress)" : ""}\n` + series.map((s) => `${s.name}: ${s.values[i] == null ? "suppressed" : fmt(s.values[i])}`).join("\n");
    const cw = (W - L - R) / (n - 1);
    return `<g class="hit-g" data-tip="${esc(tip)}"><rect class="hit" x="${x(i) - cw / 2}" y="${T}" width="${cw}" height="${H - T - B}"/>
      <line class="guide" x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H - B}"/>
      ${series.map((s) => s.values[i] == null ? "" : `<circle class="dot" cx="${x(i)}" cy="${y(s.values[i])}" r="${w.partial ? 3 : 0}" fill="${s.color}"/>`).join("")}</g>`;
  }).join("");
  const legend = series.length > 1 ? `<div class="legend">${series.map((s) => `<span><i style="--c:${s.color}"></i>${esc(s.name)}</span>`).join("")}</div>` : "";
  return `${legend}<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(title)}">
    ${grid}<line class="axis" x1="${L}" x2="${W - R}" y1="${y(min)}" y2="${y(min)}"/>${xl}${anns}${lines}${hits}</svg>`;
}
function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw || 1))); const f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }

// ---------------------------------------------------------------- views
const views = {
  overview(d) {
    const ins = d.insights;
    return `
    <div class="section-head"><h2>${ICON("gauge", "lg")} Overview</h2><span class="muted small">Last ${d.trends.periods.days || 30} days vs the ${d.trends.periods.days || 30} days before · k=${d.k_anonymity}</span></div>
    ${periodKpis(d)}
    <div class="insight-groups">${ins.groups.map((g) => {
      const items = ins.items.filter((i) => i.group === g.id);
      if (!items.length) return "";
      return `<section class="card">${cardHead(g.icon, g.label)}
        <ul class="ins-list">${items.map((i) => `<li><span class="tone-${i.tone}">${ICON(TONE_ICON[i.tone])}</span>
          <div><div class="t">${esc(i.title)}</div><div class="x">${esc(i.text)}</div></div></li>`).join("")}</ul></section>`;
    }).join("")}</div>
    <section class="card">${cardHead("users", "Persona groups", "click a persona to open it")}
      <div class="grid">${d.groups.map((g) => `
        <div class="group-block" style="--gc:${gc(g)}">
          <div class="group-head"><span class="swatch">${ICON(g.icon)}</span><div><strong>${esc(g.label)}</strong>
            <div class="meta">${pct(g.share)} of engaged visitors · ${g.personas.length} persona${g.personas.length > 1 ? "s" : ""}</div></div>
            <span class="group-share"><span style="width:${100 * g.share}%"></span></span></div>
          <div class="mini-avatars">${g.personas.map((id) => { const p = persona(id); return `<button class="mini" data-goto-persona="${p.id}" style="--gc:${gc(p.group)}">${avatar(p, 30)}<span><strong>${esc(p.alias)}</strong> <span class="muted">${esc(p.name.replace(/^The /, ""))}</span></span></button>`; }).join("")}</div>
        </div>`).join("")}</div></section>
    <div class="grid g3">
      <section class="card">${cardHead("id-card", "Job role")}${dist(d.who.role, "Share of visitors", { icon: (r) => roleIcon(r.label), note: "Inferred from behaviour; survey answers only fill gaps." })}</section>
      <section class="card">${cardHead("share-2", "How they arrive")}${dist(d.who.channel, "First-touch channel", { icon: (r) => CHANNEL_ICON[r.label] || "link" })}</section>
      <section class="card">${cardHead("monitor", "Device and context")}${dist(d.who.device, "Primary device", { icon: (r) => DEVICE_ICON[r.label] || "monitor" })}
        <div style="margin-top:14px">${dist(d.who.work_context, "When they visit", { icon: () => "calendar" })}</div></section>
      <section class="card">${cardHead("building-2", "Organisations")}${dist(d.who.industry, "Industry", { icon: () => "building-2" })}</section>
      <section class="card">${cardHead("users", "Buying committee")}${dist(d.who.buying_role, "Role in the purchase", { icon: (r) => ({ "decision maker": "award", gatekeeper: "shield-check", "end user": "user", influencer: "message-circle-question" }[r.label] || "user") })}</section>
      <section class="card">${cardHead("globe", "Where they are")}${dist(d.who.country, "Country", { icon: () => "globe" })}</section>
    </div>
    ${hiddenSurveyNote(d.who)}`;
  },

  trends(d) {
    const t = d.trends, w = t.weeks;
    const s = (key) => w.map((x) => x[key]);
    return `
    <div class="section-head"><h2>${ICON("trending-up", "lg")} Trends</h2><span class="muted small">Weekly, last ${w.length} weeks · dashed = week in progress</span></div>
    ${periodKpis(d)}
    ${t.annotations.length ? `<section class="card">${cardHead("flag", "Logged events", "markers on every chart")}
      <ul class="ann-list">${t.annotations.map((a) => `<li>${ICON(KIND_ICON[a.kind] || "flag", "sm")}<b>${esc(a.label)}</b> ${fmtDate(a.start)}${a.end ? `–${fmtDate(a.end)}` : " onward"}</li>`).join("")}</ul></section>` : ""}
    <div class="grid charts">
      <section class="card">${cardHead("users", "Visitors per week")}${lineChart({ weeks: w, annotations: t.annotations, title: "Visitors per week",
        series: [{ name: "Active visitors", values: s("visitors"), color: "var(--series-1)" }, { name: "New visitors", values: s("new_visitors"), color: "var(--series-2)" }] })}</section>
      <section class="card">${cardHead("target", "Key conversion rate")}${lineChart({ weeks: w, annotations: t.annotations, fmt: (v) => pct(v), title: "Conversion rate per week",
        series: [{ name: "Conversion rate", values: s("conversion_rate"), color: "var(--series-1)" }] })}</section>
      <section class="card">${cardHead("circle-check", "Task success rate")}${lineChart({ weeks: w, annotations: t.annotations, fmt: (v) => pct(v), title: "Task success per week",
        series: [{ name: "Task success", values: s("task_success_rate"), color: "var(--series-1)" }] })}</section>
      <section class="card">${cardHead("triangle-alert", "Friction signals per visit")}${lineChart({ weeks: w, annotations: t.annotations, fmt: (v) => v.toFixed(2), title: "Friction per visit per week",
        series: [{ name: "Friction per visit", values: s("friction_per_session"), color: "var(--series-1)" }] })}</section>
    </div>
    <section class="card">${cardHead("users", "How each persona develops", `active visitors, last ${t.periods.days} days vs before`)}
      ${d.personas.map((p) => { const r = t.personas.find((x) => x.id === p.id) || {}; return `<div class="move-row" style="--gc:${gc(p.group)}">
        <span></span><div class="who-cell">${avatar(p, 34)}<div><strong>${esc(p.alias)}</strong><div class="muted small">${esc(p.name.replace(/^The /, ""))}</div></div></div>
        <div class="spark-cell">${sparkline(r.weekly || [], gc(p.group))}</div><div style="text-align:right">${num(r.current)}<br>${delta(r.change, null)}</div></div>`; }).join("")}
    </section>
    <section class="card">${cardHead("activity", "Pains on the move", "share of visitors on that page who hit it")}
      ${t.pains.filter((p) => Math.min(p.exposed_visitors.current, p.exposed_visitors.previous) >= 20).slice(0, 8).map((p) => { const up = ["rising", "new"].includes(p.direction), down = ["falling", "resolved"].includes(p.direction);
        return `<div class="move-row"><span class="${up ? "tone-negative" : down ? "tone-positive" : "tone-neutral"}">${ICON(up ? "trending-up" : down ? "trending-down" : "minus")}</span>
        <div><div>${ICON(SIGNAL_ICON[p.signal] || "triangle-alert", "sm")} ${esc(p.statement)}</div>
          ${p.linked_event && Math.min(p.exposed_visitors.current, p.exposed_visitors.previous) >= 40 ? `<span class="event-chip">${ICON(KIND_ICON[p.linked_event.kind] || "flag", "sm")} Changes around “${esc(p.linked_event.label)}” (${fmtDate(p.linked_event.start)})</span>` : ""}</div>
        <div class="spark-cell">${sparkline(p.weekly, up ? "var(--bad)" : down ? "var(--good)" : "var(--text-3)")}</div>
        <div style="text-align:right" class="small">${pct(p.previous_share)} → <strong>${pct(p.current_share)}</strong></div></div>`; }).join("") || `<p class="muted small">No significant changes.</p>`}
    </section>
    <div class="grid g3">
      <section class="card">${cardHead("search", "Searches gaining ground")}${bars(dedupeTerms(t.searches).slice(0, 8).map((x) => ({ ...x, label: x.term })), { value: "current", icon: () => "search",
        fmt: (v) => num(v), tip: (r) => `${r.term}: ${r.current} visitors in the last 30 days (was ${r.previous}), ${r.change == null ? "new" : (r.change > 0 ? "+" : "") + Math.round(100 * r.change) + "%"} per visitor` })}
        <p class="note">Visitors searching for it in the last 30 days, sorted by growth.</p></section>
      <section class="card">${cardHead("share-2", "Channel mix shift")}<table><thead><tr><th>Channel</th><th class="num">Now</th><th class="num">Change</th></tr></thead><tbody>
        ${t.channels.map((c) => `<tr><td>${ICON(CHANNEL_ICON[c.channel] || "link", "sm")} ${esc(cap(c.channel))}</td><td class="num">${pct(c.current_share)}</td><td class="num">${delta(c.change, null)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Share of visitors arriving through each channel at least once.</p></section>
      <section class="card">${cardHead("list-checks", "Task success change")}<table><thead><tr><th>Task</th><th class="num">Now</th><th class="num">Change</th></tr></thead><tbody>
        ${t.tasks.map((x) => `<tr><td>${esc(x.label)}</td><td class="num">${pct(x.current)}</td><td class="num">${delta(x.change_points, true, { points: true })}</td></tr>`).join("")}</tbody></table></section>
    </div>`;
  },

  personas(d) {
    if (!d.personas.length) return `<h2>Personas</h2><p class="muted">Not enough data to form personas yet.</p>`;
    currentPersona = currentPersona && persona(currentPersona) ? currentPersona : d.personas[0].id;
    const p = persona(currentPersona);
    return `
    <div class="section-head"><h2>${ICON("users", "lg")} Personas</h2><span class="muted small">Clustered on behaviour · grouped by role family</span></div>
    ${d.groups.map((g) => `<section class="group-block" style="--gc:${gc(g)}">
      <div class="group-head"><span class="swatch">${ICON(g.icon)}</span><div><h3>${esc(g.label)}</h3>
        <div class="meta">${pct(g.share)} of engaged visitors · ${num(g.visitors)} visitors</div></div><span class="group-share"><span style="width:${100 * g.share}%"></span></span></div>
      <div class="sed-grid">${g.personas.map((id) => sedcard(persona(id), id === currentPersona)).join("")}</div></section>`).join("")}
    ${personaDetail(p)}`;
  },

  journeys(d) {
    const sel = journeyFilter === "all" ? null : persona(journeyFilter);
    const jm = sel ? sel.journey_map : d.journey_map;
    const jr = sel ? sel.journey : d.journeys;
    return `
    <div class="section-head"><h2>${ICON("route", "lg")} Journeys</h2><span class="muted small">${sel ? `${esc(sel.alias)} · ${num(sel.visitors)} visitors` : `All engaged visitors · ${num(jm.visitors)}`}</span></div>
    <div class="persona-filter" role="group" aria-label="Show the journey of">
      <button class="all" data-journey="all" aria-pressed="${!sel}">All visitors</button>
      ${d.personas.map((p) => `<button data-journey="${p.id}" aria-pressed="${sel && sel.id === p.id}" style="--gc:${gc(p.group)}">${avatar(p, 26)}${esc(p.alias)}</button>`).join("")}
    </div>
    <div class="explain">${ICON("info")}<span><strong>How to read this:</strong> every column is a stage of the journey, from first contact (awareness) to using the product and getting support.
      Read each column top to bottom: how many people get there, what they do, how it feels (based on friction signals per page), the main problem, and where they go next.
      People move back and forth, so “next” can point to an earlier stage.</span></div>
    <div class="kpis">
      ${kpi("target", pct(jr.conversion_rate, 1), "Visitors converting")}
      ${kpi("repeat", jr.median_sessions_to_convert || "–", "Median visits to convert")}
      ${kpi("clock", jr.median_days_to_convert || "–", "Median days to convert")}
    </div>
    ${journeyMap(jm)}
    <section class="card">${cardHead("workflow", "Most common stage sequences")}
      ${(jr.top_paths || []).map((r) => `<div class="path-row"><div class="chain">${r.path.replace(" ↺", "").split(" → ").map((st) => `<span class="pill">${ICON(STAGE_ICON[st] || "circle", "sm")}${esc(st)}</span>`).join(ICON("arrow-right", "sm"))}
        ${r.path.endsWith("↺") ? `<span class="pill" data-tip="These visitors went back and forth between the stages">${ICON("repeat", "sm")} back and forth</span>` : ""}</div>
        <span class="trk-cell"><span class="bar"><span class="trk" style="grid-column:1/-1"><span class="fill" style="width:${Math.min(100, 100 * r.share / (jr.top_paths[0].share || 1))}%"></span></span></span></span>
        <span class="small" style="text-align:right">${pct(r.share)}</span></div>`).join("") || `<p class="muted small">No sequence is shared by enough visitors.</p>`}
      <p class="note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${d.k_anonymity} visitors are shown.</p>
    </section>`;
  },

  jobs(d) {
    const tch = Object.fromEntries(d.trends.tasks.map((t) => [t.id, t]));
    return `
    <div class="section-head"><h2>${ICON("target", "lg")} Jobs to be done</h2><span class="muted small">Opportunity = importance + max(importance − satisfaction, 0)</span></div>
    <section class="card">${cardHead("chart-line", "Opportunity landscape", "top left = underserved")}${scatter(d.tasks)}
      <p class="note">Importance: share of visitors attempting the job (scaled 0–10). Satisfaction: observed task success (0–10).</p></section>
    <section class="card table-wrap"><table>
      <thead><tr><th>Job</th><th>Type</th><th class="num">Visitors</th><th class="num">Success</th><th class="num">30-day change</th><th class="num">Opportunity</th></tr></thead>
      <tbody>${d.tasks.map((t) => `<tr>
        <td><strong>${esc(t.label)}</strong><br><span class="muted">${esc(t.job.text)}</span>
        ${t.success_drivers.length ? `<br><span class="small muted">${ICON("lightbulb", "sm")} Success more likely after: ${t.success_drivers.map((s) => esc(s.topic)).join(", ")}</span>` : ""}
        ${t.top_exit_pages.length ? `<br><span class="small muted">${ICON("log-out", "sm")} Drop-off at: ${t.top_exit_pages.slice(0, 2).map((s) => esc(s.url)).join(", ")}</span>` : ""}</td>
        <td>${ICON(DIM_ICON[t.job_dimension] || "wrench", "sm")} ${esc(cap(t.job_dimension))}</td>
        <td class="num">${num(t.visitors)}</td><td class="num">${statusFor(t.success_rate)}</td>
        <td class="num">${tch[t.id] ? delta(tch[t.id].change_points, true, { points: true }) : "–"}</td><td class="num"><strong>${t.opportunity}</strong></td></tr>`).join("")}
      </tbody></table></section>`;
  },

  pains(d) {
    const n = d.needs;
    const bySignal = {};
    d.pains.forEach((p) => { (bySignal[p.signal] = bySignal[p.signal] || []).push(p); });
    const trend = Object.fromEntries(d.trends.pains.map((p) => [p.signal + p.where, p]));
    return `
    <div class="section-head"><h2>${ICON("triangle-alert", "lg")} Pains &amp; needs</h2><span class="muted small">Severity = share of visitors affected × signal weight</span></div>
    <div class="grid g2">${Object.entries(bySignal).map(([sig, rows]) => `<section class="card">${cardHead(SIGNAL_ICON[sig] || "triangle-alert", short(rows[0].signal_label), rows[0].signal_label.includes("(") ? rows[0].signal_label.split("(")[1].replace(")", "") : "")}
      <ul class="ins-list">${rows.map((p) => { const tr = trend[p.signal + p.where]; return `<li><span class="tone-negative">${ICON("triangle-alert", "sm")}</span><div>
        <div class="x" style="color:var(--text)">${esc(p.statement)}</div>
        <div class="small muted">${num(p.visitors)} visitors (${pct(p.share, 1)}) · severity <strong>${p.severity}</strong> ${tr ? `· ${delta(tr.change, false, { note: "vs previous 30 days" })}` : ""}</div></div></li>`; }).join("")}</ul></section>`).join("")}</div>
    <div class="grid g2">
      <section class="card">${cardHead("book-open", "What people read up on")}${bars(n.content_needs, { icon: () => "book-open" })}</section>
      <section class="card">${cardHead("search-x", "Unmet needs: searches with no results")}${bars(n.content_gaps, { label: "query", icon: () => "search-x", color: "var(--bad)" })}</section>
      <section class="card">${cardHead("search", "Top search terms")}${bars(n.search_terms, { label: "term", icon: () => "search" })}</section>
      ${n.declared_goals.length ? `<section class="card">${cardHead("notebook-pen", "Goals people told us")}${bars(n.declared_goals)}</section>` : ""}
    </div>`;
  },

  orgs(d) {
    const o = d.organizations;
    return `
    <div class="section-head"><h2>${ICON("building-2", "lg")} Organisations</h2><span class="muted small">Company level only · ${pct(o.coverage)} of visitors on identifiable corporate networks</span></div>
    <section class="card table-wrap"><table>
      <thead><tr><th>Organisation</th><th>Industry</th><th>Size</th><th class="num">Visitors</th><th class="num">Roles</th><th>Furthest stage</th><th class="num">Intent</th><th>Interested in</th></tr></thead>
      <tbody>${o.organizations.map((r) => `<tr><td>${ICON("building-2", "sm")} <strong>${esc(r.name)}</strong>${r.converted ? ` <span class="status good">${ICON("circle-check", "sm")} converted</span>` : ""}</td>
        <td>${esc(r.industry)}</td><td>${esc(r.size_band)}</td><td class="num">${num(r.visitors)}</td><td class="num">${r.committee_breadth}</td>
        <td>${ICON(STAGE_ICON[r.furthest_stage] || "flag", "sm")} ${esc(cap(r.furthest_stage))}</td><td class="num">${r.avg_intent}</td><td class="small muted">${r.top_topics.map(esc).join(", ")}</td></tr>`).join("")}
      </tbody></table>
      <p class="note">Only organisations with ≥ ${d.k_anonymity} visitors are listed. Residential and mobile networks are never resolved; per-role counts inside an organisation are never shown.</p></section>`;
  },

  privacy(d) {
    const p = d.privacy, ing = p.ingest;
    return `
    <div class="section-head"><h2>${ICON("shield-check", "lg")} Privacy &amp; compliance</h2><a class="small" href="/api/privacy/ropa" target="_blank" rel="noopener">Record of processing (JSON)</a></div>
    ${p.using_dev_secret ? `<div class="warnbox"><strong>Development secret in use.</strong> Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</div>` : ""}
    <div class="kpis">
      ${kpi("download", num(ing.received), "Visits received")}
      ${kpi("ban", num(ing.dropped_no_consent), "Dropped: no consent")}
      ${kpi("lock", num(ing.stored), "Stored (pseudonymised)")}
      ${kpi("eye", num(p.cells_suppressed), "Breakdown cells suppressed")}
    </div>
    <div class="grid g2">
      <section class="card">${cardHead("shield-check", "Safeguards active")}<ul class="ins-list">
        ${[["circle-check", "Consent gate: visits without analytics consent are discarded before storage."],
           ["lock", `Keyed pseudonyms (HMAC-SHA256), rotated ${p.pseudonym_rotation}.`],
           ["globe", "IP addresses truncated and used only for company lookup; never stored."],
           ["link", "URLs reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed."],
           ["users", `k-anonymity with k = ${p.k_anonymity} on every breakdown; no individual-level views.`],
           ["ban", "No inference of special-category data (Art. 9). Gender and age are never inferred."],
           ["notebook-pen", "Behaviour first: survey answers only fill gaps, and survey-only attributes are hidden below 30% coverage."],
           ["calendar", `Retention: ${p.retention_days} days, enforced on every sync.`],
           ["file-text", "Data-subject export and erasure via /api/dsar/*; all actions audit-logged."]]
          .map(([i, t]) => `<li><span class="tone-positive">${ICON(i, "sm")}</span><div class="x" style="color:var(--text)">${esc(t)}</div></li>`).join("")}</ul></section>
      <section class="card">${cardHead("eye", "Suppressed cells by dimension")}${bars(Object.entries(p.suppressed_by_dimension).map(([k, v]) => ({ label: k, visitors: v })).sort((a, b) => b.visitors - a.visitors).slice(0, 10))}
        <p class="note">Survey answers available for ${pct(p.declared_coverage)} of visitors. ${num(ing.enriched_org)} visits resolved to an organisation.</p></section>
    </div>`;
  },
};

function dedupeTerms(rows) {
  // drop single words already covered by a two-word phrase in the list
  const phrases = rows.filter((r) => r.term.includes(" ")).map((r) => r.term);
  return rows.filter((r) => r.term.includes(" ") || !phrases.some((ph) => ph.split(" ").includes(r.term)));
}

function roleIcon(label) {
  const p = DATA.personas.find((x) => x.role === label);
  return p ? p.icon : "user";
}

function journeyMap(jm) {
  const st = jm.stages;
  if (!st.length) return `<p class="muted">Not enough data for a journey map.</p>`;
  const rowh = (icon, t) => `<div class="rowh">${ICON(icon, "sm")}<span>${t}</span></div>`;
  const cells = [];
  cells.push(`<div class="corner"></div>`);
  st.forEach((s) => cells.push(`<div class="colh"><div class="name">${ICON(STAGE_ICON[s.stage] || "flag")}${esc(s.stage)}</div>
    <div class="bar" style="grid-template-columns:1fr 40px" data-tip="${esc(`${num(s.visitors)} visitors reach this stage`)}"><span class="trk"><span class="fill" style="width:${100 * s.share}%"></span></span><span class="val">${pct(s.share)}</span></div></div>`));
  cells.push(rowh("activity", "What they do"));
  st.forEach((s) => cells.push(`<div><ul>${s.doing.map((x) => `<li>${esc(x.topic)} <span class="muted">${pct(x.share)}</span></li>`).join("") || "–"}</ul></div>`));
  cells.push(rowh("smile", "How it feels"));
  st.forEach((s) => cells.push(`<div><span class="feel ${s.feeling}">${ICON(FEEL_ICON[s.feeling])}${esc(cap(s.feeling))}</span>
    <div class="muted small">${s.friction_rate.toFixed(2)} friction signals per page${s.median_seconds_per_page ? ` · ${s.median_seconds_per_page}s per page` : ""}</div></div>`));
  cells.push(rowh("triangle-alert", "Main problem"));
  st.forEach((s) => cells.push(`<div>${s.pain ? `<span data-tip="${esc(s.pain.statement)}">${ICON(SIGNAL_ICON[s.pain.signal] || "triangle-alert", "sm")} ${esc(short(s.pain.signal_label))}</span>
    <div class="muted small" style="overflow-wrap:anywhere">${esc(s.pain.where)}</div>` : `<span class="muted">No problem clears the threshold</span>`}</div>`));
  cells.push(rowh("arrow-right", "Where they go next"));
  st.forEach((s) => cells.push(`<div><ul class="next">${s.next.map((n) => {
    const cls = n.to === "converted" ? "conv" : n.to === "left the site" ? "left" : "";
    const ic = n.to === "converted" ? "circle-check" : n.to === "left the site" ? "log-out" : (STAGE_ICON[n.to] || "arrow-right");
    return `<li class="${cls}">${ICON(ic, "sm")}<span>${esc(n.to)}</span><span class="muted" style="margin-left:auto">${pct(n.share)}</span></li>`; }).join("")}</ul>
    <div class="muted small" style="margin-top:6px">${pct(s.converted_later)} of them convert at some point</div></div>`));
  return `<section class="card jmap-wrap"><div class="jmap" style="--cols:${st.length}">${cells.join("")}</div></section>`;
}

function personaDetail(p) {
  const w = p.who;
  const jm = p.journey_map.stages;
  return `
  <article class="card pdetail" aria-label="Persona ${esc(p.alias)}" style="--gc:${gc(p.group)}">
    <div class="head">${avatar(p, 72)}<div><h2>${esc(p.alias)} · ${esc(p.name)}</h2>
      <p class="muted small">${ICON(p.group.icon, "sm")} ${esc(p.group.label)} · ${num(p.visitors)} visitors · ${pct(p.share)} of engaged visitors</p></div></div>
    <p>${esc(p.summary)}</p>
    <div class="kpis">
      ${kpi("target", pct(p.metrics.conversion_rate), "Converts")}
      ${kpi("circle-check", pct(p.metrics.task_success_rate), "Task success")}
      ${kpi("triangle-alert", p.metrics.friction_per_session, "Friction per visit")}
      ${kpi("gauge", p.metrics.avg_intent, "Intent (0–100)")}
      ${kpi("trending-up", p.trend && p.trend.change != null ? `${p.trend.change > 0 ? "+" : ""}${Math.round(100 * p.trend.change)}%` : "–", "Change, last 30 days")}
    </div>
    <div class="grid g2">
      <section><div class="section-title">${ICON("target", "sm")} Jobs to be done</div><ol class="jobs">${p.jobs.map((j) => `<li>${esc(j)}</li>`).join("")}</ol></section>
      <section><div class="section-title">${ICON("list-checks", "sm")} Tasks and how well they go</div>${bars(p.goals, { label: "task", value: "success_rate", fmt: (v) => pct(v), max: 1, color: gc(p.group),
        tip: (r) => `${r.task}: ${pct(r.success_rate)} success across ${num(r.visitors)} visitors` })}<p class="note">Bar = task success rate.</p></section>
      <section><div class="section-title">${ICON("triangle-alert", "sm")} Pains</div>${p.pains.length ? `<ul class="ins-list">${p.pains.map((x) => `<li><span class="tone-negative">${ICON(SIGNAL_ICON[x.signal] || "triangle-alert", "sm")}</span><div class="x" style="color:var(--text)">${esc(x.statement)} <span class="muted">(${pct(x.share)})</span></div></li>`).join("")}</ul>` : `<p class="muted small">No pain clears the threshold.</p>`}</section>
      <section><div class="section-title">${ICON("book-open", "sm")} Needs</div>${bars(p.needs.content_needs.slice(0, 6), { value: "share", fmt: (v) => pct(v), max: 1, color: gc(p.group) })}
        ${p.needs.content_gaps.length ? `<p class="note">${ICON("search-x", "sm")} No results for: ${p.needs.content_gaps.slice(0, 4).map((g) => `“${esc(g.query)}”`).join(", ")}</p>` : ""}</section>
    </div>
    <section><div class="section-title">${ICON("route", "sm")} Journey at a glance</div>
      <div class="chain">${jm.map((s) => `<span class="pill" data-tip="${esc(`${pct(s.share)} reach this stage · ${s.feeling}`)}">${ICON(STAGE_ICON[s.stage] || "flag", "sm")}${esc(s.stage)} <span class="feel ${s.feeling}">${ICON(FEEL_ICON[s.feeling], "sm")}</span></span>`).join(ICON("arrow-right", "sm"))}</div>
      <p class="note"><a href="#" data-open-journey="${p.id}">Open ${esc(p.alias)}'s full journey map →</a></p></section>
    <section><div class="section-title">${ICON("id-card", "sm")} Who they are</div>
      <div class="grid g3">
        ${dist(w.role, "Job role", { icon: (r) => roleIcon(r.label), color: gc(p.group) })}
        ${dist(w.buying_role, "Role in the purchase", { color: gc(p.group) })}
        ${dist(w.expertise, "Expertise", { color: gc(p.group) })}
        ${dist(w.channel, "How they arrive", { icon: (r) => CHANNEL_ICON[r.label] || "link", color: gc(p.group) })}
        ${dist(w.device, "Device", { icon: (r) => DEVICE_ICON[r.label] || "monitor", color: gc(p.group) })}
        ${dist(w.industry, "Industry", { color: gc(p.group) })}
        ${dist(w.company_size, "Company size", { color: gc(p.group) })}
        ${dist(w.work_context, "When they visit", { color: gc(p.group) })}
        ${dist(w.seniority, "Seniority (survey)", { color: gc(p.group) })}
        ${dist(w.gender, "Gender (survey)", { color: gc(p.group) })}
        ${dist(w.age_band, "Age band (survey)", { color: gc(p.group) })}
      </div>${hiddenSurveyNote(w)}</section>
    ${p.voice.length ? `<section><div class="section-title">${ICON("message-circle-question", "sm")} In their words</div>${p.voice.map((v) => `<p class="quote">“${esc(v)}”</p>`).join("")}</section>` : ""}
  </article>`;
}

function scatter(tasks) {
  const W = 720, H = 380, L = 44, R = 20, T = 16, B = 40;
  const x = (v) => L + (v / 10) * (W - L - R);
  const y = (v) => H - B - (v / 10) * (H - T - B);
  const ticks = [0, 2, 4, 6, 8, 10];
  const zone = `<polygon class="zone" points="${x(0)},${y(10)} ${x(0)},${y(0)} ${x(10)},${y(10)}"/>`;
  const grid = ticks.map((t) => `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${y(0)}" y2="${y(10)}"/><line class="grid" x1="${x(0)}" x2="${x(10)}" y1="${y(t)}" y2="${y(t)}"/>
    <text x="${x(t)}" y="${H - B + 16}" text-anchor="middle">${t}</text><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join("");
  const top = new Set(tasks.slice(0, 3).map((t) => t.id));
  const dots = tasks.map((t) => {
    const tip = `${t.label}\nimportance ${t.importance}, satisfaction ${t.satisfaction}, opportunity ${t.opportunity}`;
    const cx = x(t.satisfaction), cy = y(t.importance);
    const labelW = 7 * t.label.length;
    const blocked = (dir) => tasks.some((o) => o !== t && Math.abs(y(o.importance) - cy) < 14 &&
      (dir > 0 ? x(o.satisfaction) > cx && x(o.satisfaction) < cx + labelW + 14 : x(o.satisfaction) < cx && x(o.satisfaction) > cx - labelW - 14));
    const anchor = cx + labelW > W - R || (blocked(1) && !blocked(-1)) ? "end" : "start", dx = anchor === "end" ? -10 : 10;
    return `<circle class="dot" cx="${cx}" cy="${cy}" r="6" fill="var(--series-1)" tabindex="0" data-tip="${esc(tip)}" aria-label="${esc(tip)}"/>
      ${top.has(t.id) ? `<text class="dlabel" x="${cx + dx}" y="${cy + 4}" text-anchor="${anchor}">${esc(t.label)}</text>` : ""}`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Importance versus satisfaction per job">
    ${zone}${grid}
    <line class="axis" x1="${x(0)}" x2="${x(10)}" y1="${y(0)}" y2="${y(0)}"/><line class="axis" x1="${x(0)}" x2="${x(0)}" y1="${y(0)}" y2="${y(10)}"/>
    <text x="${x(5)}" y="${H - 6}" text-anchor="middle">Satisfaction →</text>
    <text x="12" y="${y(5)}" transform="rotate(-90 12 ${y(5)})" text-anchor="middle">Importance →</text>
    <text x="${x(0.3)}" y="${y(9.4)}">Underserved</text>${dots}</svg>`;
}

// ---------------------------------------------------------------- routing & interactions
const TABS = [["overview", "gauge", "Overview"], ["trends", "trending-up", "Trends"], ["personas", "users", "Personas"],
  ["journeys", "route", "Journeys"], ["jobs", "target", "Jobs to be done"], ["pains", "triangle-alert", "Pains & needs"],
  ["orgs", "building-2", "Organisations"], ["privacy", "shield-check", "Privacy"]];

function render(tab) {
  document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
  $app.innerHTML = views[tab](DATA);
  try { localStorage.setItem("uxa-tab", tab); } catch (_) { /* storage unavailable */ }
}

document.querySelector(".tabs").innerHTML = TABS.map(([id, ic, label]) => `<button role="tab" data-tab="${id}" aria-selected="false">${ICON(ic, "sm")}${esc(label)}</button>`).join("");
document.querySelector(".logo").innerHTML = ICON("users");
document.querySelector(".tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]");
  if (b) render(b.dataset.tab);
});
$app.addEventListener("click", (e) => {
  const c = e.target.closest("[data-persona]");
  if (c) { currentPersona = c.dataset.persona; render("personas"); document.querySelector(".pdetail")?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  const g = e.target.closest("[data-goto-persona]");
  if (g) { currentPersona = g.dataset.gotoPersona; render("personas"); document.querySelector(".pdetail")?.scrollIntoView({ block: "start" }); return; }
  const j = e.target.closest("[data-journey]");
  if (j) { journeyFilter = j.dataset.journey; render("journeys"); return; }
  const oj = e.target.closest("[data-open-journey]");
  if (oj) { e.preventDefault(); journeyFilter = oj.dataset.openJourney; render("journeys"); window.scrollTo(0, 0); }
});

function showTip(el, x, y) {
  $tip.textContent = el.dataset.tip; $tip.hidden = false;
  const r = $tip.getBoundingClientRect();
  $tip.style.left = `${Math.max(8, Math.min(window.innerWidth - r.width - 8, x + 12))}px`;
  $tip.style.top = `${Math.max(8, y - r.height - 10)}px`;
}
document.addEventListener("pointermove", (e) => {
  const el = e.target.closest?.("[data-tip]");
  if (el) showTip(el, e.clientX, e.clientY); else $tip.hidden = true;
});
document.addEventListener("focusin", (e) => {
  const el = e.target.closest?.("[data-tip]");
  if (el) { const r = el.getBoundingClientRect(); showTip(el, r.right, r.top); }
});
document.addEventListener("focusout", () => { $tip.hidden = true; });

fetch("/api/analysis").then((r) => r.json()).then((d) => {
  DATA = d;
  document.getElementById("site-name").textContent = `${d.site.name || "Your site"} · people, not pageviews`;
  let tab = "overview";
  try { tab = localStorage.getItem("uxa-tab") || tab; } catch (_) { /* ignore */ }
  render(views[tab] ? tab : "overview");
}).catch((err) => { $app.innerHTML = `<p class="warnbox"><strong>Could not load analysis.</strong> ${esc(err)}</p>`; });
