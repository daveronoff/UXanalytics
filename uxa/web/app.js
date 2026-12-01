"use strict";
/* UX Analytics dashboard. Plain JS, no build step. Icons: icons.js (Lucide, ISC). */
const $app = document.getElementById("app");
const $tip = document.getElementById("tip");
let DATA = null;
let scope = "all";          // "all" or a persona id; applies to every tab
let currentTab = "overview";
let assumptionFilter = { area: "all", confidence: "all" };

// ---------------------------------------------------------------- helpers
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (x, d = 0) => (x == null ? "–" : `${(100 * x).toFixed(d)}%`);
const num = (x) => (x == null ? "–" : Number(x).toLocaleString("en-US"));
const cap = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()).replace(/^Ai\b/, "AI");
const short = (s) => String(s || "").split(" (")[0];
const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
const gc = (g) => `var(--g${(g && g.color) || 1})`;
// Each group color also has its own M3 Expressive shape (avatars, group swatches), so groups never differ by color alone.
const GROUP_SHAPE = { 1: "cookie-9", 2: "clover-4", 3: "triangle", 4: "pentagon" };
const gshape = (g) => GROUP_SHAPE[(g && g.color) || 1] || "circle";
const persona = (id) => DATA.personas.find((p) => p.id === id);
const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (_) { /* unavailable */ } } };

const CHANNEL_ICON = { direct: "door-open", organic: "search", social: "share-2", referral: "link", email: "mail",
  paid: "megaphone", ai_assistant: "bot", developer_community: "code" };
const DEVICE_ICON = { desktop: "monitor", mobile: "smartphone", tablet: "tablet" };
const STAGE_ICON = { awareness: "eye", consideration: "compass", decision: "flag", onboarding: "door-open",
  adoption: "activity", support: "life-buoy", retention: "undo-2" };
const SIGNAL_ICON = { rage_click: "mouse-pointer-click", dead_click: "ban", u_turn: "undo-2", form_abandon: "file-x",
  form_error: "circle-x", error: "bug", zero_results: "search-x", task_fail: "flag", form_retry: "repeat",
  search_refine: "search", search_exit: "search-x", not_found: "file-x", quick_exit: "log-out" };
const KIND_ICON = { release: "rocket", campaign: "megaphone", season: "calendar", event: "flag" };
const TONE_ICON = { positive: "circle-check", negative: "triangle-alert", neutral: "info" };
const FEEL_ICON = { positive: "smile", neutral: "meh", frustrated: "frown" };
const DIM_ICON = { functional: "wrench", emotional: "smile", social: "users" };
const AREA_LABEL = { persona: "Who the personas are", job: "Jobs to be done", need: "Needs", journey: "Journeys",
  pain: "Pains", trend: "Trends", demographics: "Age and gender" };

// ---------------------------------------------------------------- the persona scope
// Every tab reads its data through S(): the whole site, or one persona's slice of it.
function S() {
  if (scope === "all") return DATA;
  const p = persona(scope);
  if (!p) { scope = "all"; return DATA; }
  return { ...DATA, metrics: p.metrics, who: p.who, tasks: p.tasks, pains: p.pains, needs: p.needs,
    journeys: p.journey, journey_map: p.journey_map, trends: p.trends, insights: p.insights, _persona: p };
}
// Tabs whose content doesn't change with the persona: the scope bar is hidden there.
const UNSCOPED_TABS = new Set(["orgs", "connectors", "privacy"]);
const scoped = () => !UNSCOPED_TABS.has(currentTab);
function scopeName() { const p = scope !== "all" && persona(scope); return p ? `${p.alias}, ${p.title}` : "All visitors"; }

// ---------------------------------------------------------------- evidence markers
const BASIS_LABEL = { measured: "Measured", derived: "Derived", assumption: "Assumed", validated: "Validated", google: "Google estimate" };
const BASIS_HELP = {
  measured: "Counted directly in the connected data.",
  derived: "Calculated from measured data by a fixed rule.",
  assumption: "Our interpretation of the data. Check it before acting on it.",
  validated: "An assumption confirmed by direct evidence, such as survey answers.",
  google: "Google's own modelled estimate, aggregated and thresholded by Google.",
};
function evDot(basis) {
  if (basis === "measured" || basis === "validated") return `<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="currentColor"/></svg>`;
  if (basis === "derived") return `<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6 1.4a4.6 4.6 0 0 1 0 9.2z" fill="currentColor"/></svg>`;
  if (basis === "google") return `<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 1.6"/></svg>`;
  return `<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="url(#hatch)" stroke="currentColor" stroke-width="1.6"/></svg>`;
}
function connectorName(id) { const c = (DATA.connectors || []).find((x) => x.id === id); return c ? c.name : id; }
function ev(c, { compact = false } = {}) {
  if (!c || !c.basis) return "";
  const lvl = c.confidence;
  const bars = lvl ? `<span class="ev-m" aria-hidden="true">${["low", "medium", "high"].map((l, i) => `<i class="${i <= ["low", "medium", "high"].indexOf(lvl) ? "on" : ""}"></i>`).join("")}</span>` : "";
  const tip = [`${BASIS_LABEL[c.basis] || c.basis}${lvl ? `, ${lvl} confidence` : ""}`, BASIS_HELP[c.basis], c.why,
    c.validate ? `How to check: ${c.validate}` : "", c.improve_with && c.improve_with.length ? `More certain with: ${c.improve_with.map(connectorName).join(", ")}` : ""]
    .filter(Boolean).join("\n");
  return `<span class="ev ev-${c.basis}${compact ? " compact" : ""}" tabindex="0" data-tip="${esc(tip)}" aria-label="${esc(`${BASIS_LABEL[c.basis]}${lvl ? `, ${lvl} confidence` : ""}`)}">${evDot(c.basis)}<span class="ev-t">${esc(BASIS_LABEL[c.basis] || c.basis)}</span>${bars}</span>`;
}

// ---------------------------------------------------------------- building blocks
function bars(rows, { label = "label", value = "visitors", fmt = num, max = null, tip = null, icon = null, color = null } = {}) {
  if (!rows || !rows.length) return `<p class="muted small">Not enough data yet: every group shown must have at least ${DATA.k_anonymity} visitors.</p>`;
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
  if (!d || d.hidden) return "";
  const cov = d.coverage != null && d.coverage < 0.95 ? `Known for ${pct(d.coverage)} of visitors.` : "";
  return `<div><h4>${esc(title)} ${opts.claim ? ev(opts.claim) : ""}</h4>${bars(d.values, { value: "share", fmt: (v) => pct(v), max: 1,
    tip: (r) => `${r.label}: ${pct(r.share, 1)}${r.visitors ? ` (${num(r.visitors)} visitors)` : ""}`, ...opts })}
    ${cov || opts.note ? `<p class="note">${esc([cov, opts.note].filter(Boolean).join(" "))}</p>` : ""}</div>`;
}

function delta(change, higherIsBetter = true, { points = false, note = "" } = {}) {
  if (change == null) return `<span class="delta flat">–</span>`;
  const v = points ? Math.round(change * 1000) / 10 : Math.round(change * 100);
  if (v === 0) return `<span class="delta flat">${ICON("minus", "sm")} 0${points ? " pts" : "%"}<span class="note">${esc(note)}</span></span>`;
  const up = v > 0;
  const cls = higherIsBetter == null ? "flat" : (up === higherIsBetter ? "good" : "bad");
  return `<span class="delta ${cls}">${ICON(up ? "arrow-up-right" : "arrow-down-right", "sm")}${up ? "+" : "−"}${Math.abs(v)}${points ? " pts" : "%"}<span class="note">${esc(note)}</span></span>`;
}

function kpi(icon, value, label, deltaHtml = "") {
  return `<div class="kpi"><div class="top-row">${ICON(icon, "sm")}<span>${esc(label)}</span></div><div class="v">${value}</div>${deltaHtml}</div>`;
}

function periodKpis(d) {
  const per = d.trends.periods;
  if (!per || !per.current) return "";
  const c = per.current, p = per.previous, note = "";
  const pts = (a, b, hib) => (a == null || b == null ? delta(null) : delta(a - b, hib, { points: true, note }));
  return `<div class="kpis">
    ${kpi("users", num(c.visitors), `Visitors, last ${per.days} days`, delta(per.change.visitors, true, { note }))}
    ${kpi("target", pct(c.conversion_rate, 1), "Key conversion rate", pts(c.conversion_rate, p.conversion_rate, true))}
    ${kpi("circle-check", pct(c.task_success_rate), "Task success rate", pts(c.task_success_rate, p.task_success_rate, true))}
    ${kpi("triangle-alert", (c.friction_per_session ?? 0).toFixed(2), "Friction signals per visit", delta(per.change.friction_per_session, false, { note }))}
    ${kpi("layers", (c.pages_per_session ?? 0).toFixed(1), "Pages per visit", delta(per.change.pages_per_session, null, { note }))}
  </div>`;
}

function cardHead(icon, title, hint = "", extra = "") {
  return `<div class="card-head"><span class="chip-ico">${ICON(icon)}</span><h3>${esc(title)}</h3>${extra}${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>`;
}

function pageHead(icon, title, right = "") {
  const p = S()._persona;
  return `<div class="page-head"><div><h2>${esc(title)}</h2>
    ${!scoped() ? "" : `<p class="context">${p ? `Showing ${esc(p.alias)}, ${esc(p.title)} ${ev(p.claims.identity)}` : "Showing all visitors"}</p>`}</div>
    ${right ? `<span class="small muted">${right}</span>` : ""}</div>`;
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
  const extra = ["",
    `<path d="M21 22 C21 12 43 12 43 22 C40 17 24 17 21 22 Z" fill="var(--ink)" opacity=".55"/>`,
    `<circle cx="27.5" cy="25" r="3.6" fill="none" stroke="var(--surface)" stroke-width="1.6"/><circle cx="36.5" cy="25" r="3.6" fill="none" stroke="var(--surface)" stroke-width="1.6"/><path d="M31.1 25h1.8" stroke="var(--surface)" stroke-width="1.6"/>`,
    `<circle cx="32" cy="11" r="5" fill="var(--ink)" opacity=".55"/>`][v];
  const unexplained = p.identity_source === "unexplained";
  const id = `av-${p.id}-${size}`;
  return `<span class="avatar-wrap" style="--gc:${col}">
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Illustration of ${esc(p.alias)}">
      <defs><clipPath id="${id}"><path d="${M3_SHAPES[unexplained ? "circle" : gshape(p.group)]}"/></clipPath></defs>
      <g clip-path="url(#${id})">
        <rect width="64" height="64" fill="color-mix(in srgb, ${col} 16%, var(--surface))"/>
        <path d="M8 66 C8 47 19 40 32 40 C45 40 56 47 56 66 Z" fill="${unexplained ? "none" : col}" ${unexplained ? `stroke="${col}" stroke-width="3" stroke-dasharray="4 3"` : ""}/>
        <circle cx="32" cy="25" r="11" fill="${unexplained ? "none" : `color-mix(in srgb, ${col} 70%, var(--ink))`}" ${unexplained ? `stroke="${col}" stroke-width="3" stroke-dasharray="4 3"` : ""}/>
        ${unexplained ? "" : extra}
      </g></svg>
    <span class="badge">${ICON(p.icon || "user")}</span></span>`;
}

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

