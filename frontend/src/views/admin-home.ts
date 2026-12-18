// Setup health (/admin): the start page of Studio & Admin. Every open setup task in one list, each with a
// way to fix it: how fresh the data is, pages without a journey stage, jobs without an importance rating,
// goals nobody reached, Mouseflow recordings not linked to visits, and (for admins) data sources and
// server settings. These notices used to sit as banners on the Insights pages, in front of every reader.
import { html, nothing, type TemplateResult } from "lit";
import "@material/web/button/text-button.js";
import { LightView, cardHead, h, icon, pageHeader, type Data } from "./ui";
import { legacy } from "../legacy";
import { getJson } from "../api";
import { pathFor } from "../router";

type Tone = "ok" | "todo" | "warn";
interface Check { id: string; tone: Tone; icon: string; title: string; text: TemplateResult | string; fix?: { label: string; tab: string; anchor?: string; before?: () => void } }

const TONE_LABEL: Record<Tone, string> = { ok: "In order", todo: "To do", warn: "Needs attention" };

export class UxaAdminHome extends LightView {
  static properties = { ...LightView.properties, pages: { state: true }, pagesError: { state: true } };
  pages: Data | null = null;
  pagesError = "";
  private loaded = false;

  updated() {
    if (this.data && !this.loaded) { this.loaded = true; this.loadPages(); }
  }

  private async loadPages() {
    try { this.pages = await getJson("/api/pages"); this.pagesError = ""; }
    catch (e) { this.pagesError = e instanceof Error ? e.message : String(e); }
  }

