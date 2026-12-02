// Key conversions (/conversions): what the "Key conversion rate" on Overview and Trends means, which
// goals make it up, how often each was reached, and which tasks they complete. Opened from the rate.
import { html, nothing } from "lit";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import { LightView, cardHead, filterRow, h, icon, pageHeader, raw, statRow, type Data } from "./ui";
import { getJson } from "./settings-ui";

export class UxaConversions extends LightView {
  static properties = { ...LightView.properties, tasks: { state: true } };
  tasks: Data[] = [];

  connectedCallback() {
    super.connectedCallback();
    getJson("/api/settings/tasks").then((t) => { this.tasks = t.tasks; }).catch(() => { this.tasks = []; });
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), per = d.trends.periods, c = per.current || {}, w = d.trends.weeks;
    const goals: Data[] = c.goals || [];
    const reached = goals.filter((g) => g.visitors);
    const pageGoals = goals.filter((g) => g.kind === "page").length;
    return html`
      <md-text-button class="m3-back" @click=${() => this.go("overview")}><span slot="icon">${icon("arrow-back")}</span>Overview</md-text-button>
      ${pageHeader("Key conversion rate", `Last ${per.days || 30} days compared with the ${per.days || 30} days before`, undefined, filterRow(this, "conversions"))}
      ${statRow([
        { icon: "target", label: "Key conversion rate", value: H.pct(c.conversion_rate, 1) },
        { icon: "users", label: `Visitors, last ${per.days || 30} days`, value: H.num(c.visitors) },
        { icon: "flag", label: "Goals reached at least once", value: `${reached.length} of ${goals.length}` },
      ])}
      <section class="m3-card">
        ${cardHead("info", "How it's defined")}
        <p class="m3-body-large">The share of visitors who reached <strong>at least one goal</strong> in any of their visits during the period.</p>
        <ul class="m3-rules-explained">
          <li><strong>Goals</strong> are set in Setup › Goals. A goal is either a page, such as a thank-you or order confirmation page,
            or a conversion event from your analytics, such as <code>purchase</code> in Google Analytics.</li>
          <li><strong>Mouseflow</strong> sends no conversion events. With Mouseflow data alone, only page goals count${pageGoals ? "" : html`, and <strong>no page goal is set yet</strong>, so the rate stays at 0%`}.</li>
          <li>Each visitor counts once, however many goals they reach. A visitor who reaches several goals appears in each goal below, so the goals can add up to more than the rate.</li>
          <li>The weekly chart uses the same rule per week: visitors that week who reached a goal ÷ visitors that week.</li>
        </ul>
        <div class="m3-actions"><md-outlined-button @click=${() => this.go("goals")}><span slot="icon">${icon("settings")}</span>Change the goals</md-outlined-button></div>
      </section>
      ${c.visitors && !reached.length ? html`<section class="m3-card m3-banner">${icon("circle-alert")}<p>No visitor reached a goal in this period.
        Check that the page goals match your confirmation pages, for example by testing an address in Page mapping.</p>
        <md-text-button @click=${() => this.go("page-mapping")}>Test an address</md-text-button></section>` : nothing}
      <section class="m3-card">
        ${cardHead("flag", "Goals that make up the rate")}
        ${goals.length ? html`<div class="m3-cols-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Share of visitors</span></div>
        <ul class="m3-list divided">${goals.map((g) => {
          const used = this.tasks.filter((t) => (t.success_goals || []).includes(g.goal) || (t.success_events || []).includes(`conversion:${g.goal}`));
          return html`<li class="m3-list-item m3-goal-row">
            <span class="m3-lead">${icon(g.kind === "page" ? "file-check" : "target")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${g.goal}</div>
              <div class="m3-list-supporting">${g.kind === "page" ? html`Page goal: address matches <code>${g.pattern}</code>` : html`Conversion event <code>${g.goal}</code>`}</div>
              ${used.length ? html`<div class="m3-chips-inline">${used.map((t) => html`<a class="m3-link m3-assist plain" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${icon("list-checks", "sm")}Completes “${t.label}”</a>`)}</div>` : nothing}
            </div>
            <span class="m3-metric" data-label="Visitors">${g.visitors == null ? `<${d.k_anonymity}` : H.num(g.visitors)}</span>
            <span class="m3-metric m3-share" data-label="Share">${g.share == null ? "–" : html`<span class="m3-mini-bar"><span style="width:${Math.min(100, (g.share / Math.max(0.0001, ...goals.map((x) => x.share || 0))) * 100)}%"></span></span>${H.pct(g.share, 1)}`}</span>
          </li>`;
        })}</ul>` : html`<p class="m3-supporting">No goals are set. Add page goals or events in Setup › Goals.</p>`}
        <p class="m3-note">Goals reached by fewer than ${d.k_anonymity} visitors show no exact number.</p>
      </section>
      <section class="m3-card">${cardHead("chart-line", "Per week")}${raw(H.lineChart({ weeks: w, annotations: d.trends.annotations, title: "Conversion rate per week",
        series: [{ name: "Conversion rate", values: w.map((x: Data) => x.conversion_rate), color: "var(--series-1)" }], fmt: (v: number) => H.pct(v) }))}</section>`;
  }
}
customElements.define("uxa-conversions", UxaConversions);
