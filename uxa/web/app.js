"use strict";
const $app = document.getElementById("app");
const $tip = document.getElementById("tip");
let DATA = null;
let currentPersona = null;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (x, d = 0) => (x == null ? "–" : `${(100 * x).toFixed(d)}%`);
const num = (x) => (x == null ? "–" : Number(x).toLocaleString());
const cap = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()).replace(/^Ai\b/, "AI");

// ---------------------------------------------------------------- building blocks

function bars(rows, { label = "label", value = "visitors", fmt = num, max = null, tip = null } = {}) {
  if (!rows || !rows.length) return `<p class="muted small">Not enough data (all cells below the k-anonymity threshold).</p>`;
  const m = max ?? Math.max(...rows.map((r) => r[value]));
  return `<div class="bars">${rows.map((r) => {
    const w = m ? Math.max(0.5, (100 * r[value]) / m) : 0;
    const t = tip ? tip(r) : `${r[label]}: ${fmt(r[value])}`;
    return `<div class="bar" data-tip="${esc(t)}"><span class="lab">${esc(cap(r[label]))}</span>
      <span class="trk"><span class="fill" style="width:${w}%; display:block"></span></span>
      <span class="val">${fmt(r[value])}</span></div>`;
  }).join("")}</div>`;
}

function dist(d, title, note = "") {
  if (!d) return "";
  const cov = d.coverage < 0.95 ? `Known for ${pct(d.coverage)} of visitors.` : "";
  return `<div><h4>${esc(title)}</h4>${bars(d.values, { value: "share", fmt: (v) => pct(v), max: 1,
    tip: (r) => `${r.label}: ${pct(r.share, 1)} (${num(r.visitors)} visitors)` })}
    ${cov || note ? `<p class="note">${esc([cov, note].filter(Boolean).join(" "))}</p>` : ""}</div>`;
}

function statusFor(rate) {
  if (rate == null) return "";
  const [cls, icon, word] = rate >= 0.6 ? ["good", "●", "healthy"] : rate >= 0.4 ? ["warn", "▲", "at risk"] : ["bad", "■", "failing"];
  return `<span class="status ${cls}" aria-label="${word}">${icon} ${pct(rate)}</span>`;
}

function kpi(v, l) { return `<div class="kpi"><div class="v">${v}</div><div class="l">${esc(l)}</div></div>`; }

// ---------------------------------------------------------------- views

