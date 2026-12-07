// Connectors: where the data comes from. A banner says whose data is shown, the sedcard check comes
// next, then one card per connector, grouped by status. Buttons keep the data-* hooks of the plain-JS
// dashboard (uxa/web/app.js), which does the uploads, demo switches and syncs and answers with M3
// dialogs and snackbars.
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import { legacy } from "../legacy";
import { openSedcardManager } from "../components/sedcard-manager";
import { LightView, cardHead, h, icon, pageHeader, raw, type Data } from "./ui";
import { fitExplainer, fitParts, fitPct, fitStrength } from "./fit";

const STATE_ICON: Record<string, string> = { connected: "circle-check", available: "circle", planned: "clock" };
const SECTIONS: [string, string, string][] = [
  ["connected", "Connected", "Data from these sources is in the analysis"],
  ["available", "Available", "Implemented: try them with demo data, upload an export, or set up credentials"],
  ["planned", "Planned", "Described, not implemented yet"],
];

/** fold-out labels where "What <name> adds" reads badly */
const ABOUT_LABEL: Record<string, string> = { persona_cards: "What your sedcards add", file_import: "What a file import adds" };

/** sets Google Analytics' client id as a Mouseflow variable, so recordings join their GA4 visit */
const GA_SNIPPET = `<script>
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

/** a button that opens the file input next to it */
const pick = (e: Event) => ((e.currentTarget as HTMLElement).parentElement!.querySelector("input[type=file]") as HTMLInputElement).click();

export class UxaConnectors extends LightView {
  render() {
    const d = this.data;
    if (!d) return nothing;
    const cs: Data[] = d.connectors, own = d.data_mode === "uploaded";
    const connected = cs.filter((c) => c.status === "connected").length;
    return html`
      ${pageHeader("Connectors", `${connected} of ${cs.length} connected. Google Analytics is the base; each further source makes specific assumptions more certain.`)}
      ${d.has_demo === false ? html`<section class="m3-card m3-banner">${icon("database")}<p>${d.metrics?.visitors
          ? html`<strong>You're looking at this site's own data.</strong> Upload more files below, or set up a live source under Setup › Sites.`
          : html`<strong>This site has no data yet.</strong> Upload an export from Google Analytics or Mouseflow below, or set up a live source
            under Setup › Sites. The first day with data fills every page.`}</p></section>`
      : own ? html`<section class="m3-card m3-banner tonal">${icon("database")}<p><strong>You're looking at your uploaded data.</strong>
          The demo data is switched off. Upload more files below, or go back to the demo data, which removes everything you uploaded.</p>
          <md-text-button data-reset-demo>Back to demo data</md-text-button></section>`
        : html`<section class="m3-card m3-banner">${icon("info")}<p>You're looking at demo data. Connectors that are implemented can be tried with demo data first:
          the whole analysis is rebuilt as if the source were connected. Connectors whose tool can export data also take a file, and your first file with visits replaces the demo data.</p></section>`}
      ${this.sedcards(d)}
      ${SECTIONS.map(([status, title, hint]) => {
        const list = cs.filter((c) => c.status === status);
        return list.length ? html`<section class="m3-conn-section" aria-labelledby=${`sec-${status}`}>
          <div class="m3-section-head"><h2 class="m3-section-title" id=${`sec-${status}`}>${title} <span class="m3-count">${list.length}</span></h2><p class="m3-supporting">${hint}</p></div>
          <div class="m3-conn-grid">${list.map((c) => this.card(c, own))}</div></section>` : nothing;
      })}`;
  }

  private sedcards(d: Data) {
    const H = h(), u = legacy()!, cr = d.cards;
    const canEdit = u.can("editor");
    const unmatched: Data[] = cr.unmatched || [];
    const suggested: Data[] = (cr.suggested_new || []).map((id: string) => H.persona(id)).filter(Boolean);
    const chip = (p: Data, extra = "") => html`<button class="m3-assist" data-scope=${p.id} style="--gc:${H.gc(p.group)}">${raw(u.avatar(p, 20))}${p.alias}${extra}</button>`;
    return html`<section class="m3-card" id="sedcards">
      ${cardHead("id-card", "Check your own persona sedcards", cr.uploaded ? html`<span class="m3-hint">${cr.uploaded} uploaded</span>` : nothing)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML. Each card is matched to a behaviour group, every field is checked against the data,
        and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${pick}><span slot="icon">${icon("upload", "", false)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        ${cr.uploaded ? html`<md-filled-tonal-button @click=${() => openSedcardManager()}>
          <span slot="icon">${icon(canEdit ? "pencil" : "eye", "", false)}</span>${canEdit ? "View & edit sedcards" : "View sedcards"}
        </md-filled-tonal-button>` : nothing}
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${cr.uploaded ? html`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>` : nothing}
      </div>
      ${cr.uploaded ? html`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${cr.matched.length ? html`<ul class="m3-list dense">${cr.matched.map((m: Data) => { const p = H.persona(m.persona); return p ? html`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${icon("circle-check")}</span><div class="m3-list-text"><div class="m3-fit-line">${chip(p)}<span class="m3-fit" title="Match score ${m.fit.toFixed(2)} on a 0 to 1 scale"><strong>${fitPct(m.fit)}</strong> ${fitStrength(m.fit)}</span></div>
            ${m.topic != null ? html`<div class="m3-list-supporting">${fitParts(m)}</div>` : nothing}</div>
            <md-icon-button class="m3-trailing" aria-label=${`${canEdit ? "View or edit" : "View"} ${p.alias}'s sedcard`} title=${canEdit ? "View or edit sedcard" : "View sedcard"}
              @click=${() => openSedcardManager({ cardId: m.card_id })}>${icon(canEdit ? "pencil" : "eye")}</md-icon-button></li>` : nothing; })}</ul>`
          : html`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${unmatched.length ? html`<ul class="m3-list dense">${unmatched.map((x) => html`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${icon("circle-x")}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${x.name}</strong>${x.title ? `, ${x.title}` : ""}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${fitPct(x.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`${canEdit ? "View or edit" : "View"} ${x.name}'s sedcard`} title=${canEdit ? "View or edit sedcard" : "View sedcard"}
              @click=${() => openSedcardManager({ cardId: x.card_id })}>${icon(canEdit ? "pencil" : "eye")}</md-icon-button></li>`)}</ul>`
          : html`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${fitExplainer()}</div>
        ${suggested.length ? html`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${suggested.map((p) => chip(p, `, ${p.title}, ${H.pct(p.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>` : nothing}
      </div>` : nothing}
    </section>`;
  }

  /** Every card follows the Mouseflow pattern: a status panel first (what is in the analysis, a few facts, the
   *  actions), then one fold-out row per detail: what it adds, setup and privacy, how to export, the Drive link. */
  private card(c: Data, own: boolean) {
    const uploads: Data[] = c.uploads || [];
    const demo = !!(c.demo_source && !c.required && !own && !uploads.length && this.data?.has_demo !== false);
    const live = !!c.live?.configured, planned = c.status === "planned";
    const short = c.name.replace(/ \(.*\)$/, "");
    const st: Data = c.link_import || {};
    const linkBusy = !!st.running || (st.step === "done" && !st.ok);
    return html`<article class="m3-card m3-conn ${c.status}" id=${`conn-${c.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${icon(c.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${c.name}</h3><div class="m3-list-supporting">${c.category}</div></div>
        <span class="m3-status ${c.status}">${icon(STATE_ICON[c.status], "sm")}${h().cap(c.status)}${c.mode ? `, ${c.mode}` : ""}</span></header>
      ${planned ? html`<p class="m3-supporting m3-conn-lead">${c.helps[0]}.</p>` : live ? this.live(c.live) : this.panel(c, uploads, demo)}
      <div class="m3-expanders">
        ${c.live ? this.gaLink(c.live) : nothing}
        ${this.row("info", ABOUT_LABEL[c.id] || `What ${short} ${planned ? "would add" : "adds"}`, nothing, this.about(c))}
        ${this.row("shield-check", "Setup and privacy", nothing, html`<ul class="m3-bullets">${c.setup.map((x: string) => html`<li>${x}</li>`)}</ul><p class="m3-note">${c.privacy}</p>`)}
        ${c.export ? this.row("download", live ? "Upload an export instead" : "How to export", nothing, html`
          <ol class="m3-bullets">${c.export.how.map((x: string) => html`<li>${x}</li>`)}</ol>
          <p class="m3-note">Files: ${c.export.accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p>
          ${live ? html`<div class="m3-actions">${this.upload(c, false)}</div>` : nothing}`) : nothing}
        ${c.export?.link ? this.row("link", "Import from a Google Drive link", html`<span class="m3-hint">${st.running ? "Importing…" : "For files too large to upload"}</span>`,
          this.linkImport(c), linkBusy) : nothing}
      </div>
    </article>`;
  }

  /** one fold-out row; `open` only opens it (a running or failed Drive import), it never closes what the user opened */
  private row(ico: string, label: string, hint: unknown, body: unknown, open = false) {
    return html`<details class="m3-expand" ?open=${open || nothing}><summary>${icon(ico, "sm")}
        <span class="m3-expand-label">${label}${hint}</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
      <div class="m3-expand-body">${body}</div></details>`;
  }

  /** what the source adds, how it helps, which assumptions it makes more certain */
  private about(c: Data) {
    return html`<div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${c.provides.map((x: string) => html`<li>${x}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${c.helps.map((x: string) => html`<li>${x}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${c.improves_labels.map((x: string) => html`<span class="m3-assist plain">${x}</span>`)}</div></div>`;
  }

  /** the upload button with its hidden file input; tonal when it is the card's main action */
  private upload(c: Data, main: boolean) {
    return html`<span class="m3-file">
        ${main ? html`<md-filled-tonal-button @click=${pick}><span slot="icon">${icon("upload", "", false)}</span>Upload export</md-filled-tonal-button>`
          : html`<md-outlined-button @click=${pick}><span slot="icon">${icon("upload", "", false)}</span>${(c.uploads || []).length ? "Upload another file" : "Upload export"}</md-outlined-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${c.id} accept=${c.export.accept}></span>`;
  }

  /** The status panel of every implemented source that isn't a configured live API: what is in the analysis
   *  and where it came from, a few facts, and the actions. Mirrors the Mouseflow live panel. */
  private panel(c: Data, uploads: Data[], demo: boolean) {
    const H = h(), last = uploads[0], connected = c.status === "connected";
    const isDemo = c.mode === "demo data", sy: Data | undefined = c.sync, cards = this.data?.cards?.uploaded || 0;
    const short = c.name.replace(/ \(.*\)$/, "");
    const title = c.id === "persona_cards" ? (cards ? "Your sedcards in the app" : "No sedcards yet")
      : c.id === "ai_drafts" ? (connected ? "Drafting with Claude is on" : "Drafting with Claude is off")
      : last ? `Uploaded from ${short}` : isDemo ? "Running on demo data" : connected ? `Pulled from ${short}` : "Not connected yet";
    const ways = [c.export && "upload an export", demo && "try it with demo data", c.live && "set up the live API"].filter(Boolean) as string[];
    const source = c.id === "persona_cards" ? "JSON or YAML upload · matched to the behaviour groups"
      : c.id === "ai_drafts" ? (connected ? "Groups nothing explains yet get a drafted persona hypothesis" : "Drafts are written by rules from the same data. Turn it on under Setup and privacy.")
      : last ? `Uploaded file${uploads.length > 1 ? ` · ${uploads.length} uploads so far` : ""}`
      : isDemo ? "Simulated, as if the source were connected"
      : ways.length ? `You can ${ways.join(", or ")}` : "";
    const facts: [string, unknown][] = [];
    if (c.id === "persona_cards" && cards) facts.push(["Cards uploaded", H.num(cards)], ["Matched to the data", H.num(this.data?.cards?.matched?.length || 0)]);
    if (last) facts.push(["Last file", html`${last.file}<div class="m3-hint">${H.fmtDateTime(last.at)}</div>`], ["Added", H.uploadSummary(c.id, last.summary) || "Done"]);
    if (sy) {
      const s = sy.last;
      facts.push(["Daily sync", sy.enabled ? `At ${sy.schedule}` : "Off"],
        ["Last sync", s ? html`${H.fmtDateTime(s.at)}<div class="m3-hint">${s.ok ? `${s.mode}, ${H.num(s.stored)} visits stored` : `Failed: ${s.error}`}</div>` : "Not run yet"]);
      if (sy.enabled) facts.push(["Next sync", H.fmtDateTime(sy.next)]);
    }
    if (c.live && !c.live.configured) facts.push(["Live API", html`Not set up<div class="m3-hint">Credentials go on the server, see Setup and privacy</div>`]);
    const demoBtn = !demo ? nothing : connected
      ? html`<md-text-button data-demo=${c.demo_source} data-enable="false">Disconnect demo data</md-text-button>`
      : c.export ? html`<md-outlined-button data-demo=${c.demo_source} data-enable="true"><span slot="icon">${icon("sparkles", "", false)}</span>Try with demo data</md-outlined-button>`
        : html`<md-filled-tonal-button data-demo=${c.demo_source} data-enable="true"><span slot="icon">${icon("sparkles", "", false)}</span>Try with demo data</md-filled-tonal-button>`;
    const actions = [
      c.upload ? html`<md-filled-tonal-button data-tab-link="connectors" data-anchor="sedcards"><span slot="icon">${icon("id-card", "", false)}</span>${cards ? "Review sedcards" : "Upload sedcards"}</md-filled-tonal-button>` : nothing,
      c.export ? this.upload(c, !last) : nothing,
      sy ? html`<md-outlined-button data-sync-now><span slot="icon">${icon("cloud-sync", "", false)}</span>Sync now</md-outlined-button>` : nothing,
      demoBtn,
    ].filter((x) => x !== nothing);
    return html`<section class="m3-live" aria-label=${`${short}: status`}>
      <div class="m3-live-head"><div><h4 class="m3-live-title">${title}</h4>${source ? html`<p class="m3-live-source">${source}</p>` : nothing}</div></div>
      ${facts.length ? html`<dl class="m3-facts">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : nothing}
      ${c.no_export ? html`<p class="m3-note m3-inline-note">${icon("ban", "sm")}<span>${c.no_export}</span></p>` : nothing}
      ${actions.length ? html`<div class="m3-actions">${actions}</div>` : nothing}
    </section>`;
  }

  /** Import from a Google Drive link: for exports too large to upload. The server streams and samples the file. */
  private linkImport(c: Data) {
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

  /** Mouseflow's live API: where the data comes from, four facts, and the actions. Errors stay one sentence;
   *  what helps fixing them sits behind "Details". Sampling and backfill are explained under Setup. */
  private live(lv: Data) {
    const H = h(), last = lv.last;
    const failed = !lv.running && last && !last.ok;
    // the card's own chip already says "Connected"; the panel only adds a chip when something else is going on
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
        ${this.coverage(lv, last)}
        <div><dt>API calls this month</dt><dd>${H.num(calls)} <span class="m3-hint">of ${H.num(quota)}</span>
          <div class="m3-meter" role="meter" aria-label="API calls used this month" aria-valuenow=${calls} aria-valuemin="0" aria-valuemax=${quota}
            aria-valuetext=${`${H.num(calls)} of ${H.num(quota)}`}><span style="width:${used}%"></span></div></dd></div>
      </dl>
      ${lv.running ? this.pulling(lv.progress) : nothing}
      ${failed ? html`<div class="m3-live-error">${icon("circle-alert", "sm")}<div><p>${last.error}</p>
        ${last.detail ? html`<details class="m3-live-detail"><summary>Details</summary><pre>${last.detail}</pre></details>` : nothing}</div></div>` : nothing}
      <div class="m3-actions">
        <md-filled-tonal-button data-mf-sync ?disabled=${lv.running}><span slot="icon">${icon("cloud-sync", "", false)}</span>Pull now</md-filled-tonal-button>
        <md-outlined-button data-mf-test>Test connection</md-outlined-button>
      </div></section>`;
  }

  /** How much of what Mouseflow recorded the last pull read: every recording, or a sample of N a day,
   *  and the older days still to come when a run ran out of API calls. */
  private coverage(lv: Data, last: Data) {
    const H = h(), c = last?.ok ? last.coverage : null, p = lv.pending;
    if (!c && !p) return nothing;
    const left = p ? Math.round((Date.parse(p.until) - Date.parse(p.since)) / 864e5) + 1 : 0;
    const all = c && !c.sample && c.pulled >= c.reported;
    return html`<div><dt>Recordings</dt><dd>${c ? all ? html`${H.num(c.pulled)} <span class="m3-hint">all Mouseflow has</span>`
        : html`${H.num(c.pulled)} <span class="m3-hint">of ${H.num(c.reported)}${c.sample ? `, ${H.num(c.sample)} a day` : ""}</span>` : nothing}
      ${p ? html`<p class="m3-hint">${H.num(left)} older ${left === 1 ? "day" : "days"} still to load. The next pull carries on.</p>` : nothing}</dd></div>`;
  }

  /** Linking Mouseflow recordings to GA4 visits, folded into one row: the state in the summary, and what it means,
   *  how many recordings carry the GA client id, and the snippet that sets the Mouseflow variable behind it.
   *  It adds to the Mouseflow data; nothing is pulled from Google Analytics here. */
  private gaLink(lv: Data) {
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

  /** determinate progress while a pull runs: days fetched, then the analysis step */
  private pulling(pr: Data) {
    const H = h(), pct = pr && pr.days ? Math.round((100 * pr.days_done) / pr.days) : 0;
    const text = !pr ? "Starting…" : pr.step === "analysing" ? `Adding ${H.num(pr.recordings)} recordings to the analysis…`
      : `Day ${pr.days_done} of ${pr.days} · ${H.num(pr.recordings)} recordings so far`;
    return html`<div class="m3-live-progress"><div class="m3-progress" role="progressbar" aria-label="Mouseflow pull" aria-valuenow=${pct} aria-valuemin="0" aria-valuemax="100">
      <span style="width:${Math.max(pct, 2)}%"></span></div><p class="m3-supporting" aria-live="polite">${text}</p></div>`;
  }
}
customElements.define("uxa-connectors", UxaConnectors);
