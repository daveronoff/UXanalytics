// Weekly briefing on the Overview: Claude Sonnet 5.5 sums up the last 7 days of this site in plain words
// (what changed, the likely reasons, what to do next). Written from the same aggregated numbers as the
// Overview; every point links to the page that holds the numbers. Editors and admins can write it now;
// otherwise the daily sync writes one per week when AI is on.
import { LitElement, html, nothing } from "lit";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import { appLink, cardHead, h, icon, type Data } from "./ui";
import { getJson, send } from "../api";
import { legacy } from "../state";

const LINK_LABEL: Record<string, string> = {
  overview: "Overview", trends: "Trends", releases: "Release impact", pages: "Pages", marketing: "Channels",
  personas: "Personas", journeys: "Journeys", jobs: "Jobs", backlog: "Backlog", pains: "Pains", needs: "Search gaps",
};

const TONE: Record<string, string> = { positive: "trending-up", negative: "trending-down", neutral: "minus" };

export class UxaBriefingCard extends LitElement {
  static properties = { site: {}, st: { state: true }, busy: { state: true }, error: { state: true } };
  /** the site shown: a change reloads the briefing */
  site = "";
  st: Data | null = null;
  busy = false;
  error = "";
  private loaded = "";

  createRenderRoot() { return this; }   // light DOM: the app's M3 styles apply

  updated() {
    if (this.loaded !== this.site) { this.loaded = this.site; this.load(); }
  }

  private async load() {
    this.error = "";
    try { this.st = await getJson("/api/briefing"); } catch { this.st = null; }
  }

  private async write() {
    this.busy = true; this.error = "";
    try {
      const b = await send("POST", "/api/briefing");
      this.st = { ...(this.st || {}), latest: b };
      window.uxaUI?.snackbar("Briefing written");
    } catch (err) {
      this.error = err instanceof Error ? err.message : String(err);
    } finally { this.busy = false; }
  }

  private link(tab: string) {
    return html`<a class="m3-link" href=${`/${tab}`} @click=${appLink(tab)}>${LINK_LABEL[tab] || tab}</a>`;
  }

  render() {
    const st = this.st;
    if (!st) return nothing;
    const b = st.latest, H = h(), canWrite = !!legacy()?.can("editor"), admin = !!legacy()?.can("admin");
    const action = canWrite && st.ai_on ? html`<md-text-button @click=${this.write} ?disabled=${this.busy}>
        <span slot="icon">${icon("sparkles", "", false)}</span>${this.busy ? "Writing…" : b ? "Write again" : "Write this week's briefing"}</md-text-button>` : nothing;
    const head = cardHead("sparkles", "Weekly briefing", action);
    const err = this.error ? html`<p class="m3-note m3-inline-note" role="alert">${icon("triangle-alert", "sm")}<span>${this.error}</span></p>` : nothing;

    if (!b) {
      const text = !st.ai_on
        ? admin ? "Claude can sum up each week here in plain words: what changed, the likely reasons and what to do next. Add a Claude API key in Connectors to switch it on."
          : "Claude can sum up each week here in plain words. An admin needs to add a Claude API key first."
        : canWrite ? `No briefing yet for this site. The daily sync writes one each week, or write it now (about 5 cents with ${st.model_name}).`
        : "No briefing yet for this site. The daily sync writes one each week.";
      return html`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${head}
        <p class="m3-body">${text}</p>
        ${!st.ai_on && admin ? html`<div class="m3-actions"><md-outlined-button @click=${() => legacy()?.navigate("connectors", "all")}>Open connectors</md-outlined-button></div>` : nothing}
        ${err}</section>`;
    }

    return html`<section class="m3-card uxa-briefing" aria-label="Weekly briefing">${head}
      ${b.data_to ? html`<p class="m3-note m3-inline-note">${icon("history", "sm")}<span>No visits in the last 7 days, so this briefing covers the newest week of stored data: ${b.period?.label}.</span></p>` : nothing}
      <p class="uxa-briefing-headline">${b.headline}</p>
      <p class="m3-body">${b.summary}</p>
      <div class="uxa-briefing-cols">
        <div>
          <h3 class="m3-subhead">What changed</h3>
          <ul class="m3-list">${(b.changes || []).map((c: Data) => html`<li class="m3-list-item">
            <span class="m3-lead tone-${c.tone}">${icon(TONE[c.tone] || "minus")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${c.title}</div>
              <div class="m3-list-supporting">${c.text} ${this.link(c.link)}</div></div></li>`)}</ul>
        </div>
        <div>
          <h3 class="m3-subhead">What to do next</h3>
          <ul class="m3-list">${(b.actions || []).map((a: Data) => html`<li class="m3-list-item">
            <span class="m3-lead">${icon("arrow-right")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${a.title}</div>
              <div class="m3-list-supporting"><span class="uxa-briefing-owner">${a.owner}</span> ${a.why} ${this.link(a.link)}</div></div></li>`)}</ul>
          ${b.watch ? html`<p class="m3-note">${icon("eye", "sm")} <span><strong>Next week:</strong> ${b.watch}</span></p>` : nothing}
        </div>
      </div>
      <p class="m3-hint uxa-briefing-foot">${icon("sparkles", "sm")}
        <span>Written by ${b.model_name} on ${H.fmtDateTime(b.generated_at)} from this site's aggregated numbers for ${b.period?.label}${b.previous_period ? ` against ${b.previous_period}` : ""}.
        Reasons are likely causes, not facts: check them on the linked pages.${admin && b.cost_usd != null ? ` Cost: $${Number(b.cost_usd).toFixed(3)}.` : ""}</span></p>
      ${err}
    </section>`;
  }
}
customElements.define("uxa-briefing-card", UxaBriefingCard);
