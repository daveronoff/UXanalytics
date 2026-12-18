// Journeys: a full-width layout. The journey map is wide by nature, so it gets the whole pane and
// scrolls sideways; the conversion numbers and the common stage sequences sit above and below it.
import { html, nothing } from "lit";
import "@material/web/button/filled-tonal-button.js";
import { journeyMap } from "./journey-map";
import { openPersonaShareDialog, sharePeriodFor, shareSubject } from "../components/persona-share-dialog";
import { LightView, cardHead, exportMenu, filterRow, h, icon, pageHeader, periodLine, raw, statRow, type Data } from "./ui";

export class UxaJourneys extends LightView {
  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), jr = d.journeys;
    const top = (jr.top_paths || [])[0];
    return html`
      ${pageHeader("Journeys", `${periodLine(d, false)}. Each column is a stage, from first contact to using the product and getting support.`, html`${shareSubject(d) ? html`<md-filled-tonal-button data-journey-brief @click=${() => openPersonaShareDialog(shareSubject(d)!, sharePeriodFor(d), "journey")}><span slot="icon">${icon("route", "", false)}</span>Journey brief</md-filled-tonal-button>
        <md-filled-tonal-button @click=${() => openPersonaShareDialog(shareSubject(d)!, sharePeriodFor(d))}><span slot="icon">${icon("share-2", "", false)}</span>Share brief</md-filled-tonal-button>` : nothing}${exportMenu(this, "journeys")}`, filterRow(this, "journeys"))}
      ${statRow([
        { icon: "target", label: "Key conversion rate", value: H.pct(jr.conversion_rate, 1), open: () => this.go("conversions"), hint: "See which goals it counts and how it is defined" },
        { icon: "repeat", label: "Median visits to convert", value: jr.median_sessions_to_convert || "–" },
        { icon: "clock", label: "Median days to convert", value: jr.median_days_to_convert || "–" },
      ])}
      <section class="m3-card m3-full-bleed">
        ${cardHead("route", "Journey map", html`<span class="m3-hint">Read a column top to bottom. “Next” can point to an earlier stage.</span>`)}
        ${journeyMap(d, this.scope, () => this.requestUpdate())}
      </section>
      <section class="m3-card">${cardHead("workflow", "Most common stage sequences")}
        ${(jr.top_paths || []).length ? html`<ul class="m3-list">${jr.top_paths.map((r: Data) => html`<li class="m3-list-item m3-path">
          <div class="m3-list-text"><div class="m3-chain">${r.path.replace(" ↺", "").split(" → ").map((st: string, i: number) => html`${i ? icon("arrow-right", "sm") : nothing}
            <span class="m3-assist">${icon(H.STAGE_ICON[st] || "circle", "sm")}${H.cap(st)}</span>`)}
            ${r.path.endsWith("↺") ? html`<span class="m3-assist plain" data-tip="These visitors went back and forth between the stages">${icon("repeat", "sm")} back and forth</span>` : nothing}</div></div>
          <div class="m3-progress wide" role="img" aria-label=${H.pct(r.share)}><span style="width:${Math.min(100, (100 * r.share) / (top.share || 1))}%"></span></div>
          <span class="m3-trailing">${H.pct(r.share)}</span></li>`)}</ul>`
          : html`<p class="m3-supporting">No sequence is shared by enough visitors.</p>`}
        <p class="m3-note">Stages each visitor reached across all their visits, in the order they first reached them. Only sequences shared by at least ${d.k_anonymity} visitors are shown.</p>
      </section>`;
  }
}
customElements.define("uxa-journeys", UxaJourneys);
