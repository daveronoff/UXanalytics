// Sub-panels for Connectors: Google Drive link import, Mouseflow live API status/progress, and GA4-Mouseflow linking.
import { html, nothing } from "lit";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/textfield/outlined-text-field.js";
import { h, icon, type Data } from "./ui";

/** Sets Google Analytics' client id as a Mouseflow variable, so recordings join their GA4 visit. */
export const GA_SNIPPET = `<script>
(function () {
  var tries = 0;
  (function setGaClientId() {
    var m = document.cookie.match(/(?:^|; )_ga=([^;]+)/);
    if (m) {
      window._mfq = window._mfq || [];
      window._mfq.push(["setVariable", "ga_client_id", decodeURIComponent(m[1])]);
    } else if (tries++ < 20) {
      setTimeout(setGaClientId, 500);   // GA may set the cookie a moment later
    }
  })();
})();
</script>`;

/** Import from a Google Drive link: for exports too large to upload. The server streams and samples the file. */
export function linkImportPanel(c: Data) {
  const st: Data = c.link_import || {};
  const running = !!st.running;
  const H = h();
  return html`<form class="m3-link-import" data-link-form=${c.id} @submit=${(e: Event) => e.preventDefault()}>
    <div class="m3-link-row">
      <md-outlined-text-field label="Google Drive share link" type="url" inputmode="url" autocomplete="off"
        placeholder="https://drive.google.com/file/d/…" ?disabled=${running} data-link-input=${c.id}></md-outlined-text-field>
      <md-outlined-button type="submit" data-import-link=${c.id} ?disabled=${running}><span slot="icon">${icon("link")}</span>Import</md-outlined-button>
    </div>
    ${running ? html`<p class="m3-note" role="status">${icon("refresh", "sm")} Importing${st.file ? ` ${st.file}` : ""}: ${H.num(st.mb || 0)}${st.total_mb ? ` of ${H.num(st.total_mb)}` : ""} MB read. You can keep working.</p>`
      : st.step === "done" && !st.ok ? html`<p class="m3-note m3-inline-note" role="status">${icon("triangle-alert", "sm")} ${st.error}</p>`
      : html`<p class="m3-note">Share the file as “Anyone with the link” (Viewer). The server reads it directly, without saving it, keeps a sample of about 30,000 visits, and doesn't store the link. Unshare the file afterwards.</p>`}
  </form>`;
}

/** Determinate progress while a Mouseflow pull runs: days fetched, then the analysis step. */
function mouseflowProgress(pr: Data) {
  const H = h(), pct = pr && pr.days ? Math.round((100 * pr.days_done) / pr.days) : 0;
  const text = !pr ? "Starting…" : pr.step === "analysing" ? `Adding ${H.num(pr.recordings)} recordings to the analysis…`
    : `Day ${pr.days_done} of ${pr.days} · ${H.num(pr.recordings)} recordings so far`;
  return html`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${pct} aria-valuemin="0" aria-valuemax="100">
    <span style="width:${Math.max(pct, 2)}%"></span></div><p class="m3-supporting" aria-live="polite">${text}</p></div>`;
}

/** How much of what Mouseflow recorded the last pull read, and older days still pending. */
function mouseflowCoverage(lv: Data, last: Data) {
  const H = h(), c = last?.ok ? last.coverage : null, p = lv.pending;
  if (!c && !p) return nothing;
  const left = p ? Math.round((Date.parse(p.until) - Date.parse(p.since)) / 864e5) + 1 : 0;
  const all = c && !c.sample && c.pulled >= c.reported;
  return html`<div><dt>Recordings</dt><dd>${c ? all ? html`${H.num(c.pulled)} <span class="m3-hint">all Mouseflow has</span>`
      : html`${H.num(c.pulled)} <span class="m3-hint">of ${H.num(c.reported)}${c.sample ? `, ${H.num(c.sample)} a day` : ""}</span>` : nothing}
    ${p ? html`<p class="m3-hint">${H.num(left)} older ${left === 1 ? "day" : "days"} still to load. The next pull carries on.</p>` : nothing}</dd></div>`;
}

/** Mouseflow's live API status panel. */
export function mouseflowLivePanel(lv: Data) {
  const H = h(), last = lv.last;
  const failed = !lv.running && last && !last.ok;
  const state = lv.running ? html`<span class="m3-status available">${icon("cloud-sync", "sm")}Pulling…</span>`
    : failed ? html`<span class="m3-status error">${icon("circle-alert", "sm")}Needs attention</span>`
    : last ? nothing
    : html`<span class="m3-status">${icon("circle", "sm")}Not pulled yet</span>`;
  const site = lv.website?.name || lv.website?.domain || "Website not checked yet";
  const calls = lv.calls_this_month || 0, quota = lv.monthly_quota || 1;
  const used = Math.min(100, (100 * calls) / quota);
  return html`<section class="m3-live" aria-label="Mouseflow live API">
    <div class="m3-live-head"><div><h4 class="m3-live-title">Pulled from Mouseflow</h4>
      <p class="m3-live-source">Live API, ${String(lv.region).toUpperCase()} · every night and on demand</p></div>${state}</div>
    <dl class="m3-facts">
      <div><dt>Website</dt><dd>${site}</dd></div>
      <div><dt>Last pull</dt><dd>${last ? H.fmtDateTime(last.at) : "Never"}</dd></div>
      ${mouseflowCoverage(lv, last)}
      <div><dt>API calls this month</dt><dd>${H.num(calls)} <span class="m3-hint">of ${H.num(quota)}</span>
        <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${calls} aria-valuemin="0" aria-valuemax=${quota}
          aria-valuetext=${`${H.num(calls)} of ${H.num(quota)}`}><span style="width:${used}%"></span></div></dd></div>
    </dl>
    ${lv.running ? mouseflowProgress(lv.progress) : nothing}
    ${failed ? html`<div class="m3-live-error">${icon("circle-alert", "sm")}<div><p>${last.error}</p>
      ${last.detail ? html`<details class="m3-live-detail"><summary>Details</summary><pre>${last.detail}</pre></details>` : nothing}</div></div>` : nothing}
    <div class="m3-actions">
      <md-filled-tonal-button data-mf-sync ?disabled=${lv.running}><span slot="icon">${icon("cloud-sync", "", false)}</span>Pull now</md-filled-tonal-button>
      <md-outlined-button data-mf-test>Test connection</md-outlined-button>
    </div></section>`;
}

/** Linking Mouseflow recordings to GA4 visits, folded into one row. */
export function gaLinkPanel(lv: Data) {
  const H = h(), last = lv.configured ? lv.last : null;
  const n = last?.ok ? last.recordings || 0 : 0, withId = last?.with_ga_client_id || 0, joined = last?.joined_to_ga4_visits || 0;
  const state = !n ? "unknown" : withId === 0 ? "missing" : joined === 0 ? "nomatch" : "ok";
  const short = state === "ok" ? `${H.num(joined)} of ${H.num(n)} recordings linked`
    : state === "unknown" ? "shows after the next pull"
    : state === "nomatch" ? "ids arrive, no GA visits to match yet" : "not set up yet";
  return html`<details class="m3-expand m3-ga-link"><summary>${icon(state === "ok" ? "circle-check" : "link", "sm")}
      <span class="m3-expand-label">Match with Google Analytics visits <span class="m3-hint">Optional, ${short}</span></span>${icon("arrow-drop-down", "m3-chevron")}</summary>
    <p class="m3-supporting">The recordings above come from Mouseflow either way. Matched, a recording's rage clicks and errors count for the same visit,
      persona and task as its Google Analytics data, instead of as a separate visit.
      ${n ? html`In the last pull, <strong>${H.num(withId)} of ${H.num(n)}</strong> recordings carried the GA client id and <strong>${H.num(joined)}</strong>
        were matched to their Google Analytics visit.` : nothing}
      ${state === "nomatch" ? " The ids arrive, but no matching Google Analytics visit is in the app yet: connect the GA4 BigQuery export or upload a GA4 export." : ""}</p>
    ${state === "ok" ? nothing : html`<h5 class="m3-overline">How to set it up</h5>
      <ol class="m3-bullets">
        <li>In Google Tag Manager, add a tag of type <strong>Custom HTML</strong> with the code below, fired on <strong>All Pages</strong>
          with the same consent condition as Mouseflow. Or paste it into the site template after the Mouseflow script.</li>
        <li>It reads Google Analytics' <code>_ga</code> cookie and sets it as the Mouseflow variable <code>ga_client_id</code>.</li>
        <li>New recordings carry it from then on. After the next pull, this row shows how many were matched.</li>
      </ol>
      <pre class="m3-code">${GA_SNIPPET}</pre>
      <div class="m3-actions"><md-outlined-button @click=${() => navigator.clipboard.writeText(GA_SNIPPET).then(() => window.uxaUI?.snackbar("Code copied"))}>
        <span slot="icon">${icon("content-copy")}</span>Copy the code</md-outlined-button></div>
      <p class="m3-note">The client id is a random number Google Analytics stores in the browser, not a name or e-mail address. The app turns it into the same
        keyed pseudonym as the visit and never stores it as it is.</p>`}
  </details>`;
}
