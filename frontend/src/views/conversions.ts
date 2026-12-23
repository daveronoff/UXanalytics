// Key conversions: what the "Key conversion rate" means, which goals make it up, how often each was
// reached, and which tasks they complete. Shown in the side sheet (components/conversion-sheet.ts) that
// opens from the rate on Overview, Journeys, Traffic and Trends.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { cardHead, h, icon, raw, statRow, type Data } from "./ui";
import { legacy } from "../state";
import { eventWords } from "./catalog";

/** the sheet's content; `go` leaves for another view (the sheet closes first) */
export function conversionBody(d: Data, go: (tab: string) => void) {
  {
    const H = h(), per = d.trends.periods, c = per.current || {}, w = d.trends.weeks;
    const goals: Data[] = c.goals || [];
    const reached = goals.filter((g) => g.visitors);
    const pageGoals = goals.filter((g) => g.kind !== "event").length;
    const canEdit = !!legacy()?.can("editor");
    return html`
      ${statRow([
        { icon: "target", label: "Key conversion rate", value: H.pct(c.conversion_rate, 1) },
        { icon: "users", label: "Visitors", value: H.num(c.visitors) },
        { icon: "flag", label: "Key conversions reached", value: `${reached.length} of ${goals.length}` },
      ])}
      <section class="m3-card">
        ${cardHead("info", "How it's defined")}
        <p class="m3-body-large">The share of visitors who reached <strong>at least one key conversion</strong> in any of their visits during the period.</p>
        <ul class="m3-rules-explained">
          <li><strong>Key conversions</strong> are the goals your team marked as such in Studio › Goals. A goal is reached by a page, such as an order confirmation,
            by an event from your analytics, such as <code>purchase</code> in Google Analytics, or by either of them.</li>
          <li><strong>Mouseflow</strong> sends no conversion events. With Mouseflow data alone, only goals with a page count${pageGoals ? "" : html`, and <strong>no key conversion has a page yet</strong>, so the rate stays at 0%`}.</li>
          <li>Each visitor counts once, however many goals they reach. A visitor who reaches several goals appears in each goal below, so the goals can add up to more than the rate.</li>
          <li>The weekly chart uses the same rule per week: visitors that week who reached a goal ÷ visitors that week.</li>
        </ul>
      </section>
      ${c.visitors && !reached.length ? html`<section class="m3-card m3-banner">${icon("circle-alert")}<p>No visitor reached a goal in this period.${canEdit ? " Check that the page goals match your confirmation pages, for example by testing an address in Page mapping." : ""}</p>
        ${canEdit ? html`<md-text-button @click=${() => go("page-mapping")}>Test an address</md-text-button>` : nothing}</section>` : nothing}
      <section class="m3-card">
        ${cardHead("flag", "Key conversions that make up the rate")}
        ${goals.length ? html`<div class="m3-cols-head" aria-hidden="true"><span>Goal</span><span>Visitors</span><span>Share of visitors</span></div>
        <ul class="m3-list divided">${goals.map((g) => {
          const used: Data[] = g.completes_tasks || [];
          return html`<li class="m3-list-item m3-goal-row">
            <span class="m3-lead">${icon(g.kind === "event" ? "target" : "file-check")}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${g.goal}</div>
              <div class="m3-list-supporting">Reached by ${[...(g.pages as string[]).map((p) => html`a page matching <code>${p}</code>`), ...(g.events as string[]).map(eventWords)].map((w, i) => html`${i ? " or " : ""}${w}`)}</div>
              ${used.length ? html`<div class="m3-chips-inline">${used.map((t) => html`<a class="m3-link m3-assist plain" href=${`/jobs/${t.id}`} data-tab-link="jobs" data-item=${t.id}>${icon("list-checks", "sm")}Completes “${t.label}”</a>`)}</div>` : nothing}
            </div>
            <span class="m3-metric" data-label="Visitors">${g.visitors == null ? `<${d.k_anonymity}` : H.num(g.visitors)}</span>
            <span class="m3-metric m3-share" data-label="Share">${g.share == null ? "–" : html`<span class="m3-mini-bar"><span style="width:${Math.min(100, (g.share / Math.max(0.0001, ...goals.map((x) => x.share || 0))) * 100)}%"></span></span>${H.pct(g.share, 1)}`}</span>
          </li>`;
        })}</ul>` : html`<p class="m3-supporting">No key conversions are set.${canEdit ? " Choose them in Studio › Goals." : ""}</p>`}
        <p class="m3-note">Goals reached by fewer than ${d.k_anonymity} visitors show no exact number.</p>
      </section>
      <section class="m3-card">${cardHead("chart-line", "Per week")}${raw(H.lineChart({ weeks: w, annotations: d.trends.annotations, title: "Conversion rate per week",
        series: [{ name: "Conversion rate", values: w.map((x: Data) => x.conversion_rate), color: "var(--series-1)" }], fmt: (v: number) => H.pct(v) }))}</section>`;
  }
}
