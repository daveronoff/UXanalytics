// Setup › Alerts (admins): after the daily sync, the app compares the last 7 days with the 7 days
// before and tells the team by e-mail and/or in Teams when a new pain appears, a task's success drops or
// a page breaks. Here: turn alerts on, choose the rules and who gets them, send a test, check now, and
// see what was found. The channels themselves (SMTP, Teams webhook) are server variables, never stored.
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/checkbox/checkbox.js";
import "@material/web/switch/switch.js";
import { LightView, cardHead, h, icon, pageHeader, type Data } from "./ui";
import { failed, getJson, val } from "./settings-ui";

async function send(method: string, url: string, body?: Data): Promise<Data> {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.detail || `Something went wrong on the server (${r.status}). Try again`);
  return d;
}

const RULE_HINT: Record<string, string> = {
  new_pain: "A pain with at least 5 visitors in the last 7 days that wasn't there the week before.",
  task_drop: "A task's success falls by at least the points below, with at least 20 visitors starting it.",
  broken_page: "Pages not found (404) or errors appear on a page, or at least double.",
};

export class UxaAlerts extends LightView {
  static properties = { ...LightView.properties, view: { state: true }, draft: { state: true }, busy: { state: true }, error: { state: true } };
  view: Data = null;
  draft: Data = null;
  busy = "";
  error = "";

  connectedCallback() { super.connectedCallback(); this.load(); }
  private async load() {
    try { this.take(await getJson("/api/alerts")); this.error = ""; }
    catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }
  private take(v: Data) {
    this.view = v;
    this.draft = { ...v.settings, rules: { ...v.settings.rules }, recipients: (v.settings.recipients || []).join(", ") };
  }
  private set(patch: Data) { this.draft = { ...this.draft, ...patch }; }
  private get dirty() {
    const s = this.view.settings;
    return JSON.stringify({ ...this.draft, recipients: undefined }) !== JSON.stringify({ ...s, recipients: undefined })
      || this.draft.recipients !== (s.recipients || []).join(", ");
  }

  private async run(label: string, fn: () => Promise<void>) {
    this.busy = label;
    try { await fn(); } catch (e) { failed(`Could not ${label}`, e); } finally { this.busy = ""; }
  }

  private save() {
    return this.run("save the alerts", async () => {
      this.take(await send("PUT", "/api/alerts", this.draft));
      window.uxaUI?.snackbar(this.draft.enabled ? "Alerts saved. They run after every daily sync." : "Saved. Alerts are off.");
    });
  }

  private test() {
    return this.run("send a test", async () => {
      const r = await send("POST", "/api/alerts/test");
      const parts = Object.entries(r.delivery as Record<string, string>).map(([c, v]) => `${c === "email" ? "E-mail" : "Teams"}: ${v === "sent" ? "sent" : v}`);
      window.uxaUI?.snackbar(parts.join(". ") || "No channel to send to");
    });
  }

  private check() {
    return this.run("check now", async () => {
      const r = await send("POST", "/api/alerts/check");
      this.take(r);
      const n = r.new.length;
      window.uxaUI?.snackbar(!n ? "Nothing new to report" : r.delivery && Object.keys(r.delivery).length ? `${n} found and sent` : `${n} found${r.enabled ? "" : ". Alerts are off, so nothing was sent"}`);
    });
  }

