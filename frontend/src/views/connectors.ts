// Connectors: where the data comes from. A banner says whose data is shown, the sedcard check comes
// next, then one card per connector, grouped by status. Buttons keep the data-* hooks of the plain-JS
// dashboard (uxa/web/app.js), which does the uploads, demo switches and syncs and answers with M3
// dialogs and snackbars.
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, h, icon, pageHeader, raw, type Data } from "./ui";

const STATE_ICON: Record<string, string> = { connected: "circle-check", available: "circle", planned: "clock" };
const SECTIONS: [string, string, string][] = [
  ["connected", "Connected", "Data from these sources is in the analysis"],
  ["available", "Available", "Implemented: try them with demo data, upload an export, or set up credentials"],
  ["planned", "Planned", "Described, not implemented yet"],
];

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
      ${own ? html`<section class="m3-card m3-banner tonal">${icon("database")}<p><strong>You're looking at your uploaded data.</strong>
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
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${cr.uploaded ? html`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>` : nothing}
      </div>
      ${cr.uploaded ? html`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${cr.matched.length ? html`<ul class="m3-list dense">${cr.matched.map((m: Data) => { const p = H.persona(m.persona); return p ? html`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${icon("circle-check")}</span><div class="m3-list-text"><div>${chip(p)}</div></div><span class="m3-trailing">fit ${m.fit.toFixed(2)}</span></li>` : nothing; })}</ul>`
          : html`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${unmatched.length ? html`<ul class="m3-list dense">${unmatched.map((x) => html`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${icon("circle-x")}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${x.name}</strong>${x.title ? `, ${x.title}` : ""}</div>
            <div class="m3-list-supporting">No behaviour group fits (best fit ${x.best_fit.toFixed(2)}). Check whether this persona uses the website at all.</div></div></li>`)}</ul>`
          : html`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        ${suggested.length ? html`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${suggested.map((p) => chip(p, `, ${p.title}, ${H.pct(p.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>` : nothing}
      </div>` : nothing}
    </section>`;
  }

  private card(c: Data, own: boolean) {
    const H = h(), uploads: Data[] = c.uploads || [], last = uploads[0];
    const demo = c.demo_source && !c.required && !own && !uploads.length;
    const upload = c.export ? html`<span class="m3-file">
        ${uploads.length ? html`<md-outlined-button @click=${pick}><span slot="icon">${icon("upload")}</span>Upload another file</md-outlined-button>`
          : html`<md-filled-button @click=${pick}><span slot="icon">${icon("upload")}</span>Upload export</md-filled-button>`}
        <input type="file" class="sr-only" tabindex="-1" aria-hidden="true" data-upload-connector=${c.id} accept=${c.export.accept}></span>` : nothing;
    const demoBtn = !demo ? nothing : c.status === "connected"
      ? html`<md-text-button data-demo=${c.demo_source} data-enable="false">Disconnect demo data</md-text-button>`
      : c.export ? html`<md-filled-tonal-button data-demo=${c.demo_source} data-enable="true"><span slot="icon">${icon("sparkles")}</span>Try with demo data</md-filled-tonal-button>`
        : html`<md-filled-button data-demo=${c.demo_source} data-enable="true"><span slot="icon">${icon("sparkles")}</span>Try with demo data</md-filled-button>`;
    const sedBtn = c.upload ? html`<md-filled-tonal-button data-tab-link="connectors" data-anchor="sedcards"><span slot="icon">${icon("id-card")}</span>${c.status === "connected" ? "Review sedcards" : "Upload sedcards"}</md-filled-tonal-button>` : nothing;
    const hasActions = !!(c.export || demo || c.upload);
    return html`<article class="m3-card m3-conn ${c.status}" id=${`conn-${c.id}`}>
      <header class="m3-conn-head"><span class="m3-icon-box">${icon(c.icon)}</span>
        <div class="m3-list-text"><h3 class="m3-conn-name">${c.name}</h3><div class="m3-list-supporting">${c.category}</div></div>
        <span class="m3-status ${c.status}">${icon(STATE_ICON[c.status], "sm")}${H.cap(c.status)}${c.mode ? `, ${c.mode}` : ""}</span></header>
      <div class="m3-conn-cols">
        <div><h4 class="m3-overline">Adds</h4><ul class="m3-bullets">${c.provides.map((x: string) => html`<li>${x}</li>`)}</ul></div>
        <div><h4 class="m3-overline">How it helps</h4><ul class="m3-bullets">${c.helps.map((x: string) => html`<li>${x}</li>`)}</ul></div>
      </div>
      <div><h4 class="m3-overline">Makes more certain</h4><div class="m3-chips-inline tight">${c.improves_labels.map((x: string) => html`<span class="m3-assist plain">${x}</span>`)}</div></div>
      ${last ? html`<div class="m3-upload-log">${icon("file-check")}<div class="m3-list-text"><div class="m3-list-headline">${last.file}<span class="m3-hint">${H.fmtDateTime(last.at)}</span></div>
        <div class="m3-list-supporting">${H.uploadSummary(c.id, last.summary)}${uploads.length > 1 ? html`<br>${uploads.length - 1} earlier upload${uploads.length > 2 ? "s" : ""}` : nothing}</div></div></div>` : nothing}
      ${c.sync ? this.sync(c.sync) : nothing}
      ${c.live ? this.live(c.live) : nothing}
      ${c.no_export ? html`<p class="m3-note m3-inline-note">${icon("ban", "sm")}<span>${c.no_export}</span></p>` : nothing}
      <div class="m3-expanders">
        <details class="m3-expand"><summary>${icon("shield-check", "sm")}<span>Setup and privacy</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
          <ul class="m3-bullets">${c.setup.map((x: string) => html`<li>${x}</li>`)}</ul><p class="m3-note">${c.privacy}</p></details>
        ${c.export ? html`<details class="m3-expand"><summary>${icon("download", "sm")}<span>How to export</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
          <ul class="m3-bullets">${c.export.how.map((x: string) => html`<li>${x}</li>`)}</ul>
          <p class="m3-note">Files: ${c.export.accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase()}. Everything goes through the same consent check and pseudonymisation as a live connection.</p></details>` : nothing}
      </div>
      ${hasActions ? html`<div class="m3-actions">${upload}${demoBtn}${sedBtn}</div>` : nothing}
    </article>`;
  }

  /** Mouseflow's live API: connection state, last pull, quota use, and test / pull buttons */
  private live(lv: Data) {
    const H = h(), last = lv.last, site = lv.website?.domain || lv.website?.id;
    if (!lv.configured) return html`<div class="m3-sync">${icon("link")}<div class="m3-list-text">
      <div class="m3-list-headline">Live API not set up</div>
      <div class="m3-list-supporting">Set <code>MOUSEFLOW_EMAIL</code>, <code>MOUSEFLOW_API_KEY</code>, <code>MOUSEFLOW_WEBSITE_ID</code> and <code>MOUSEFLOW_REGION=eu</code> on the server,
        then the daily sync pulls recordings by itself. Until then, upload an export.</div></div></div>`;
    const summary = lv.running ? "Pulling from Mouseflow right now…" : last ? (last.ok
      ? `Last pull ${H.fmtDateTime(last.at)}: ${H.num(last.recordings)} recordings from ${last.days} day${last.days === 1 ? "" : "s"}, ${H.num(last.joined_to_ga4_visits)} joined to GA4 visits, ${H.num(last.own_visits)} as separate visits.`
      : `Last pull ${H.fmtDateTime(last.at)} failed: ${last.error}`) : "Not pulled yet. The first pull loads the last 65 days.";
    return html`<div class="m3-sync">${icon("cloud-sync")}<div class="m3-list-text">
      <div class="m3-list-headline">Live API${site ? `: ${site}` : ""} (${String(lv.region).toUpperCase()})</div>
      <div class="m3-list-supporting">${summary} ${H.num(lv.per_day)} recordings sampled per day, runs with the daily sync.
        ${H.num(lv.calls_this_month)} of ${H.num(lv.monthly_quota)} API calls used this month.</div></div>
      <md-text-button data-mf-test>Test connection</md-text-button>
      <md-text-button data-mf-sync ?disabled=${lv.running}>Pull now</md-text-button></div>`;
  }

  private sync(sy: Data) {
    const H = h(), last = sy.last;
    return html`<div class="m3-sync">${icon("cloud-sync")}<div class="m3-list-text">
      <div class="m3-list-headline">Daily sync ${sy.enabled ? `at ${sy.schedule}` : "is off"}</div>
      <div class="m3-list-supporting">${last ? `Last run ${H.fmtDateTime(last.at)}: ${last.ok ? `${last.mode}, ${H.num(last.stored)} visits stored in ${last.seconds} s` : `failed (${last.error})`}.` : "Not run yet."}
        ${sy.enabled ? `Next run ${H.fmtDateTime(sy.next)}.` : html`Turn it on with <code>UXA_DAILY_SYNC=1</code>, or run <code>python -m uxa sync --source ga4</code> from cron.`}</div></div>
      <md-text-button data-sync-now>Sync now</md-text-button></div>`;
  }
}
customElements.define("uxa-connectors", UxaConnectors);