function topOf(d) { const v = d && d.values.find((x) => x.label !== "Other / suppressed"); return v ? v.label : null; }

function sedcard(p, pressed = false) {
  const job = p.goals[0], pain = p.pains[0];
  const ch = topOf(p.who.channel), dev = topOf(p.who.device);
  const chg = p.trend && p.trend.change;
  const where = pain ? (pain.where.startsWith("search:") ? pain.where.replace("search: ", "") : (pain.where.split(" (")[1] || pain.where).replace(")", "")) : "";
  return `<button class="sed" data-scope="${p.id}" aria-pressed="${pressed}" style="--gc:${gc(p.group)}">
    <div class="sed-top">${avatar(p)}<div><h3>${esc(p.alias)}</h3><div class="title">${esc(cap(p.title))}</div></div>
      <span class="share" data-tip="${esc(`${num(p.visitors)} visitors`)}">${pct(p.share)}</span></div>
    <div class="actions">${ev(p.claims.identity)}${p.continuity && p.continuity.emerging ? `<span class="tag-new" data-tip="${esc(`First seen ${fmtDate(p.continuity.first_seen)}. A group of this kind did not exist in earlier snapshots.`)}">${ICON("sparkles", "sm")} Emerging since ${fmtDate(p.continuity.first_seen)}</span>` : ""}</div>
    <div class="sed-stats">
      <div>Converts<b>${pct(p.metrics.conversion_rate)}</b></div>
      <div>Task success<b>${pct(p.metrics.task_success_rate)}</b></div>
      <div>30-day trend<b>${chg == null ? "–" : `${chg > 0 ? "+" : chg < 0 ? "−" : ""}${Math.abs(Math.round(chg * 100))}%`}</b></div>
    </div>
    <dl class="facts">
      ${job ? `<div><dt>${ICON("target", "sm")}</dt><dd><b>Wants to</b> ${esc(job.task.charAt(0).toLowerCase() + job.task.slice(1))}</dd></div>` : ""}
      ${pain ? `<div><dt>${ICON(SIGNAL_ICON[pain.signal] || "triangle-alert", "sm")}</dt><dd><b>Struggles with</b> ${esc(short(pain.signal_label).toLowerCase())}${where ? ` on ${esc(where)}` : ""}</dd></div>` : ""}
      ${ch ? `<div><dt>${ICON(CHANNEL_ICON[ch] || "link", "sm")}</dt><dd><b>Comes via</b> ${esc(cap(ch).toLowerCase())}${dev ? `, mostly on ${esc(dev)}` : ""}</dd></div>` : ""}
    </dl>
    ${p.trend ? sparkline(p.trend.weekly, gc(p.group), 240, 28) : ""}
  </button>`;
}

// ---------------------------------------------------------------- line chart
function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw || 1))); const f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }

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
      <g transform="translate(${xs - 8},${T - 18})" data-tip="${esc(`${a.label}\n${fmtDate(a.start)}${a.end ? ` to ${fmtDate(a.end)}` : " onward"}`)}">
        <circle class="ann-dot" cx="8" cy="8" r="9"/><g transform="translate(2,2) scale(.5)" style="color:var(--ink-2)">${ICON(KIND_ICON[a.kind] || "flag").replace("<svg", '<svg width="24" height="24"')}</g></g>`;
  }).join("");
  const lines = series.map((s) => {
    const pts = s.values.map((v, i) => [i, v]).filter(([, v]) => v != null);
    const full = pts.filter(([i]) => !weeks[i].partial), part = pts.filter(([i]) => i >= n - 2);
    const path = (arr) => arr.map(([i, v], k) => `${k ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const last = full[full.length - 1];
    const lastPart = weeks[n - 1].partial && pts.length && pts[pts.length - 1][0] === n - 1;
    return `<path class="line" d="${path(full)}" style="stroke:${s.color}"/>
      ${lastPart && part.length === 2 ? `<path class="line" d="${path(part)}" style="stroke:${s.color}" stroke-dasharray="4 4"/>` : ""}
      ${last ? `<text class="dlabel" x="${x(last[0]) + 8}" y="${y(last[1]) + 4}">${esc(series.length > 1 ? s.name : fmt(last[1]))}</text>` : ""}`;
  }).join("");
  const hits = weeks.map((w, i) => {
    const tip = `Week of ${fmtDate(w.week)}${w.partial ? " (in progress)" : ""}\n` + series.map((s) => `${s.name}: ${s.values[i] == null ? "hidden (fewer than k visitors)" : fmt(s.values[i])}`).join("\n");
    const cw = (W - L - R) / (n - 1);
    return `<g class="hit-g" data-tip="${esc(tip)}"><rect class="hit" x="${x(i) - cw / 2}" y="${T}" width="${cw}" height="${H - T - B}"/>
      <line class="guide" x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H - B}"/></g>`;
  }).join("");
  const legend = series.length > 1 ? `<div class="legend">${series.map((s) => `<span><i style="--c:${s.color}"></i>${esc(s.name)}</span>`).join("")}</div>` : "";
  return `${legend}<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(title)}">
    ${grid}<line class="axis" x1="${L}" x2="${W - R}" y1="${y(min)}" y2="${y(min)}"/>${xl}${anns}${lines}${hits}</svg>`;
}

// ---------------------------------------------------------------- views
function insightCards(ins) {
  return `<div class="insight-groups">${ins.groups.map((g) => {
    const items = ins.items.filter((i) => i.group === g.id);
    if (!items.length) return "";
    return `<section class="card">${cardHead(g.icon, g.label)}
      <ul class="ins-list">${items.map((i) => `<li><span class="tone-${i.tone}">${ICON(TONE_ICON[i.tone])}</span>
        <div><div class="t">${esc(i.title)}</div>
        <div class="x">${esc(i.text)} ${i.basis !== "measured" ? ev({ basis: i.basis, confidence: i.confidence, why: "" }, { compact: true }) : ""}</div></div></li>`).join("")}</ul></section>`;
  }).join("")}</div>`;
}

function whoCards(d, p) {
  const col = p ? gc(p.group) : null;
  const roleNote = "Inferred from which pages people read and where they come from.";
  const demo = p ? p.demographics_estimate : null;
  return `<div class="grid g3">
    <section class="card">${cardHead("id-card", "Job role", "", ev(p ? p.claims.identity : { basis: "assumption", confidence: "medium", why: roleNote, validate: "Ask in an optional survey or compare with CRM job titles.", improve_with: ["survey", "crm"] }))}
      ${dist(d.who.role, "Share of visitors", { icon: (r) => roleIcon(r.label), color: col })}</section>
    <section class="card">${cardHead("users", "Role in the purchase", "", ev(p ? p.claims.buying_role : { basis: "assumption", confidence: "low", why: "Deciding, gatekeeping or using is inferred from the content mix.", improve_with: ["crm"] }))}
      ${dist(d.who.buying_role, "Share of visitors", { color: col, icon: (r) => ({ "decision maker": "award", gatekeeper: "shield-check", "end user": "user", influencer: "message-circle-question" }[r.label] || "user") })}</section>
    <section class="card">${cardHead("share-2", "How they arrive")}${dist(d.who.channel, "First-touch channel", { icon: (r) => CHANNEL_ICON[r.label] || "link", color: col })}</section>
    <section class="card">${cardHead("monitor", "Device and timing")}${dist(d.who.device, "Primary device", { icon: (r) => DEVICE_ICON[r.label] || "monitor", color: col })}
      <div style="margin-top:14px">${dist(d.who.work_context, "When they visit", { icon: () => "calendar", color: col })}</div></section>
    ${p && demo ? `<section class="card">${cardHead("users", "Age and gender", "", ev(demo.claim))}
        ${demo.age ? `<div><h4>Age</h4>${bars(demo.age, { value: "share", fmt: (v) => pct(v), max: 1, color: col })}</div>` : ""}
        ${demo.gender ? `<div style="margin-top:14px"><h4>Gender</h4>${bars(demo.gender, { value: "share", fmt: (v) => pct(v), max: 1, color: col })}</div>` : ""}</section>`
      : !p && d.who.gender && d.who.gender.basis === "google" ? `<section class="card">${cardHead("users", "Age and gender", "", ev({ basis: "google", confidence: "medium", why: "From Google Signals: only users signed in to Google with personalised ads enabled, modelled and thresholded by Google." }))}
        ${dist(d.who.age_band, "Age")}<div style="margin-top:14px">${dist(d.who.gender, "Gender")}</div></section>` : ""}
    ${d.available.organizations && d.who.industry && d.who.industry.values.length ? `<section class="card">${cardHead("building-2", "Organisations")}${dist(d.who.industry, "Industry", { icon: () => "building-2", color: col })}</section>` : ""}
    <section class="card">${cardHead("globe", "Where they are")}${dist(d.who.country, "Country", { icon: () => "globe", color: col })}</section>
  </div>`;
}