  private checks(d: Data): Check[] {
    const H = h(), b = legacy(), admin = !!b?.can("admin");
    const out: Check[] = [];
    // data freshness: the last day with visits and the last sync
    const last = d.sync?.last, to = d.period?.data_to;
    const age = to ? Math.round((Date.now() - new Date(`${to}T12:00:00`).getTime()) / 86400000) : null;
    out.push({ id: "fresh", tone: last && last.ok === false ? "warn" : age != null && age > 3 ? "todo" : "ok", icon: "cloud-sync", title: "Data freshness",
      text: html`${to ? `Visits up to ${H.fmtDate ? H.fmtDate(to) : to}` : "No visits stored yet"}.
        ${last ? html` Last sync ${H.fmtDateTime ? H.fmtDateTime(last.at) : last.at}${last.ok === false ? html`: <strong>failed</strong> (${last.error || "no details"})` : ""}.` : " No sync has run yet."}
        ${d.sync?.enabled ? ` The next daily sync runs at ${d.sync.schedule}.` : " The daily sync is off."}`,
      fix: admin ? { label: "Open connectors", tab: "connectors" } : undefined });
    // pages without a journey stage, among the most visited
    const rows: Data[] = this.pages?.pages || [];
    const unmapped = rows.filter((r) => !r.stage).sort((a, c) => (c.visitors || 0) - (a.visitors || 0));
    if (this.pages || this.pagesError) out.push({ id: "mapping", tone: this.pagesError ? "warn" : unmapped.length ? "todo" : "ok", icon: "map", title: "Pages without a journey stage",
      text: this.pagesError ? `Could not count them: ${this.pagesError}`
        : unmapped.length ? html`${H.num(unmapped.length)} of ${H.num(rows.length)} pages have no stage, so they are missing from the journey map and the emotion curve.
          Most visited: ${unmapped.slice(0, 3).map((r, i) => html`${i ? ", " : ""}<code>${r.path}</code>`)}.`
        : "Every page with visitors belongs to a journey stage.",
      fix: unmapped.length ? { label: "Map pages", tab: "page-mapping", before: () => sessionStorage.setItem("uxa:map-path", unmapped[0].path) } : undefined });
    // jobs without an importance rating
    const jobs: Data[] = d.jobs ?? [];
    const unrated = jobs.filter((t) => t.importance_source !== "team");
    if (jobs.length) out.push({ id: "jobs", tone: unrated.length ? "todo" : "ok", icon: "target", title: "Job importance",
      text: unrated.length ? `${unrated.length === jobs.length ? "No job has" : `${unrated.length} of ${jobs.length} jobs have`} an importance rating yet, so they sit in the middle of the opportunity landscape.`
        : `All ${jobs.length} jobs are rated by your team.`,
      fix: unrated.length ? { label: "Rate the jobs", tab: "jtbd-setup" } : undefined });
    // conversions: did anyone reach a goal?
    const c = d.trends?.periods?.current || {}, goals: Data[] = c.goals || [];
    if (c.visitors != null) {
      const reached = goals.filter((g) => g.visitors).length;
      out.push({ id: "goals", tone: !goals.length || (c.visitors && !reached) ? "warn" : "ok", icon: "flag", title: "Goals and conversions",
        text: !goals.length ? "No goal is set, so the key conversion rate stays at 0%."
          : c.visitors && !reached ? `No visitor reached any of the ${goals.length} goals in this period. Check that the page goals match your confirmation pages.`
          : `${reached} of ${goals.length} goals were reached in the last 30 days.`,
        fix: !goals.length || (c.visitors && !reached) ? { label: "Check the goals", tab: "goals" } : undefined });
    }
    // Mouseflow and click friction
    const a = d.available || {};
    if (a.unlinked_mouseflow_mode === "overlay") out.push({ id: "mouseflow", tone: "todo", icon: "mouse-pointer-click", title: "Mouseflow recordings not linked to visits",
      text: html`${H.num(a.unlinked_mouseflow_sessions || 0)} recordings show click friction per page only. Set the Google Analytics client id
        (<code>ga_client_id</code>) as a Mouseflow custom variable to see friction per persona and estimate the conversions it costs.`,
      fix: admin ? { label: "Linking details", tab: "connectors", anchor: "conn-mouseflow" } : undefined });
    else if (!a.click_signals) out.push({ id: "clicks", tone: "todo", icon: "mouse-pointer-click", title: "Only Google Analytics is connected",
      text: "Frustration is read from behaviour alone (bounces, loops, searches). Mouseflow adds rage clicks, dead clicks and form errors.",
      fix: admin ? { label: "See connectors", tab: "connectors" } : undefined });
    else out.push({ id: "clicks", tone: "ok", icon: "mouse-pointer-click", title: "Click friction", text: "Click signals are connected and linked to visits." });
    // persona cards: the hypotheses the behaviour is tested against
    if (d.cards && !d.cards.uploaded) out.push({ id: "cards", tone: "todo", icon: "id-card", title: "No persona cards uploaded",
      text: "The personas are drafted from behaviour alone. Upload your persona cards (sedcards) to test them as hypotheses.",
      fix: admin ? { label: "Upload persona cards", tab: "connectors", anchor: "sedcards" } : undefined });
    // admin only: data sources and server settings
    if (admin) {
      const cs: Data[] = d.connectors || [];
      if (cs.length) {
        const on = cs.filter((x) => x.status === "connected").length;
        out.push({ id: "connectors", tone: on ? "ok" : "warn", icon: "link", title: "Data sources",
          text: `${on} of ${cs.length} connected${d.data_mode === "demo" ? ", with demo data" : ""}.`, fix: { label: "Open connectors", tab: "connectors" } });
      }
      if (d.privacy?.using_dev_secret) out.push({ id: "secret", tone: "warn", icon: "lock", title: "Development secret in use",
        text: html`Set <code>UXA_PSEUDONYM_SECRET</code> on the server before processing real data.` });
    }
    return out;
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const checks = this.checks(d);
    const order: Record<Tone, number> = { warn: 0, todo: 1, ok: 2 };
    const open = checks.filter((c) => c.tone !== "ok").length;
    checks.sort((x, y) => order[x.tone] - order[y.tone]);
    return html`
      ${pageHeader("Setup health", open ? `${open} ${open === 1 ? "thing needs" : "things need"} a look. Everything that makes the numbers in Insights more complete, in one place.`
        : "Everything is set up. The numbers in Insights use all the data and rules they can.")}
      <section class="m3-card">${cardHead("gauge", "Checks", html`<span class="m3-hint">${checks.length - open} of ${checks.length} in order</span>`)}
        <ul class="m3-list divided m3-health">${checks.map((c) => html`<li class="m3-list-item" data-check=${c.id}>
          <span class="m3-lead m3-health-${c.tone}" role="img" aria-label=${TONE_LABEL[c.tone]}>${icon(c.tone === "ok" ? "circle-check" : c.tone === "warn" ? "triangle-alert" : c.icon)}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${c.title} <span class="m3-health-tag m3-health-${c.tone}">${TONE_LABEL[c.tone]}</span></div>
            <div class="m3-list-supporting">${c.text}</div></div>
          ${c.fix ? html`<md-text-button href=${pathFor(c.fix.tab)} @click=${(e: MouseEvent) => this.fix(e, c)}>${c.fix.label}</md-text-button>` : html`<span></span>`}
        </li>`)}</ul>
        ${!this.pages && !this.pagesError ? html`<p class="m3-note">Counting the pages without a stage…</p>` : nothing}
      </section>`;
  }

  private fix(e: MouseEvent, c: Check) {
    if (!c.fix || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    c.fix.before?.();
    const anchor = c.fix.anchor;
    legacy()?.navigate(c.fix.tab, "all", "");
    if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ block: "start" }), 400);
    else window.scrollTo(0, 0);
  }
}
customElements.define("uxa-admin-home", UxaAdminHome);