const views = {
  overview(d) {
    const m = d.metrics;
    return `
    <div class="section-head"><h2>Overview</h2><span class="muted small">Last 90 days · k=${d.k_anonymity}</span></div>
    <div class="kpis">
      ${kpi(num(m.visitors), "Consenting visitors")}
      ${kpi(pct(m.conversion_rate, 1), "Key conversion rate")}
      ${kpi(pct(m.task_success_rate), "Task success rate")}
      ${kpi(m.friction_per_session, "Friction signals / session")}
      ${kpi(m.nps ?? "–", "NPS (self-reported)")}
      ${kpi(d.personas.length, "Personas found")}
    </div>
    <div class="card"><h3 style="margin-bottom:12px">What stands out</h3>
      <ul class="insights">${d.insights.map((i) => `<li><span class="tag">${esc(i.kind)}</span><p>${esc(i.text)}</p></li>`).join("")}</ul>
    </div>
    <div class="grid g3">
      <div class="card">${dist(d.who.role, "Job role", "Self-declared where available, otherwise inferred from content and referrers.")}</div>
      <div class="card">${dist(d.who.buying_role, "Buying-committee role")}</div>
      <div class="card">${dist(d.who.channel, "First-touch channel")}</div>
      <div class="card">${dist(d.who.industry, "Industry (organisation level)")}</div>
      <div class="card">${dist(d.who.company_size, "Company size")}</div>
      <div class="card">${dist(d.who.country, "Country")}</div>
      <div class="card">${dist(d.who.gender, "Gender (self-declared only)", "Never inferred from behaviour.")}</div>
      <div class="card">${dist(d.who.age_band, "Age band (self-declared only)")}</div>
      <div class="card">${dist(d.who.device, "Primary device")}</div>
    </div>`;
  },

  personas(d) {
    if (!d.personas.length) return `<h2>Personas</h2><p class="muted">Not enough data to form personas yet.</p>`;
    currentPersona = currentPersona && d.personas.find((p) => p.id === currentPersona) ? currentPersona : d.personas[0].id;
    const p = d.personas.find((x) => x.id === currentPersona);
    return `
    <div class="section-head"><h2>Personas</h2><span class="muted small">Clustered on behaviour, described with cohort data</span></div>
    <div class="persona-list">${d.personas.map((x) => `
      <button class="pcard" data-persona="${x.id}" aria-pressed="${x.id === currentPersona}">
        <div class="phead"><span class="avatar" aria-hidden="true">${esc(x.alias[0])}</span>
          <div><h3>${esc(x.alias)}</h3><div class="pmeta">${esc(x.name)}</div></div></div>
        <div class="pmeta">${pct(x.share)} of engaged visitors · ${num(x.visitors)} · converts ${pct(x.metrics.conversion_rate)}</div>
      </button>`).join("")}
    </div>
    ${personaDetail(p)}`;
  },

  journeys(d) {
    const j = d.journeys;
    return `
    <div class="section-head"><h2>Journeys</h2><span class="muted small">Across sessions, per pseudonymous visitor</span></div>
    <div class="kpis">
      ${kpi(pct(j.conversion_rate, 1), "Visitors converting")}
      ${kpi(j.median_sessions_to_convert, "Median sessions to convert")}
      ${kpi(j.median_days_to_convert, "Median days to convert")}
    </div>
    <div class="grid g2">
      <div class="card"><h4>Share of visitors reaching each stage</h4>${bars(j.funnel, { label: "stage", value: "share", fmt: (v) => pct(v), max: 1,
        tip: (r) => `${cap(r.stage)}: ${num(r.visitors)} visitors (${pct(r.share, 1)})` })}</div>
      <div class="card"><h4>Most common entry pages</h4>${bars(j.entry_pages, { label: "url" })}</div>
    </div>
    <div class="card"><h4>Typical stage paths</h4>
      <div class="table-wrap"><table><thead><tr><th>Path</th><th class="num">Visitors</th><th class="num">Share</th></tr></thead><tbody>
      ${j.top_paths.map((r) => `<tr><td><span class="path">${esc(r.path)}</span></td><td class="num">${num(r.visitors)}</td><td class="num">${pct(r.share, 1)}</td></tr>`).join("")}
      </tbody></table></div></div>
    <div class="card"><h4>Stage transitions</h4>
      <div class="table-wrap"><table><thead><tr><th>From</th><th>To</th><th class="num">Visitors</th></tr></thead><tbody>
      ${j.transitions.slice(0, 20).map((t) => `<tr><td>${esc(cap(t.from))}</td><td>${esc(cap(t.to))}</td><td class="num">${num(t.visitors)}</td></tr>`).join("")}
      </tbody></table></div></div>`;
  },

  jobs(d) {
    return `
    <div class="section-head"><h2>Jobs to be done</h2><span class="muted small">Opportunity = importance + max(importance − satisfaction, 0)</span></div>
    <div class="card"><h4>Opportunity landscape</h4>${scatter(d.tasks)}
      <p class="note">Importance = share of visitors attempting the job (scaled 0–10). Satisfaction = observed task success (blended with self-reported success where available). Top-left = underserved.</p></div>
    <div class="card table-wrap"><table>
      <thead><tr><th>Job statement</th><th>Dimension</th><th class="num">Visitors</th><th class="num">Success</th><th class="num">Opportunity</th></tr></thead>
      <tbody>${d.tasks.map((t) => `<tr>
        <td><strong>${esc(t.label)}</strong><br><span class="muted">${esc(t.job.text)}</span>
        ${t.success_drivers.length ? `<br><span class="small muted">Success more likely after: ${t.success_drivers.map((s) => esc(s.topic)).join(", ")}</span>` : ""}
        ${t.top_exit_pages.length ? `<br><span class="small muted">Drop-off at: ${t.top_exit_pages.slice(0, 3).map((s) => esc(s.url)).join(", ")}</span>` : ""}</td>
        <td>${esc(cap(t.job_dimension))}</td>
        <td class="num">${num(t.visitors)}</td><td class="num">${statusFor(t.success_rate)}</td><td class="num"><strong>${t.opportunity}</strong></td></tr>`).join("")}
      </tbody></table></div>`;
  },

  pains(d) {
    const n = d.needs;
    return `
    <div class="section-head"><h2>Pains &amp; needs</h2><span class="muted small">Severity = share of visitors affected × signal weight</span></div>
    <div class="card table-wrap"><table>
      <thead><tr><th>Pain</th><th>Signal</th><th class="num">Visitors</th><th class="num">Severity</th></tr></thead>
      <tbody>${d.pains.map((p) => `<tr><td>${esc(p.statement)}</td><td class="small muted">${esc(p.signal_label)}</td>
        <td class="num">${num(p.visitors)} (${pct(p.share, 1)})</td><td class="num"><strong>${p.severity}</strong></td></tr>`).join("")}
      </tbody></table></div>
    <div class="grid g2">
      <div class="card"><h4>Content needs (from what people read)</h4>${bars(n.content_needs)}</div>
      <div class="card"><h4>Unmet needs: searches with zero results</h4>${bars(n.content_gaps, { label: "query" })}</div>
      <div class="card"><h4>Top search terms</h4>${bars(n.search_terms, { label: "term" })}</div>
      <div class="card"><h4>Self-declared goals</h4>${bars(n.declared_goals)}</div>
    </div>`;
  },

  orgs(d) {
    const o = d.organizations;
    return `
    <div class="section-head"><h2>Organisations</h2><span class="muted small">Company-level only · ${pct(o.coverage)} of visitors on identifiable corporate networks</span></div>
    <div class="card table-wrap"><table>
      <thead><tr><th>Organisation</th><th>Industry</th><th>Size</th><th class="num">Visitors</th><th class="num">Roles involved</th><th>Furthest stage</th><th class="num">Intent</th><th>Interested in</th></tr></thead>
      <tbody>${o.organizations.map((r) => `<tr><td><strong>${esc(r.name)}</strong>${r.converted ? ` <span class="status good">● converted</span>` : ""}</td>
        <td>${esc(r.industry)}</td><td>${esc(r.size_band)}</td><td class="num">${num(r.visitors)}</td><td class="num">${r.committee_breadth}</td>
        <td>${esc(cap(r.furthest_stage))}</td><td class="num">${r.avg_intent}</td><td class="small muted">${r.top_topics.map(esc).join(", ")}</td></tr>`).join("")}
      </tbody></table>
      <p class="note">Only organisations with ≥ ${d.k_anonymity} visitors are listed. Residential and mobile networks are never resolved; per-role counts inside an organisation are never shown.</p></div>`;
  },

  privacy(d) {
    const p = d.privacy, ing = p.ingest;
    return `
    <div class="section-head"><h2>Privacy &amp; compliance</h2><a class="small" href="/api/privacy/ropa" target="_blank" rel="noopener">Record of processing (JSON)</a></div>
    ${p.using_dev_secret ? `<div class="warnbox"><strong>Development secret in use.</strong> Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</div>` : ""}
    <div class="kpis">
      ${kpi(num(ing.received), "Sessions received")}
      ${kpi(num(ing.dropped_no_consent), "Dropped: no consent")}
      ${kpi(num(ing.stored), "Stored (pseudonymised)")}
      ${kpi(num(p.cells_suppressed), "Breakdown cells suppressed")}
    </div>
    <div class="grid g2">
      <div class="card"><h3 style="margin-bottom:10px">Safeguards active</h3><ul class="small" style="margin:0;padding-left:18px;display:grid;gap:6px">
        <li>Consent gate: sessions without analytics consent are discarded before storage.</li>
        <li>Keyed pseudonyms (HMAC-SHA256), rotated <strong>${esc(p.pseudonym_rotation)}</strong>.</li>
        <li>IP addresses truncated and used only transiently for company lookup; never stored.</li>
        <li>URLs reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed.</li>
        <li>k-anonymity with k = <strong>${p.k_anonymity}</strong> on every breakdown; no individual-level views.</li>
        <li>No inference of special-category data (Art. 9); gender and age only when self-declared.</li>
        <li>Retention: <strong>${p.retention_days}</strong> days, enforced on every sync.</li>
        <li>Data-subject export and erasure via <code>/api/dsar/*</code>; all actions audit-logged.</li>
      </ul></div>
      <div class="card"><h4>Suppressed cells by dimension</h4>${bars(Object.entries(p.suppressed_by_dimension).map(([k, v]) => ({ label: k, visitors: v })).sort((a, b) => b.visitors - a.visitors).slice(0, 10))}
        <p class="note">Self-declared survey data available for ${pct(p.declared_coverage)} of visitors. ${num(ing.enriched_org)} sessions resolved to an organisation.</p></div>
    </div>`;
  },
};