const views = {
  overview(d) {
    const p = d._persona;
    return `
    ${pageHead("gauge", "Overview", `Last ${d.trends.periods.days || 30} days compared with the ${d.trends.periods.days || 30} days before`)}
    ${p ? personaBanner(p) : ""}
    ${periodKpis(d)}
    ${insightCards(d.insights)}
    ${!p ? `<section class="card">${cardHead("users", "Persona groups", "choose a persona to focus every tab on it")}
      <div class="grid">${d.groups.map((g) => `
        <div class="group-block" style="--gc:${gc(g)};--gshape:var(--md-shape-${gshape(g)})">
          <div class="group-head"><span class="swatch">${ICON(g.icon)}</span><div><strong>${esc(g.label)}</strong>
            <div class="meta">${pct(g.share)} of engaged visitors, ${g.personas.length} persona${g.personas.length > 1 ? "s" : ""}</div></div>
            <span class="group-share"><span style="width:${100 * g.share}%"></span></span></div>
          <div class="mini-avatars">${g.personas.map((id) => { const x = persona(id); return `<button class="mini" data-scope="${x.id}" style="--gc:${gc(x.group)}">${avatar(x, 28)}<span><strong>${esc(x.alias)}</strong> <span class="muted">${esc(x.title)}</span></span></button>`; }).join("")}</div>
        </div>`).join("")}</div></section>` : ""}
    ${whoCards(d, p)}`;
  },

  personas(d) {
    if (!d.personas.length) return `<h2>Personas</h2><p class="muted">Not enough data to form personas yet.</p>`;
    const p = d._persona;
    return `
    ${pageHead("users", "Personas")}
    <p class="explain">${ICON("info")}<span>Personas start as written hypotheses about who uses the site. Visitors are grouped by behaviour, and each group is matched to the hypothesis it fits best.
      The marker next to each name shows how sure that match is. Groups no hypothesis explains are shown as unexplained groups with a dashed outline.</span></p>
    ${p ? personaDetail(p) : ""}
    ${d.groups.map((g) => `<section class="group-block" style="--gc:${gc(g)};--gshape:var(--md-shape-${gshape(g)})">
      <div class="group-head"><span class="swatch">${ICON(g.icon)}</span><div><h3>${esc(g.label)}</h3>
        <div class="meta">${pct(g.share)} of engaged visitors, ${num(g.visitors)} visitors</div></div><span class="group-share"><span style="width:${100 * g.share}%"></span></span></div>
      <div class="sed-grid">${g.personas.map((id) => sedcard(persona(id), id === scope)).join("")}</div></section>`).join("")}
    ${d.unsupported_hypotheses.length ? `<section class="card flat">${cardHead("circle-x", "Hypotheses the data does not support")}
      <ul class="ins-list">${d.unsupported_hypotheses.map((h) => `<li><span class="tone-neutral">${ICON("user")}</span><div>
        <div class="t">${esc(h.alias)}, ${esc(h.title)} ${ev({ basis: "assumption", confidence: "low", why: h.rationale, validate: h.validate })}</div>
        <div class="x">${esc(h.summary || "")} ${h.overlaps_with ? `Its expected behaviour overlaps with ${esc(h.overlaps_with)}, who explains that group better.` : "No behaviour group fits it."}</div></div></li>`).join("")}</ul></section>` : ""}
    ${continuityCard(d)}
    <p class="note">${ICON("id-card", "sm")} Upload your team's own persona sedcards in <a href="#sedcards" data-tab-link="connectors" data-anchor="sedcards">Connectors</a>.</p>`;
  },

  journeys(d) {
    const jm = d.journey_map, jr = d.journeys;
    return `
    ${pageHead("route", "Journeys")}
    <p class="explain">${ICON("info")}<span>Each column is a stage, from first contact to using the product and getting support. Read a column top to bottom:
      how many people get there, what they do, how it feels, the main problem, and where they go next. People move back and forth, so “next” can point to an earlier stage.</span></p>
    <div class="kpis">
      ${kpi("target", pct(jr.conversion_rate, 1), "Visitors converting")}
      ${kpi("repeat", jr.median_sessions_to_convert || "–", "Median visits to convert")}
      ${kpi("clock", jr.median_days_to_convert || "–", "Median days to convert")}
    </div>
    ${journeyMap(jm)}
    <section class="card">${cardHead("workflow", "Most common stage sequences")}
      ${(jr.top_paths || []).map((r) => `<div class="path-row"><div class="chain">${r.path.replace(" ↺", "").split(" → ").map((st) => `<span class="pill">${ICON(STAGE_ICON[st] || "circle", "sm")}${esc(st)}</span>`).join(ICON("arrow-right", "sm"))}
        ${r.path.endsWith("↺") ? `<span class="pill plain" data-tip="These visitors went back and forth between the stages">${ICON("repeat", "sm")} back and forth</span>` : ""}</div>
        <span class="trk-cell"><span class="bar"><span class="trk" style="grid-column:1/-1"><span class="fill" style="width:${Math.min(100, 100 * r.share / (jr.top_paths[0].share || 1))}%"></span></span></span></span>
        <span class="small" style="text-align:right">${pct(r.share)}</span></div>`).join("") || `<p class="muted small">No sequence is shared by enough visitors.</p>`}
      <p class="note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${d.k_anonymity} visitors are shown.</p>
    </section>`;
  },

  jobs(d) {
    const tch = Object.fromEntries(d.trends.tasks.map((t) => [t.id, t]));
    const c0 = d.tasks[0] && d.tasks[0].claims;
    return `
    ${pageHead("target", "Jobs to be done", "Opportunity = importance + max(importance − satisfaction, 0)")}
    <section class="card">${cardHead("chart-line", "Opportunity landscape", "top left = underserved", c0 ? ev(c0.success) : "")}${scatter(d.tasks)}
      <p class="note">Importance: share of visitors attempting the job, scaled 0 to 10. Satisfaction: observed task success, 0 to 10.</p></section>
    <section class="card table-wrap"><table>
      <thead><tr><th>Job</th><th>Type</th><th class="num">Visitors</th><th class="num">Success ${c0 ? ev(c0.success, { compact: true }) : ""}</th><th class="num">30-day change</th><th class="num">Opportunity</th></tr></thead>
      <tbody>${d.tasks.map((t) => `<tr>
        <td><strong>${esc(t.label)}</strong><br><span class="muted">${esc(t.job.text)}</span> ${ev(t.claims.job, { compact: true })}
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
    ${pageHead("triangle-alert", "Pains and needs", "Severity = share of visitors affected × signal weight")}
    ${!d.available.click_signals ? `<p class="explain">${ICON("info")}<span>Only Google Analytics is connected, so frustration is read from behaviour: going straight back, forms started but not sent or started twice, reworded searches, 404 pages and very short visits.
      Rage clicks, dead clicks and errors need a session analytics tool. <a href="#" data-tab-link="connectors">See connectors</a>.</span></p>` : ""}
    <div class="grid g2">${Object.entries(bySignal).map(([sig, rows]) => `<section class="card">${cardHead(SIGNAL_ICON[sig] || "triangle-alert", short(rows[0].signal_label), "", ev(rows[0].claims.signal))}
      <ul class="ins-list">${rows.map((p) => { const tr = trend[p.signal + p.where]; return `<li><span class="tone-negative">${ICON("triangle-alert", "sm")}</span><div>
        <div class="x" style="color:var(--ink)">${esc(p.statement)} ${ev(p.claims.cause, { compact: true })}</div>
        <div class="small muted">${num(p.visitors)} visitors (${pct(p.share, 1)}), severity <strong>${p.severity}</strong> ${tr ? delta(tr.change, false, { note: "vs previous 30 days" }) : ""}</div></div></li>`; }).join("")}</ul></section>`).join("")}</div>
    <div class="grid g2">
      <section class="card">${cardHead("book-open", "What people read up on", "", ev({ basis: "assumption", confidence: "medium", why: "Needs are attached to pages in taxonomy.yaml; reading a page suggests the need." }))}${bars(n.content_needs, { icon: () => "book-open" })}</section>
      <section class="card">${cardHead("search-x", "Searches that don't find anything", "", ev(n.claim))}${bars(n.content_gaps, { label: "query", icon: () => "search-x", color: "var(--bad)",
        tip: (r) => `${r.query}: ${num(r.visitors)} visitors${r.struggle_rate ? `, ${pct(r.struggle_rate)} of those who searched it reworded or left` : ""}` })}</section>
      <section class="card">${cardHead("search", "Top search terms")}${bars(n.search_terms, { label: "term", icon: () => "search" })}</section>
    </div>`;
  },

  trends(d) {
    const t = d.trends, w = t.weeks;
    const s = (key) => w.map((x) => x[key]);
    return `
    ${pageHead("trending-up", "Trends", `Weekly, last ${w.length} weeks. Dashed line = week in progress.`)}
    ${periodKpis(d)}
    ${t.annotations.length ? `<section class="card">${cardHead("flag", "Logged events", "marked on every chart")}
      <ul class="ann-list">${t.annotations.map((a) => `<li>${ICON(KIND_ICON[a.kind] || "flag", "sm")}<b>${esc(a.label)}</b> ${fmtDate(a.start)}${a.end ? ` to ${fmtDate(a.end)}` : " onward"}</li>`).join("")}</ul></section>` : ""}
    <div class="grid charts">
      <section class="card">${cardHead("users", "Visitors per week")}${lineChart({ weeks: w, annotations: t.annotations, title: "Visitors per week",
        series: [{ name: "Active visitors", values: s("visitors"), color: "var(--series-1)" }, { name: "New visitors", values: s("new_visitors"), color: "var(--series-2)" }] })}</section>
      <section class="card">${cardHead("target", "Key conversion rate")}${lineChart({ weeks: w, annotations: t.annotations, fmt: (v) => pct(v), title: "Conversion rate per week",
        series: [{ name: "Conversion rate", values: s("conversion_rate"), color: "var(--series-1)" }] })}</section>
      <section class="card">${cardHead("circle-check", "Task success rate", "", d.tasks[0] ? ev(d.tasks[0].claims.success) : "")}${lineChart({ weeks: w, annotations: t.annotations, fmt: (v) => pct(v), title: "Task success per week",
        series: [{ name: "Task success", values: s("task_success_rate"), color: "var(--series-1)" }] })}</section>
      <section class="card">${cardHead("triangle-alert", "Friction signals per visit", "", ev({ basis: d.available.click_signals ? "measured" : "derived", confidence: "medium", why: d.available.click_signals ? "Click-level friction from session analytics plus GA4 behaviour." : "Derived from GA4 behaviour only." }))}${lineChart({ weeks: w, annotations: t.annotations, fmt: (v) => v.toFixed(2), title: "Friction per visit per week",
        series: [{ name: "Friction per visit", values: s("friction_per_session"), color: "var(--series-1)" }] })}</section>
    </div>
    ${!d._persona ? `<section class="card">${cardHead("users", "How each persona develops", `active visitors, last ${t.periods.days} days compared with before`)}
      ${d.personas.map((p) => { const r = t.personas.find((x) => x.id === p.id) || {}; return `<div class="move-row" style="--gc:${gc(p.group)}">
        <span></span><div class="who-cell">${avatar(p, 34)}<div><strong>${esc(p.alias)}</strong><div class="muted small">${esc(p.title)}</div></div></div>
        <div class="spark-cell">${sparkline(r.weekly || [], gc(p.group))}</div><div style="text-align:right">${num(r.current)}<br>${delta(r.change, null)}</div></div>`; }).join("")}
    </section>` : ""}
    <section class="card">${cardHead("activity", "Pains on the move", "share of visitors on that page who hit it")}
      ${t.pains.filter((p) => Math.min(p.exposed_visitors.current, p.exposed_visitors.previous) >= 20).slice(0, 8).map((p) => { const up = ["rising", "new"].includes(p.direction), down = ["falling", "resolved"].includes(p.direction);
        return `<div class="move-row"><span class="${up ? "tone-negative" : down ? "tone-positive" : "tone-neutral"}">${ICON(up ? "trending-up" : down ? "trending-down" : "minus")}</span>
        <div><div>${ICON(SIGNAL_ICON[p.signal] || "triangle-alert", "sm")} ${esc(p.statement)}</div>
          ${p.linked_event && Math.min(p.exposed_visitors.current, p.exposed_visitors.previous) >= 40 ? `<span class="event-chip">${ICON(KIND_ICON[p.linked_event.kind] || "flag", "sm")} Changes around “${esc(p.linked_event.label)}”, ${fmtDate(p.linked_event.start)} ${ev(p.linked_event.claim, { compact: true })}</span>` : ""}</div>
        <div class="spark-cell">${sparkline(p.weekly, up ? "var(--bad)" : down ? "var(--good)" : "var(--ink-3)")}</div>
        <div style="text-align:right" class="small">${pct(p.previous_share)} to <strong>${pct(p.current_share)}</strong></div></div>`; }).join("") || `<p class="muted small">No significant changes.</p>`}
    </section>
    <div class="grid g3">
      <section class="card">${cardHead("search", "Searches gaining ground")}${bars(dedupeTerms(t.searches).slice(0, 8).map((x) => ({ ...x, label: x.term })), { value: "current", icon: () => "search",
        tip: (r) => `${r.term}: ${r.current} visitors in the last 30 days (was ${r.previous})` })}
        <p class="note">Visitors who searched for it in the last 30 days, sorted by growth.</p></section>
      <section class="card">${cardHead("share-2", "Channel mix")}<table><thead><tr><th>Channel</th><th class="num">Now</th><th class="num">Change</th></tr></thead><tbody>
        ${t.channels.map((c) => `<tr><td>${ICON(CHANNEL_ICON[c.channel] || "link", "sm")} ${esc(cap(c.channel))}</td><td class="num">${pct(c.current_share)}</td><td class="num">${delta(c.change, null)}</td></tr>`).join("")}</tbody></table>
        <p class="note">Share of visitors arriving through each channel at least once.</p></section>
      <section class="card">${cardHead("list-checks", "Task success change")}<table><thead><tr><th>Task</th><th class="num">Now</th><th class="num">Change</th></tr></thead><tbody>
        ${t.tasks.map((x) => `<tr><td>${esc(x.label)}</td><td class="num">${pct(x.current)}</td><td class="num">${delta(x.change_points, true, { points: true })}</td></tr>`).join("")}</tbody></table></section>
    </div>`;
  },

  assumptions(d) {
    let rows = d.assumptions;
    if (d._persona) rows = rows.filter((a) => a.persona === d._persona.id);
    const counts = { low: 0, medium: 0, high: 0 };
    rows.forEach((a) => { if (counts[a.confidence] != null) counts[a.confidence] += 1; });
    const total = rows.length || 1;
    const areas = [...new Set(d.assumptions.map((a) => a.area))];
    const shown = rows.filter((a) => (assumptionFilter.area === "all" || a.area === assumptionFilter.area)
      && (assumptionFilter.confidence === "all" || a.confidence === assumptionFilter.confidence));
    return `
    ${pageHead("lightbulb", "Assumptions")}
    <p class="explain">${ICON("info")}<span>Everything the dashboard interprets rather than counts, from least to most certain. Each row says why we believe it, how to check it with real people, and which connector would make it more certain.</span></p>
    <section class="card">
      <div class="card-head"><h3>${rows.length} assumptions</h3><span class="hint">${counts.low} low, ${counts.medium} medium, ${counts.high} high confidence</span></div>
      <div class="conf-bar" role="img" aria-label="${counts.low} low, ${counts.medium} medium, ${counts.high} high confidence">
        <span class="c-low" style="width:${100 * counts.low / total}%"></span><span class="c-medium" style="width:${100 * counts.medium / total}%"></span><span class="c-high" style="width:${100 * counts.high / total}%"></span></div>
    </section>
    <div class="filters"><span class="lbl">Topic</span>
      ${["all", ...areas].map((a) => `<button class="chip text" data-afilter="area:${a}" aria-pressed="${assumptionFilter.area === a}">${esc(a === "all" ? "All" : AREA_LABEL[a] || cap(a))}</button>`).join("")}
      <span class="lbl" style="margin-left:12px">Confidence</span>
      ${["all", "low", "medium", "high"].map((c) => `<button class="chip text" data-afilter="confidence:${c}" aria-pressed="${assumptionFilter.confidence === c}">${esc(cap(c))}</button>`).join("")}
    </div>
    ${Object.entries(shown.reduce((acc, a) => { (acc[a.area] = acc[a.area] || []).push(a); return acc; }, {})).map(([area, list], gi) => `
    <details class="card" ${gi < 2 || assumptionFilter.area !== "all" ? "open" : ""}><summary class="card-head" style="cursor:pointer;margin:0">
      <h3>${esc(AREA_LABEL[area] || cap(area))}</h3><span class="hint">${list.length} assumption${list.length > 1 ? "s" : ""}, ${list.filter((a) => a.confidence === "low").length} low confidence</span></summary>
      <div class="table-wrap" style="margin-top:12px"><table class="stack">
      <thead><tr><th>Assumption</th><th>About</th><th>Evidence</th><th>How to check</th><th>More certain with</th></tr></thead>
      <tbody>${list.map((a) => `<tr>
        <td style="min-width:260px"><strong>${esc(a.claim)}</strong><div class="small muted" style="margin-top:4px">${esc(a.why || "")}</div></td>
        <td>${a.persona && persona(a.persona) ? `<button class="mini" data-scope="${a.persona}" style="--gc:${gc(persona(a.persona).group)}">${avatar(persona(a.persona), 24)}${esc(persona(a.persona).alias)}</button>` : esc(a.subject)}
          <div class="small muted">${esc(AREA_LABEL[a.area] || a.area)}</div></td>
        <td data-label="Evidence">${ev(a)}</td>
        <td class="small" style="min-width:180px" data-label="How to check">${esc(a.validate || "–")}</td>
        <td>${(a.improve_with || []).map((id) => `<button class="link-chip" data-tab-link="connectors">${ICON("link", "sm")}${esc(connectorName(id))}</button>`).join("") || "–"}</td></tr>`).join("")}
      </tbody></table></div></details>`).join("") || `<p class="muted">No assumptions match these filters.</p>`}`;
  },

  orgs(d) {
    const o = d.organizations;
    return `
    ${pageHead("building-2", "Organisations", `${pct(o.coverage)} of visitors on identifiable corporate networks`)}
    <section class="card table-wrap"><table>
      <thead><tr><th>Organisation</th><th>Industry</th><th>Size</th><th class="num">Visitors</th><th class="num">Roles</th><th>Furthest stage</th><th class="num">Intent</th><th>Interested in</th></tr></thead>
      <tbody>${o.organizations.map((r) => `<tr><td>${ICON("building-2", "sm")} <strong>${esc(r.name)}</strong>${r.converted ? ` <span class="status good">${ICON("circle-check", "sm")} converted</span>` : ""}</td>
        <td>${esc(r.industry)}</td><td>${esc(r.size_band)}</td><td class="num">${num(r.visitors)}</td><td class="num">${r.committee_breadth}</td>
        <td>${ICON(STAGE_ICON[r.furthest_stage] || "flag", "sm")} ${esc(cap(r.furthest_stage))}</td><td class="num">${r.avg_intent}</td><td class="small muted">${r.top_topics.map(esc).join(", ")}</td></tr>`).join("")}
      </tbody></table>
      <p class="note">Only organisations with at least ${d.k_anonymity} visitors are listed. Home and mobile networks are never resolved, and per-role counts inside an organisation are never shown.</p></section>`;
  },

  connectors(d) {
    const cs = d.connectors;
    const section = (status, title, hint) => {
      const list = cs.filter((c) => c.status === status);
      if (!list.length) return "";
      return `<section class="group-block"><div class="group-head"><h3>${esc(title)}</h3><span class="meta">${esc(hint)}</span></div>
        <div class="conn-grid">${list.map(connectorCard).join("")}</div></section>`;
    };
    const connected = cs.filter((c) => c.status === "connected").length;
    return `
    ${pageHead("link", "Connectors", `${connected} of ${cs.length} connected`)}
    ${DATA.data_mode === "uploaded" ? `<div class="own-data">${ICON("database", "sm")}<div><strong>You're looking at your uploaded data.</strong>
      <span class="muted">The demo data is switched off. Upload more files below, or go back to the demo data (this removes everything you uploaded).</span></div>
      <button class="btn secondary" data-reset-demo>Back to demo data</button></div>`
    : `<p class="explain">${ICON("info")}<span>Google Analytics is the base. Each additional source adds data that makes specific assumptions more certain or unlocks new views.
      Implemented connectors can be tried with demo data first: the whole analysis is rebuilt as if the source were connected, so you can see what it would change.
      Connectors whose tool can export data also take an uploaded file. Your first file with visits replaces the demo data.</span></p>`}
    ${sedcardUpload(d)}
    ${section("connected", "Connected", "data from these sources is in the analysis")}
    ${section("available", "Available", "implemented; try them with demo data or set up credentials")}
    ${section("planned", "Planned", "described, not implemented yet")}`;
  },

  privacy(d) {
    const p = d.privacy, ing = p.ingest;
    return `
    ${pageHead("shield-check", "Privacy and compliance")}
    ${p.using_dev_secret ? `<div class="warnbox"><strong>Development secret in use.</strong> Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</div>` : ""}
    <div class="kpis">
      ${kpi("download", num(ing.received), "Visits received")}
      ${kpi("ban", num(ing.dropped_no_consent), "Dropped: no consent")}
      ${kpi("lock", num(ing.stored), "Stored, pseudonymised")}
      ${kpi("eye", num(p.cells_suppressed), "Breakdown cells hidden")}
    </div>
    <div class="grid g2">
      <section class="card">${cardHead("shield-check", "Safeguards active")}<ul class="ins-list">
        ${[["circle-check", "Consent gate: visits without analytics consent are discarded before storage."],
           ["lock", `Keyed pseudonyms (HMAC-SHA256), rotated ${p.pseudonym_rotation}.`],
           ["globe", "No IP addresses from Google Analytics. With company lookup, IPs are truncated and discarded after the lookup."],
           ["link", "URLs reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed."],
           ["users", `k-anonymity with k = ${p.k_anonymity} on every breakdown; no individual-level views.`],
           ["ban", "No inference of special-category data (Art. 9). Age and gender only as Google's aggregates or estimates from them."],
           ["type", "Fonts are served by this app, not loaded from Google."],
           ["calendar", `Retention: ${p.retention_days} days, enforced on every sync.`],
           ["file-text", "Data-subject export and erasure via /api/dsar/*; all actions audit-logged."]]
          .map(([i, t]) => `<li><span class="tone-positive">${ICON(i, "sm")}</span><div class="x" style="color:var(--ink)">${esc(t)}</div></li>`).join("")}</ul>
        <p class="note"><a href="/api/privacy/ropa" target="_blank" rel="noopener">Open the record of processing (JSON)</a></p></section>
      <section class="card">${cardHead("eye", "Hidden cells by dimension")}${bars(Object.entries(p.suppressed_by_dimension).map(([k, v]) => ({ label: k, visitors: v })).sort((a, b) => b.visitors - a.visitors).slice(0, 10))}
        <p class="note">Connected sources: ${p.sources.map((s) => esc(connectorName(s))).join(", ")}.</p></section>
    </div>`;
  },
};

const UPLOAD_REPLACES = new Set(["ga4", "file_import", "mouseflow"]);   // these bring visits of their own
function uploadSummary(id, s) {
  const n = (x) => num(x || 0);
  if (id === "ga4" || id === "file_import") return `${n(s.stored)} visits added${s.dropped_no_consent ? `, ${n(s.dropped_no_consent)} without analytics consent skipped` : ""}${s.dropped_retention ? `, ${n(s.dropped_retention)} older than the retention period skipped` : ""}`;
  if (id === "mouseflow") return `${n(s.recordings)} recordings: ${n(s.joined_to_ga4_visits)} joined to GA4 visits${s.own_visits ? `, ${n(s.own_visits)} added as separate visits` : ""}`;
  if (id === "survey") return `${n(s.matched)} answers joined to visits${s.unmatched ? `, ${n(s.unmatched)} without a matching visit` : ""}${s.without_client_id ? `, ${n(s.without_client_id)} without GA client id` : ""}${s.dropped_no_consent ? `, ${n(s.dropped_no_consent)} without research consent skipped` : ""}`;
  if (id === "ga4_demographics") return `${(s.dimensions || []).map(cap).join(" and ")} site-wide${s.pages ? `, ${n(s.pages)} pages` : ""}`;
  return "";
}
function uploadBox(c) {
  const last = (c.uploads || [])[0];
  return `${last ? `<div class="upload-log">${ICON("file-check", "sm")}<div><strong>${esc(last.file)}</strong> <span class="muted">${fmtDateTime(last.at)}</span>
      <div class="small">${esc(uploadSummary(c.id, last.summary))}</div>
      ${c.uploads.length > 1 ? `<div class="small muted">${c.uploads.length - 1} earlier upload${c.uploads.length > 2 ? "s" : ""}</div>` : ""}</div></div>` : ""}
    <details><summary>How to export</summary><ul style="margin-top:6px">${c.export.how.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p class="small muted" style="margin-top:6px">Files: ${esc(c.export.accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase())}. Everything goes through the same consent check and pseudonymisation as a live connection.</p></details>`;
}

function connectorCard(c) {
  const stateIcon = { connected: "circle-check", available: "circle", planned: "clock" }[c.status];
  let actions = "";
  const own = DATA.data_mode === "uploaded";
  const uploadBtn = c.export ? `<label class="btn${c.uploads && c.uploads.length ? " secondary" : ""}">${ICON("upload", "sm")} ${c.uploads && c.uploads.length ? "Upload another file" : "Upload export"}<input type="file" class="sr-only" data-upload-connector="${c.id}" accept="${esc(c.export.accept)}"></label>` : "";
  if (c.upload) actions = `<button class="btn" data-tab-link="connectors" data-anchor="sedcards">${ICON("id-card", "sm")} ${c.status === "connected" ? "Review sedcards" : "Upload sedcards"}</button>`;
  else if (c.demo_source && !c.required && !own && !(c.uploads && c.uploads.length)) actions = c.status === "connected"
    ? `<button class="btn secondary" data-demo="${c.demo_source}" data-enable="false">Disconnect demo data</button>`
    : `<button class="btn${c.export ? " secondary" : ""}" data-demo="${c.demo_source}" data-enable="true">${ICON("sparkles", "sm")} Try with demo data</button>`;
  actions = uploadBtn + actions;
  return `<article class="card conn" id="conn-${c.id}">
    <div class="top-row"><span class="chip-ico">${ICON(c.icon)}</span><div><h3>${esc(c.name)}</h3><div class="small muted">${esc(c.category)}</div></div>
      <span class="state ${c.status}">${ICON(stateIcon, "sm")} ${esc(cap(c.status))}${c.mode ? `, ${esc(c.mode)}` : ""}</span></div>
    <div class="lists"><div><h4>Adds</h4><ul>${c.provides.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div><h4>How it helps</h4><ul>${c.helps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
    <div><h4>Makes more certain</h4>${c.improves_labels.map((x) => `<span class="link-chip">${esc(x)}</span>`).join("")}</div>
    <details><summary>Setup and privacy</summary><ul style="margin-top:6px">${c.setup.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p style="margin-top:6px">${ICON("shield-check", "sm")} ${esc(c.privacy)}</p></details>
    ${c.export ? uploadBox(c) : ""}
    ${c.no_export ? `<p class="small muted">${ICON("ban", "sm")} ${esc(c.no_export)}</p>` : ""}
    ${c.sync ? syncBox(c.sync) : ""}
    ${actions ? `<div class="actions">${actions}</div>` : ""}
  </article>`;
}

function sedcardUpload(d) {
  const cr = d.cards;
  const unmatched = cr.unmatched || [];
  const suggested = (cr.suggested_new || []).map(persona).filter(Boolean);
  return `<section class="card" id="sedcards">${cardHead("id-card", "Check your own persona sedcards", cr.uploaded ? `${cr.uploaded} uploaded` : "")}
    <p class="explain" style="margin-bottom:12px"><span>Upload your team's persona cards as JSON or YAML. Each card is matched to a behaviour group, every field is checked against the data,
      and you get concrete suggestions. Matched personas then carry your names and titles across the app.</span></p>
    <div class="actions">
      <label class="btn">${ICON("download", "sm")} Upload sedcards<input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only"></label>
      <button class="btn secondary" data-download-template>Download the template</button>
      ${cr.uploaded ? `<button class="btn secondary" data-remove-cards>Remove uploaded cards</button>` : ""}
    </div>
    ${cr.uploaded ? `<div class="grid g2" style="margin-top:16px">
      <div><h4>Matched to the data</h4>${cr.matched.length ? `<ul class="ins-list">${cr.matched.map((m) => { const p = persona(m.persona); return p ? `<li><span class="tone-positive">${ICON("circle-check", "sm")}</span><div><button class="mini" data-scope="${p.id}" style="--gc:${gc(p.group)}">${avatar(p, 24)}${esc(p.alias)}</button> <span class="small muted">fit ${m.fit.toFixed(2)}</span></div></li>` : ""; }).join("")}</ul>` : `<p class="muted small">None.</p>`}</div>
      <div><h4>Not found in the data</h4>${unmatched.length ? `<ul class="ins-list">${unmatched.map((u) => `<li><span class="tone-negative">${ICON("circle-x", "sm")}</span><div class="x"><strong>${esc(u.name)}</strong>${u.title ? `, ${esc(u.title)}` : ""}: no behaviour group fits (best fit ${u.best_fit.toFixed(2)}). Check whether this persona uses the website at all.</div></li>`).join("")}</ul>` : `<p class="muted small">Every card matches a group.</p>`}</div>
      ${suggested.length ? `<div><h4>Groups your cards don't describe yet</h4><div class="mini-avatars">${suggested.map((p) => `<button class="mini" data-scope="${p.id}" style="--gc:${gc(p.group)}">${avatar(p, 24)}${esc(p.alias)} <span class="muted">${esc(p.title)}, ${pct(p.share)}</span></button>`).join("")}</div>
        <p class="note">Consider writing new sedcards for these groups.</p></div>` : ""}
    </div>` : ""}
  </section>`;
}

function personaBanner(p) {
  return `<section class="card pdetail" style="--gc:${gc(p.group)}"><div class="head">${avatar(p, 64)}<div style="flex:1;min-width:240px">
    <h2>${esc(p.alias)}, ${esc(p.title)} ${ev(p.claims.identity)}</h2>
    <p class="small muted">${ICON(p.group.icon, "sm")} ${esc(p.group.label)}, ${num(p.visitors)} visitors, ${pct(p.share)} of engaged visitors</p>
    <p style="margin-top:8px;max-width:80ch">${esc(p.summary)}</p></div></div></section>`;
}

function personaDetail(p) {
  const w = p.who, jm = p.journey_map.stages, col = gc(p.group);
  const tc = p.team_card;
  return `
  <article class="card pdetail" aria-label="Persona ${esc(p.alias)}" style="--gc:${col}">
    <div class="head">${avatar(p, 76)}<div style="flex:1;min-width:240px"><h2>${esc(p.alias)}, ${esc(p.title)} ${ev(p.claims.identity)}</h2>
      <p class="muted small">${ICON(p.group.icon, "sm")} ${esc(p.group.label)}, ${num(p.visitors)} visitors, ${pct(p.share)} of engaged visitors${p.identity_source === "team" ? ", named from your sedcard" : p.identity_source === "unexplained" ? ", not explained by any hypothesis" : ""}</p></div>
      <button class="btn secondary" data-scope="all">Show all visitors</button></div>
    <p style="max-width:80ch">${esc(p.summary)}</p>
    ${p.hypothesis ? `<div class="hypo"><strong>${ICON("lightbulb", "sm")} ${p.identity_source === "team"
      ? `Our original hypothesis for this group: ${esc(p.hypothesis.alias)}, ${esc(p.hypothesis.title)} (your sedcard's name is used instead)`
      : `Our hypothesis: ${esc(p.hypothesis.alias)}, ${esc(p.hypothesis.title)}`}</strong>
      <span>${esc(p.hypothesis.summary || "")}</span><span class="muted">Why we assumed it: ${esc(p.hypothesis.rationale || "")}</span>
      <span class="muted">How to check: ${esc(p.hypothesis.validate || "")}</span>
      <span class="muted">Fit with the data: ${p.hypothesis.fit.score.toFixed(2)} (content mix ${p.hypothesis.fit.topic.toFixed(2)}, role ${pct(p.hypothesis.fit.role)}, tasks ${p.hypothesis.fit.tasks.toFixed(2)})</span>
      <span class="muted">Origin: ${esc(p.hypothesis.origin || "")}</span>
      ${String(p.hypothesis.id).startsWith("draft_") ? `<div class="actions"><button class="btn secondary" data-remove-hyp="${esc(p.hypothesis.id)}">Remove this accepted draft</button></div>` : ""}</div>` : ""}
    ${p.draft ? draftPanel(p) : ""}
    ${historyPanel(p)}
    ${tc && tc.checks ? `<section><div class="section-title">${ICON("id-card", "sm")} Your sedcard compared with the data</div>
      <div class="table-wrap"><table><thead><tr><th>Field</th><th>Your card</th><th>What the data shows</th><th>Verdict</th><th>Evidence</th></tr></thead><tbody>
      ${tc.checks.map((c) => `<tr><td><strong>${esc(c.field)}</strong></td><td>${esc(c.card)}</td><td class="muted">${esc(c.data)}</td>
        <td><span class="verdict ${c.verdict.replace(" ", "-")}">${ICON({ confirmed: "circle-check", partly: "triangle-alert", contradicted: "circle-x" }[c.verdict] || "minus", "sm")} ${esc(cap(c.verdict))}</span></td><td>${ev(c, { compact: true })}</td></tr>`).join("")}</tbody></table></div>
      ${tc.suggestions.length ? `<h4 style="margin-top:12px">Suggested changes to the card</h4><ul class="jobs">${tc.suggestions.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}</section>` : ""}
    <div class="kpis">
      ${kpi("target", pct(p.metrics.conversion_rate), "Converts")}
      ${kpi("circle-check", pct(p.metrics.task_success_rate), "Task success")}
      ${kpi("triangle-alert", p.metrics.friction_per_session, "Friction per visit")}
      ${kpi("gauge", p.metrics.avg_intent, "Intent, 0 to 100")}
      ${kpi("trending-up", p.trend && p.trend.change != null ? `${p.trend.change > 0 ? "+" : ""}${Math.round(100 * p.trend.change)}%` : "–", "Change, last 30 days")}
    </div>
    <div class="grid g2">
      <section><div class="section-title">${ICON("target", "sm")} Jobs to be done ${ev(p.claims.jobs)}</div><ol class="jobs">${p.jobs.map((j) => `<li>${esc(j)}</li>`).join("")}</ol></section>
      <section><div class="section-title">${ICON("list-checks", "sm")} Tasks and how well they go ${p.tasks[0] ? ev(p.tasks[0].claims.success) : ""}</div>${bars(p.goals, { label: "task", value: "success_rate", fmt: (v) => pct(v), max: 1, color: col,
        tip: (r) => `${r.task}: ${pct(r.success_rate)} success across ${num(r.visitors)} visitors` })}<p class="note">Bar = task success rate.</p></section>
      <section><div class="section-title">${ICON("triangle-alert", "sm")} Pains</div>${p.pains.length ? `<ul class="ins-list">${p.pains.slice(0, 5).map((x) => `<li><span class="tone-negative">${ICON(SIGNAL_ICON[x.signal] || "triangle-alert", "sm")}</span><div class="x" style="color:var(--ink)">${esc(x.statement)} <span class="muted">(${pct(x.share)})</span> ${ev(x.claims.cause, { compact: true })}</div></li>`).join("")}</ul>` : `<p class="muted small">No pain clears the threshold.</p>`}</section>
      <section><div class="section-title">${ICON("book-open", "sm")} Needs ${ev(p.claims.needs)}</div>${bars(p.needs.content_needs.slice(0, 6), { value: "share", fmt: (v) => pct(v), max: 1, color: col })}
        ${p.needs.content_gaps.length ? `<p class="note">${ICON("search-x", "sm")} Searches that don't find anything: ${p.needs.content_gaps.slice(0, 4).map((g) => `“${esc(g.query)}”`).join(", ")}</p>` : ""}</section>
    </div>
    <section><div class="section-title">${ICON("route", "sm")} Journey at a glance</div>
      <div class="chain">${jm.map((s) => `<span class="pill" data-tip="${esc(`${pct(s.share)} reach this stage, feels ${s.feeling}`)}">${ICON(STAGE_ICON[s.stage] || "flag", "sm")}${esc(s.stage)} <span class="feel ${s.feeling}">${ICON(FEEL_ICON[s.feeling], "sm")}</span></span>`).join(ICON("arrow-right", "sm"))}</div>
      <p class="note"><a href="#" data-tab-link="journeys">Open ${esc(p.alias)}'s full journey map</a></p></section>
  </article>`;
}

function fmtDateTime(iso) {
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function syncBox(sy) {
  const last = sy.last;
  return `<div class="hypo"><strong>${ICON("repeat", "sm")} Daily sync ${sy.enabled ? `at ${esc(sy.schedule)}` : "is off"}</strong>
    <span class="muted">${last ? `Last run ${fmtDateTime(last.at)}: ${last.ok ? `${esc(last.mode)}, ${num(last.stored)} visits stored in ${last.seconds} s` : `failed (${esc(last.error)})`}` : "Not run yet."}</span>
    ${sy.enabled ? `<span class="muted">Next run ${fmtDateTime(sy.next)}.</span>` : `<span class="muted">Turn it on with UXA_DAILY_SYNC=1, or run <code>python -m uxa sync --source ga4</code> from cron.</span>`}
    <div class="actions"><button class="btn secondary" data-sync-now>${ICON("repeat", "sm")} Sync now</button></div></div>`;
}

function draftPanel(p) {
  const d = p.draft;
  return `<div class="hypo draft"><strong>${ICON("sparkles", "sm")} Drafted hypothesis: ${esc(d.alias)}, ${esc(d.title)}
      ${ev({ basis: "assumption", confidence: "low", why: `Drafted by ${d.drafted_by} from this group's aggregated behaviour. Not reviewed by a person.`, validate: d.validate })}</strong>
    <span>${esc(d.summary)}</span>
    ${d.jobs && d.jobs.length ? `<span class="muted">Jobs: ${d.jobs.map(esc).join("; ")}</span>` : ""}
    <span class="muted">Why: ${esc(d.rationale)}</span>
    ${d.uncertainties ? `<span class="muted">What could make this wrong: ${esc(d.uncertainties)}</span>` : ""}
    <span class="muted">How to check: ${esc(d.validate)}</span>
    ${d.note ? `<span class="muted">${esc(d.note)}</span>` : ""}
    <details><summary>What the drafter saw (aggregated, no individual visitors)</summary>
      <pre class="profile">${esc(JSON.stringify(d.profile, null, 2))}</pre></details>
    <div class="actions">
      <button class="btn" data-accept-draft="${p.id}">${ICON("circle-check", "sm")} Accept as hypothesis</button>
      <button class="btn secondary" data-redraft="${p.id}">Draft again</button>
      <button class="btn secondary" data-download-draft="${p.id}">Download as YAML</button>
    </div>
    <span class="note">Accepting adds it to the hypotheses the data is tested against. Because it was drafted from this group's own data, it stays low confidence until you check it with people.</span></div>`;
}

function historyPanel(p) {
  const c = p.continuity;
  if (!c) return "";
  const hist = c.history || [];
  return `<section><div class="section-title">${ICON("clock", "sm")} History</div>
    <p class="small muted">First seen ${fmtDate(c.first_seen)}${c.emerging ? ", emerging" : ""}. Share of engaged visitors at each snapshot:</p>
    <div class="chain" style="margin-top:6px">${hist.map((h) => `<span class="pill plain" data-tip="${esc(`${num(h.visitors)} visitors`)}">${fmtDate(h.date)}: ${pct(h.share, 1)}</span>`).join(ICON("arrow-right", "sm"))}</div></section>`;
}

function continuityCard(d) {
  const emerging = d.personas.filter((p) => p.continuity && p.continuity.emerging);
  return `<section class="card">${cardHead("clock", "Persona history", `${d.snapshots.length} snapshots since ${d.snapshots.length ? fmtDate(d.snapshots[0]) : "today"}`)}
    <p class="explain" style="margin-bottom:12px"><span>Each recalculation regroups visitors from scratch. Groups are matched to earlier snapshots by their content and role mix, so personas keep their names and history.
      New groups are flagged as emerging; groups that disappear are listed as faded.</span></p>
    <div class="grid g2">
      <div><h4>Emerging</h4>${emerging.length ? `<div class="mini-avatars">${emerging.map((p) => `<button class="mini" data-scope="${p.id}" style="--gc:${gc(p.group)}">${avatar(p, 24)}${esc(p.alias)} <span class="muted">since ${fmtDate(p.continuity.first_seen)}, ${pct(p.share)}</span></button>`).join("")}</div>` : `<p class="muted small">No new groups in the last three weeks.</p>`}</div>
      <div><h4>Faded</h4>${d.faded_personas.length ? `<ul class="ins-list">${d.faded_personas.map((f) => `<li><span class="tone-neutral">${ICON("trending-down", "sm")}</span><div class="x"><strong>${esc(f.alias)}</strong>, ${esc(f.title)}: last seen ${fmtDate(f.last_seen)}${f.last_share != null ? ` at ${pct(f.last_share, 1)}` : ""}</div></li>`).join("")}</ul>` : `<p class="muted small">No persona has disappeared.</p>`}</div>
    </div></section>`;
}

async function post(url, body, busyText) {
  busy(busyText);
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error((await r.json()).detail || r.status);
    await load();
    render();
  } catch (err) { alert(err.message); } finally { busy(null); }
}

function downloadDraft(key) {
  const p = persona(key);
  const d = p && p.draft;
  if (!d) return;
  const q = (v) => JSON.stringify(v ?? "");
  const yaml = [`  - id: ${d.alias.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, `    alias: ${d.alias}`, `    title: ${d.title}`,
    `    role: ${d.role || "research_scientist"}`, `    summary: ${q(d.summary)}`, `    tasks: []`,
    `    topics: {${Object.entries(d.topics || {}).map(([t, w]) => `${q(t)}: ${w}`).join(", ")}}`,
    `    rationale: ${q(d.rationale)}`, `    validate: ${q(d.validate)}`, ""].join("\n");
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([yaml], { type: "text/yaml" })), download: `persona-${d.alias.toLowerCase()}.yaml` });
  a.click();
  URL.revokeObjectURL(a.href);
}

function dedupeTerms(rows) {
  const phrases = rows.filter((r) => r.term.includes(" ")).map((r) => r.term);
  return rows.filter((r) => r.term.includes(" ") || !phrases.some((ph) => ph.split(" ").includes(r.term)));
}

function roleIcon(label) {
  const p = DATA.personas.find((x) => x.role === label);
  return p ? p.icon : "user";
}

// ---------------------------------------------------------------- emotion curve (journey map)
let emoMode = store.get("uxa-emo", "individual");   // "individual" (one line per persona) or "aggregated"
const EMO_COLORS = 10;
const signed = (v) => (Math.abs(v) < 0.05 ? "0.0" : v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1));
const moodWord = (v) => (v > 0.5 ? "positive" : v > -0.5 ? "neutral" : "frustrated");

// Smooth path through points (Catmull-Rom as cubic Béziers); null values break the line.
function smoothPath(pts) {
  const runs = [];
  let run = [];
  pts.forEach((p) => { if (p) run.push(p); else { if (run.length) runs.push(run); run = []; } });
  if (run.length) runs.push(run);
  return runs.map((r) => {
    if (r.length === 1) return "";
    let d = `M${r[0][0]},${r[0][1]}`;
    for (let i = 0; i < r.length - 1; i++) {
      const p0 = r[i - 1] || r[i], p1 = r[i], p2 = r[i + 1], p3 = r[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
    }
    return d;
  }).join(" ");
}

function emotionLines(jm) {
  const p = scope !== "all" && persona(scope);
  const line = (id, name, map, color, faded = false, av = null) => ({ id, name, color, faded, av,
    values: Object.fromEntries(((map && map.stages) || []).map((s) => [s.stage, s])) });
  if (p) return [line("all", "All visitors", DATA.journey_map, "var(--ink-3)", true), line(p.id, p.alias, jm, gc(p.group), false, p)];
  if (emoMode === "aggregated") return [line("all", "All visitors", jm, "var(--ink)")];
  return DATA.personas.map((x, i) => line(x.id, x.alias, x.journey_map, `var(--emo-${(i % EMO_COLORS) + 1})`, false, x));
}

function emotionCurve(jm) {
  const st = jm.stages, n = st.length;
  const lines = emotionLines(jm);
  const W = 100 * n, H = 100;
  const yOf = (v) => ((2 - Math.max(-2, Math.min(2, v))) / 4) * H;
  const grid = [2, 1, 0, -1, -2].map((v) => `<line class="${v === 0 ? "zero" : ""}" x1="0" x2="${W}" y1="${yOf(v)}" y2="${yOf(v)}"/>`).join("")
    + st.slice(1).map((_, i) => `<line class="col" x1="${100 * (i + 1)}" x2="${100 * (i + 1)}" y1="0" y2="${H}"/>`).join("");
  const paths = lines.map((l) => {
    const pts = st.map((s, i) => (l.values[s.stage] && l.values[s.stage].emotion != null ? [100 * i + 50, yOf(l.values[s.stage].emotion)] : null));
    return `<path d="${smoothPath(pts)}" stroke="${l.color}" data-line="${l.id}" class="${l.faded ? "faded" : ""}" vector-effect="non-scaling-stroke"/>`;
  }).join("");
  const dots = lines.flatMap((l) => st.map((s, i) => {
    const v = l.values[s.stage];
    if (!v || v.emotion == null) return "";
    const tip = `${l.name}, ${s.stage}: mood ${signed(v.emotion)} (${moodWord(v.emotion)}), ${v.friction_rate.toFixed(2)} friction signals per page, ${num(v.visitors)} visitors`;
    return `<span class="emo-dot${l.faded ? " faded" : ""}" data-line="${l.id}" tabindex="0" role="img" aria-label="${esc(tip)}" data-tip="${esc(tip)}"
      style="left:${(100 * (i + 0.5)) / n}%;top:${yOf(v.emotion)}%;--c:${l.color}"></span>`;
  })).join("");
  const ticks = [2, 1, 0, -1, -2].map((v) => `<span class="emo-tick" style="top:${yOf(v)}%">${v > 0 ? "+" : ""}${v}</span>`).join("");
  const legend = lines.map((l) =>
    l.av && l.id !== scope
      ? `<button class="emo-key" data-scope="${l.id}" data-line="${l.id}" style="--c:${l.color}" data-tip="Focus every tab on ${esc(l.name)}"><i></i>${esc(l.name)}</button>`
      : `<span class="emo-key${l.faded ? " faded" : ""}" style="--c:${l.color}"><i></i>${esc(l.name)}</span>`).join("");
  return `<div class="emo-cell"><div class="emo-legend">${legend}</div>
    <div class="emo-plot">${ticks}<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><g class="emo-grid">${grid}</g><g class="emo-lines">${paths}</g></svg>${dots}</div></div>`;
}

function journeyMap(jm) {
  const st = jm.stages;
  if (!st.length) return `<p class="muted">Not enough data for a journey map.</p>`;
  const c = st[0].claims;
  const rowh = (icon, t, badge = "") => `<div class="rowh"><span>${ICON(icon, "sm")}${t}</span>${badge}</div>`;
  const cells = [`<div class="corner"><span class="small muted">Stages ${ev(c.stage, { compact: true })}</span></div>`];
  st.forEach((s) => cells.push(`<div class="colh"><div class="name">${ICON(STAGE_ICON[s.stage] || "flag")}${esc(s.stage)}</div>
    <div class="bar" style="grid-template-columns:1fr 40px" data-tip="${esc(`${num(s.visitors)} visitors reach this stage`)}"><span class="trk"><span class="fill" style="width:${100 * s.share}%"></span></span><span class="val">${pct(s.share)}</span></div></div>`));
  const toggle = scope === "all" ? `<div class="seg" role="group" aria-label="Emotion curve">${[["aggregated", "All"], ["individual", "Per persona"]].map(([m, t]) =>
    `<button data-emo="${m}" aria-pressed="${emoMode === m}">${t}</button>`).join("")}</div>` : `<span class="small muted" style="font-weight:400">compared with all visitors</span>`;
  cells.push(`<div class="rowh emo-head"><span>${ICON("smile", "sm")}Emotion ${ev(c.feeling, { compact: true })}</span>
    <span class="small muted" style="font-weight:400">+2 smooth, −2 frustrating</span>${toggle}</div>`);
  cells.push(emotionCurve(jm));
  cells.push(rowh("activity", "What they do"));
  st.forEach((s) => cells.push(`<div><ul>${s.doing.map((x) => `<li>${esc(x.topic)} <span class="muted">${pct(x.share)}</span></li>`).join("") || "–"}</ul></div>`));
  cells.push(rowh("smile", "How it feels", ev(c.feeling)));
  st.forEach((s) => cells.push(`<div><span class="feel ${s.feeling}">${ICON(FEEL_ICON[s.feeling])}${esc(cap(s.feeling))}${s.emotion != null ? ` <span class="emo-score">${signed(s.emotion)}</span>` : ""}</span>
    <div class="muted small">${s.friction_rate.toFixed(2)} friction signals per page${s.median_seconds_per_page ? `, ${s.median_seconds_per_page} s per page` : ""}</div></div>`));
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
    <text x="${x(5)}" y="${H - 6}" text-anchor="middle">Satisfaction</text>
    <text x="12" y="${y(5)}" transform="rotate(-90 12 ${y(5)})" text-anchor="middle">Importance</text>
    <text x="${x(0.3)}" y="${y(9.4)}">Underserved</text>${dots}</svg>`;
}

// ---------------------------------------------------------------- shell: tabs, scope bar, legend
function tabs() {
  return [["overview", "gauge", "Overview"], ["personas", "users", "Personas"], ["journeys", "route", "Journeys"],
    ["jobs", "target", "Jobs to be done"], ["pains", "triangle-alert", "Pains and needs"], ["trends", "trending-up", "Trends"],
    ["assumptions", "lightbulb", "Assumptions"], ...(DATA && DATA.available.organizations ? [["orgs", "building-2", "Organisations"]] : []),
    ["connectors", "link", "Connectors"], ["privacy", "shield-check", "Privacy"]];
}

function renderShell() {
  const $tabs = document.querySelector(".tabs");
  $tabs.innerHTML = tabs().map(([id, ic, label]) =>
    `<button role="tab" data-tab="${id}" aria-selected="${id === currentTab}">${ICON(ic, "sm")}${esc(label)}</button>`).join("")
    + `<span class="tab-indicator" aria-hidden="true"></span>`;
  moveTabIndicator($tabs);
  document.getElementById("scope-chips").innerHTML = `<button class="chip text" data-scope="all" aria-pressed="${scope === "all"}">All visitors</button>`
    + DATA.personas.map((p) => `<button class="chip" data-scope="${p.id}" aria-pressed="${scope === p.id}" style="--gc:${gc(p.group)}">${avatar(p, 24)}${esc(p.alias)}</button>`).join("");
  document.getElementById("legend-ev").innerHTML = `<span class="lbl">Evidence:</span>` + ["measured", "derived", "assumption"].map((b) =>
    ev({ basis: b, why: b === "measured" ? "Numbers without a marker are measured." : "" })).join("");
  const p = scope !== "all" && persona(scope);
  const bar = document.querySelector(".scope");
  bar.hidden = !scoped();
  bar.classList.toggle("scoped", !!p);
  bar.style.setProperty("--gc", p ? gc(p.group) : "transparent");
  document.getElementById("scope-label").textContent = p ? "Focused on" : "Showing";
}

// The active-tab indicator starts where the previous tab was and slides to the new one on the spatial spring.
let tabIndicatorAt = null;
function moveTabIndicator($tabs) {
  const ind = $tabs.querySelector(".tab-indicator"), sel = $tabs.querySelector('[aria-selected="true"]');
  if (!ind || !sel) return;
  const inset = 12, to = { x: sel.offsetLeft + inset, w: sel.offsetWidth - 2 * inset };
  const from = tabIndicatorAt || to;
  ind.style.transition = "none";
  ind.style.transform = `translateX(${from.x}px)`; ind.style.width = `${from.w}px`;
  ind.getBoundingClientRect();   // commit the start position before transitioning
  ind.style.transition = "";
  ind.style.transform = `translateX(${to.x}px)`; ind.style.width = `${to.w}px`;
  tabIndicatorAt = to;
}
window.addEventListener("resize", () => { tabIndicatorAt = null; const t = document.querySelector(".tabs"); if (t && DATA) moveTabIndicator(t); });
// The top app bar takes the M3 "scrolled" surface once the page moves under it.
const $top = document.querySelector(".top");
const onScroll = () => $top.classList.toggle("scrolled", window.scrollY > 4);
window.addEventListener("scroll", onScroll, { passive: true });

function render(tab = currentTab) {
  if (!views[tab] || (tab === "orgs" && !DATA.available.organizations)) tab = "overview";
  currentTab = tab;
  renderShell();
  $app.innerHTML = views[tab](S());
  store.set("uxa-tab", tab);
  store.set("uxa-scope", scope);
}

function setScope(id) {
  scope = id;
  if (!scoped()) currentTab = "personas";   // e.g. a persona chip on Connectors opens that persona
  render();
  if (currentTab === "personas" && scope !== "all") document.querySelector(".pdetail")?.scrollIntoView({ block: "start" });
}

// ---------------------------------------------------------------- data loading & actions
function busy(text) {
  const b = document.getElementById("busy");
  if (text) { document.getElementById("busy-text").textContent = text; b.hidden = false; } else b.hidden = true;
}

async function load() {
  const r = await fetch("/api/analysis");
  if (!r.ok) throw new Error(`The server answered ${r.status}`);
  DATA = await r.json();
  if (scope !== "all" && !persona(scope)) scope = "all";
  const last = DATA.sync && DATA.sync.last;
  document.getElementById("site-name").textContent = `${DATA.site.name || "Your site"}, people rather than page views`
    + (last && last.ok ? `. Data synced ${fmtDateTime(last.at)}` : "");
}

async function toggleDemo(source, enabled) {
  const c = DATA.connectors.find((x) => x.demo_source === source);
  busy(`${enabled ? "Connecting" : "Disconnecting"} ${c ? c.name : source} (demo data). The whole analysis is rebuilt, which takes about 30 seconds.`);
  try {
    const r = await fetch(`/api/connectors/${source}/demo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled }) });
    if (!r.ok) throw new Error((await r.json()).detail || r.status);
    await load();
    render("connectors");
  } catch (err) { alert(`Could not change the connector: ${err.message}`); } finally { busy(null); }
}

async function uploadCards(file) {
  busy("Reading your sedcards and comparing them with the data…");
  try {
    const content = await file.text();
    const r = await fetch("/api/persona-cards", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) });
    if (!r.ok) throw new Error((await r.json()).detail || r.status);
    await load();
    render("connectors");
    document.getElementById("sedcards")?.scrollIntoView({ block: "start" });
  } catch (err) { alert(err.message); } finally { busy(null); }
}

async function uploadExport(id, file, input) {
  const c = DATA.connectors.find((x) => x.id === id);
  if (DATA.data_mode !== "uploaded" && UPLOAD_REPLACES.has(id)
      && !confirm(`Upload “${file.name}”?\n\nYour data replaces the demo data, so synthetic and real visitors never mix. You can go back to the demo data at any time.`)) {
    input.value = ""; return;
  }
  const mb = file.size / 1048576;
  busy(`Uploading ${file.name}${mb >= 1 ? ` (${mb.toFixed(0)} MB)` : ""} for ${c ? c.name : id} and rebuilding the analysis…`);
  try {
    const r = await fetch(`/api/connectors/${encodeURIComponent(id)}/upload?filename=${encodeURIComponent(file.name)}`,
      { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: file });
    if (!r.ok) { let msg = `The server answered ${r.status}`; try { msg = (await r.json()).detail || msg; } catch (_) { /* not JSON */ } throw new Error(msg); }
    await load();
    render("connectors");
    const card = document.getElementById(`conn-${id}`);
    if (card) { card.scrollIntoView({ block: "center" }); card.classList.add("fresh"); }
  } catch (err) { alert(`Could not read “${file.name}”: ${err.message}`); input.value = ""; } finally { busy(null); }
}

async function backToDemo() {
  if (!confirm("Go back to the demo data? Everything you uploaded is removed.")) return;
  busy("Removing your uploads and rebuilding the demo data. This takes about 30 seconds.");
  try { await fetch("/api/uploads", { method: "DELETE" }); await load(); render("connectors"); window.scrollTo(0, 0); } finally { busy(null); }
}

async function removeCards() {
  busy("Removing the uploaded sedcards…");
  try { await fetch("/api/persona-cards", { method: "DELETE" }); await load(); render("connectors"); document.getElementById("sedcards")?.scrollIntoView({ block: "start" }); } finally { busy(null); }
}

async function downloadTemplate() {
  const r = await fetch("/api/persona-cards/template");
  const blob = new Blob([JSON.stringify(await r.json(), null, 2)], { type: "application/json" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "persona-sedcards-template.json" });
  a.click();
  URL.revokeObjectURL(a.href);
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button[data-tab]");
  if (t) { render(t.dataset.tab); window.scrollTo(0, 0); return; }
  const s = e.target.closest("[data-scope]");
  if (s) { setScope(s.dataset.scope); return; }
  const l = e.target.closest("[data-tab-link]");
  if (l) { e.preventDefault(); render(l.dataset.tabLink); const a = l.dataset.anchor && document.getElementById(l.dataset.anchor);
    if (a) a.scrollIntoView({ block: "start" }); else window.scrollTo(0, 0); return; }
  const f = e.target.closest("[data-afilter]");
  if (f) { const [k, v] = f.dataset.afilter.split(":"); assumptionFilter[k] = v; render("assumptions"); return; }
  const dm = e.target.closest("[data-demo]");
  if (dm) { toggleDemo(dm.dataset.demo, dm.dataset.enable === "true"); return; }
  const em = e.target.closest("[data-emo]");
  if (em) { emoMode = em.dataset.emo; store.set("uxa-emo", emoMode); render(); return; }
  if (e.target.closest("[data-reset-demo]")) { backToDemo(); return; }
  if (e.target.closest("[data-download-template]")) { downloadTemplate(); return; }
  if (e.target.closest("[data-sync-now]")) { post("/api/sync/run", null, "Syncing the latest data and rebuilding the analysis…"); return; }
  const ad = e.target.closest("[data-accept-draft]");
  if (ad) { const k = ad.dataset.acceptDraft; post(`/api/drafts/${k}/accept`, null, "Adding the draft to your hypotheses and testing it against the data…").then(() => setScope(k)); return; }
  const rd = e.target.closest("[data-redraft]");
  if (rd) { post(`/api/drafts/${rd.dataset.redraft}/redraft`, null, "Drafting again…"); return; }
  const dd = e.target.closest("[data-download-draft]");
  if (dd) { downloadDraft(dd.dataset.downloadDraft); return; }
  const rh = e.target.closest("[data-remove-hyp]");
  if (rh) { fetch(`/api/hypotheses/${rh.dataset.removeHyp}`, { method: "DELETE" }).then(load).then(() => render()); return; }
  if (e.target.closest("[data-remove-cards]")) removeCards();
});
document.addEventListener("change", (e) => {
  if (e.target.id === "cards-file" && e.target.files[0]) uploadCards(e.target.files[0]);
  if (e.target.dataset.uploadConnector && e.target.files[0]) uploadExport(e.target.dataset.uploadConnector, e.target.files[0], e.target);
});

function showTip(el, x, y) {
  $tip.textContent = el.dataset.tip; $tip.hidden = false;
  const r = $tip.getBoundingClientRect();
  $tip.style.left = `${Math.max(8, Math.min(window.innerWidth - r.width - 8, x + 12))}px`;
  $tip.style.top = `${y - r.height - 10 < 8 ? y + 18 : y - r.height - 10}px`;
}
document.addEventListener("pointermove", (e) => {
  const el = e.target.closest?.("[data-tip]");
  if (el) showTip(el, e.clientX, e.clientY); else $tip.hidden = true;
});
document.addEventListener("focusin", (e) => {
  const el = e.target.closest?.("[data-tip]");
  if (el) { const r = el.getBoundingClientRect(); showTip(el, r.left, r.bottom + 4); }
});
document.addEventListener("focusout", () => { $tip.hidden = true; });
// Emotion curve: hovering a legend entry or a dot highlights that persona's line.
document.addEventListener("pointerover", (e) => {
  const k = e.target.closest?.(".emo-cell [data-line]"), cell = e.target.closest?.(".emo-cell");
  if (!cell) return;
  if (k) cell.dataset.hl = k.dataset.line; else delete cell.dataset.hl;
  cell.querySelectorAll("[data-line]").forEach((x) => x.classList.toggle("hl", !!k && x.dataset.line === k.dataset.line));
});
document.addEventListener("pointerout", (e) => {
  const cell = e.target.closest?.(".emo-cell");
  if (cell && !cell.contains(e.relatedTarget)) { delete cell.dataset.hl; cell.querySelectorAll(".hl").forEach((x) => x.classList.remove("hl")); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $tip.hidden = true; });

document.querySelector(".logo").innerHTML = ICON("users");
scope = store.get("uxa-scope", "all");
currentTab = store.get("uxa-tab", "overview");
// widths change once Roboto Flex has loaded, so place the tab indicator again
document.fonts?.ready.then(() => { tabIndicatorAt = null; const t = document.querySelector(".tabs"); if (t && DATA) moveTabIndicator(t); });
load().then(() => render(currentTab)).catch((err) => {
  $app.innerHTML = `<p class="warnbox"><strong>Could not load the analysis.</strong> ${esc(err.message)}. Check the terminal where the server runs.</p>`;
});