  render() {
    const head = pageHeader("Alerts", "The app checks the last 7 days against the 7 days before after every daily sync, and tells your team when something needs a look.");
    if (this.error) return html`${head}<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
    if (!this.view) return html`${head}<p class="m3-supporting">Loading…</p>`;
    const v = this.view, d = this.draft, ch = v.channels, H = h();
    return html`${head}
      ${!ch.email && !ch.teams ? html`<section class="m3-card m3-banner">${icon("info")}<p><strong>No channel is set up yet.</strong>
        Set the variables below on the server (in Railway: the service's Variables), then come back to send a test.</p></section>` : nothing}
      <section class="m3-card">${cardHead("bell", "What to alert on", html`<label class="m3-switch-row"><span>${d.enabled ? "On" : "Off"}</span>
          <md-switch ?selected=${d.enabled} aria-label="Alerts on" @change=${(e: Event) => this.set({ enabled: (e.target as HTMLInputElement & { selected: boolean }).selected })}></md-switch></label>`)}
        <ul class="m3-list dense m3-check-list">${Object.entries(v.rules as Record<string, string>).map(([k, label]) => html`<li class="m3-list-item">
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${d.rules[k]}
            @change=${(e: Event) => this.set({ rules: { ...d.rules, [k]: (e.target as HTMLInputElement).checked } })}></md-checkbox>
          <span class="m3-list-text"><span class="m3-list-headline">${label}</span><span class="m3-list-supporting">${RULE_HINT[k]}</span></span></label></li>`)}</ul>
        <div class="m3-inline-form">
          <label class="m3-field"><span>Task drop, in percentage points</span><input type="number" min="1" max="50" step="1" .value=${String(d.task_drop_points)}
            @input=${(e: Event) => this.set({ task_drop_points: Number(val(e)) })}></label>
        </div>
      </section>
      <section class="m3-card">${cardHead("send", "Who gets them")}
        <div class="m3-channel ${ch.email ? "on" : ""}">
          <div class="m3-live-head"><h3 class="m3-live-title">E-mail</h3>${ch.email ? html`<span class="m3-status connected">${icon("circle-check", "sm")}Set up</span>`
            : html`<span class="m3-status">${icon("circle", "sm")}Not set up</span>`}</div>
          <label class="m3-field grow"><span>E-mail addresses, separated by commas</span><input type="text" autocomplete="off" spellcheck="false"
            placeholder="ux-team@example.com, marketing@example.com" .value=${d.recipients} @input=${(e: Event) => this.set({ recipients: val(e) })}></label>
          ${ch.email ? nothing : html`<p class="m3-note">Set <code>UXA_SMTP_HOST</code>, <code>UXA_SMTP_FROM</code> and, if your mail server needs them,
            <code>UXA_SMTP_USER</code>, <code>UXA_SMTP_PASSWORD</code> and <code>UXA_SMTP_PORT</code> (587 by default) on the server.</p>`}
        </div>
        <div class="m3-channel ${ch.teams ? "on" : ""}">
          <div class="m3-live-head"><h3 class="m3-live-title">Microsoft Teams</h3>${ch.teams ? html`<span class="m3-status connected">${icon("circle-check", "sm")}Set up</span>`
            : html`<span class="m3-status">${icon("circle", "sm")}Not set up</span>`}</div>
          <label class="m3-check-row"><md-checkbox touch-target="wrapper" ?checked=${d.teams} ?disabled=${!ch.teams}
            @change=${(e: Event) => this.set({ teams: (e.target as HTMLInputElement).checked })}></md-checkbox><span>Post alerts to the Teams channel</span></label>
          ${ch.teams ? nothing : html`<p class="m3-note">In Teams, open the channel's <strong>Workflows</strong>, choose
            <strong>Post to a channel when a webhook request is received</strong>, and copy the address it shows. Set it as <code>UXA_TEAMS_WEBHOOK</code> on the server.</p>`}
        </div>
        <div class="m3-actions">
          <md-outlined-button ?disabled=${!!this.busy || (!ch.email && !ch.teams)} @click=${() => this.test()}><span slot="icon">${icon("send")}</span>Send a test</md-outlined-button>
          <md-outlined-button ?disabled=${!!this.busy} @click=${() => this.check()}><span slot="icon">${icon("refresh")}</span>Check now</md-outlined-button>
          <md-filled-button ?disabled=${!!this.busy || !this.dirty} @click=${() => this.save()}>Save</md-filled-button>
        </div>
        <p class="m3-note">Alerts run after the daily sync at ${v.schedule}. Each finding is sent once; the same one isn't repeated within 7 days.
          They carry the same cohort numbers as the app, never anything about one person.</p>
      </section>
      <section class="m3-card">${cardHead("history", "Recent findings")}
        ${v.log.length ? html`<ul class="m3-list divided">${v.log.map((a: Data) => html`<li class="m3-list-item">
            <span class="m3-lead">${icon(a.rule === "task_drop" ? "target" : a.rule === "broken_page" ? "ban" : "triangle-alert")}</span>
            <div class="m3-list-text"><div class="m3-list-headline wrap">${a.tab ? html`<a href=${"/" + a.tab} data-tab-link=${a.tab.split("/")[0]} data-item=${a.tab.split("/")[1] || ""}>${a.title}</a>` : a.title}</div>
              <div class="m3-list-supporting">${a.text}</div>
              <div class="m3-list-supporting">${H.fmtDate(a.day)}, ${a.sent ? "sent" : "not sent"}${a.sent ? "" : a.delivery && Object.keys(a.delivery).length
                ? ` (${Object.values(a.delivery).join("; ")})` : " (alerts were off or no channel was set up)"}</div></div></li>`)}</ul>`
          : html`<p class="m3-supporting">Nothing found yet. Use Check now to run the rules on the last 7 days.</p>`}
      </section>`;
  }
}
customElements.define("uxa-alerts", UxaAlerts);