function personaDetail(p) {
  const w = p.who;
  return `
  <article class="card pdetail" aria-label="Persona ${esc(p.alias)}">
    <div class="phead"><span class="avatar" aria-hidden="true">${esc(p.alias[0])}</span>
      <div><h2>${esc(p.alias)} · ${esc(p.name)}</h2><p class="muted small">${num(p.visitors)} visitors · ${pct(p.share)} of engaged visitors</p></div></div>
    <p>${esc(p.summary)}</p>
    <div class="kpis">
      ${kpi(pct(p.metrics.conversion_rate), "Converts")}
      ${kpi(pct(p.metrics.task_success_rate), "Task success")}
      ${kpi(p.metrics.friction_per_session, "Friction / session")}
      ${kpi(p.metrics.avg_intent, "Avg. intent (0–100)")}
      ${kpi(p.journey.median_sessions, "Median sessions")}
    </div>
    <div class="grid g2">
      <div><h4>Jobs to be done</h4><ol class="jobs">${p.jobs.map((j) => `<li>${esc(j)}</li>`).join("")}</ol></div>
      <div><h4>Goals (tasks attempted)</h4>${bars(p.goals, { label: "task", value: "success_rate", fmt: (v) => pct(v), max: 1,
        tip: (r) => `${r.task}: ${pct(r.success_rate)} success across ${num(r.visitors)} visitors` })}
        <p class="note">Bar = task success rate.</p></div>
      <div><h4>Pains</h4>${p.pains.length ? `<ul class="jobs">${p.pains.map((x) => `<li>${esc(x.statement)} <span class="muted small">(${pct(x.share)})</span></li>`).join("")}</ul>` : `<p class="muted small">No pain clears the threshold.</p>`}</div>
      <div><h4>Needs</h4>${bars(p.needs.content_needs.slice(0, 6), { value: "share", fmt: (v) => pct(v), max: 1 })}
        ${p.needs.content_gaps.length ? `<p class="note">Searches with no result: ${p.needs.content_gaps.slice(0, 4).map((g) => `“${esc(g.query)}”`).join(", ")}</p>` : ""}</div>
      ${dist(w.role, "Job role")}
      ${dist(w.buying_role, "Buying role")}
      ${dist(w.seniority, "Seniority (self-declared)")}
      ${dist(w.expertise, "Expertise")}
      ${dist(w.industry, "Industry")}
      ${dist(w.company_size, "Company size")}
      ${dist(w.gender, "Gender (self-declared only)")}
      ${dist(w.age_band, "Age band (self-declared only)")}
      ${dist(w.channel, "Channel")}
      ${dist(w.device, "Device")}
      ${dist(w.work_context, "When they visit")}
      ${dist(w.country, "Country")}
    </div>
    <div><h4>Typical journey</h4>${p.journey.top_paths.slice(0, 3).map((t) => `<div class="path" style="margin-bottom:6px">${esc(t.path)} <span class="muted">· ${pct(t.share)}</span></div>`).join("") || `<p class="muted small">No path shared by ≥ k visitors.</p>`}</div>
    ${p.voice.length ? `<div><h4>In their words (self-declared, consented)</h4>${p.voice.map((v) => `<p class="quote">“${esc(v)}”</p>`).join("")}</div>` : ""}
  </article>`;
}

function scatter(tasks) {
  const W = 720, H = 380, L = 44, R = 20, T = 16, B = 40;
  const x = (v) => L + (v / 10) * (W - L - R);   // satisfaction
  const y = (v) => H - B - (v / 10) * (H - T - B); // importance
  const ticks = [0, 2, 4, 6, 8, 10];
  const zone = `<polygon class="zone" points="${x(0)},${y(10)} ${x(0)},${y(0)} ${x(10)},${y(10)}"/>`;
  const grid = ticks.map((t) => `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${y(0)}" y2="${y(10)}"/><line class="grid" x1="${x(0)}" x2="${x(10)}" y1="${y(t)}" y2="${y(t)}"/>
    <text x="${x(t)}" y="${H - B + 16}" text-anchor="middle">${t}</text><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join("");
  const top = new Set(tasks.slice(0, 3).map((t) => t.id));
  const dots = tasks.map((t) => {
    const tip = `${t.label} · importance ${t.importance}, satisfaction ${t.satisfaction}, opportunity ${t.opportunity}`;
    const cx = x(t.satisfaction), cy = y(t.importance);
    // place the label on the side where no other dot sits in its way
    const labelW = 7 * t.label.length;
    const blocked = (dir) => tasks.some((o) => o !== t && Math.abs(y(o.importance) - cy) < 14 &&
      (dir > 0 ? x(o.satisfaction) > cx && x(o.satisfaction) < cx + labelW + 14 : x(o.satisfaction) < cx && x(o.satisfaction) > cx - labelW - 14));
    const anchor = cx + labelW > W - R || (blocked(1) && !blocked(-1)) ? "end" : "start", dx = anchor === "end" ? -10 : 10;
    return `<circle class="dot" cx="${cx}" cy="${cy}" r="6" tabindex="0" data-tip="${esc(tip)}" aria-label="${esc(tip)}"/>
      ${top.has(t.id) ? `<text class="dlabel" x="${cx + dx}" y="${cy + 4}" text-anchor="${anchor}">${esc(t.label)}</text>` : ""}`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Importance versus satisfaction per job">
    ${zone}${grid}
    <line class="axis" x1="${x(0)}" x2="${x(10)}" y1="${y(0)}" y2="${y(0)}"/><line class="axis" x1="${x(0)}" x2="${x(0)}" y1="${y(0)}" y2="${y(10)}"/>
    <text x="${x(5)}" y="${H - 6}" text-anchor="middle">Satisfaction →</text>
    <text x="12" y="${y(5)}" transform="rotate(-90 12 ${y(5)})" text-anchor="middle">Importance →</text>
    <text x="${x(0.3)}" y="${y(9.4)}">Underserved</text>
    ${dots}</svg>`;
}

// ---------------------------------------------------------------- routing & interactions

function render(tab) {
  document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
  $app.innerHTML = views[tab](DATA);
  try { localStorage.setItem("uxa-tab", tab); } catch (_) { /* storage unavailable */ }
}

document.querySelector(".tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]");
  if (b) render(b.dataset.tab);
});
$app.addEventListener("click", (e) => {
  const c = e.target.closest("[data-persona]");
  if (c) { currentPersona = c.dataset.persona; render("personas"); }
});

function showTip(el, x, y) {
  $tip.textContent = el.dataset.tip; $tip.hidden = false;
  const r = $tip.getBoundingClientRect();
  $tip.style.left = `${Math.min(window.innerWidth - r.width - 8, x + 12)}px`;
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
