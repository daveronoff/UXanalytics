// Privacy and compliance: a warning banner when the development secret is in use, connected stat cards
// for what happened at ingest, the safeguards as a list, and the hidden breakdown cells by dimension.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import { LightView, cardHead, h, icon, pageHeader, raw, siteWideRow, statRow, type Data } from "./ui";
import { legacy } from "../legacy";

export class UxaPrivacy extends LightView {
  render() {
    const d = this.data;
    if (!d) return nothing;
    const H = h(), p = d.privacy, ing = p.ingest;
    const safeguards: [string, string, string][] = [
      ["circle-check", "Consent gate", "Visits without analytics consent are discarded before storage."],
      ["lock", "Keyed pseudonyms", `HMAC-SHA256, rotated ${p.pseudonym_rotation}.`],
      ["globe", "No IP addresses", "None from Google Analytics. With company lookup, IPs are truncated and discarded after the lookup."],
      ["link", "Clean URLs", "Reduced to an allow-list of query parameters; e-mails, phone numbers, IBANs and IDs scrubbed."],
      ["users", `k-anonymity, k = ${p.k_anonymity}`, "On every breakdown; no individual-level views."],
      ["ban", "No special-category data", "Nothing under Art. 9 is inferred. Age and gender only as Google's aggregates or estimates from them."],
      ["type", "Local fonts", "Fonts are served by this app, not loaded from Google."],
      ["calendar", `Retention: ${p.retention_days} days`, "Enforced on every sync."],
      ["file-text", "Data-subject rights", "Export and erasure via /api/dsar/*; all actions audit-logged."],
    ];
    const hidden = Object.entries(p.suppressed_by_dimension as Record<string, number>).map(([k, v]) => ({ label: k.replace(/_/g, " "), visitors: v }))
      .sort((a, b) => b.visitors - a.visitors).slice(0, 10);
    return html`
      ${pageHeader("Privacy and compliance", "How visits are filtered, pseudonymised and aggregated before anything is shown.", undefined, siteWideRow(this, "privacy", undefined, false))}
      ${p.using_dev_secret && legacy()?.can("admin") ? html`<section class="m3-card m3-banner error">${icon("triangle-alert")}<p><strong>Development secret in use.</strong>
        Set <code>UXA_PSEUDONYM_SECRET</code> before processing real data.</p></section>` : nothing}
      ${statRow([
        { icon: "download", label: "Visits received", value: H.num(ing.received) },
        { icon: "ban", label: "Dropped: no consent", value: H.num(ing.dropped_no_consent) },
        { icon: "lock", label: "Stored, pseudonymised", value: H.num(ing.stored) },
        { icon: "eye", label: "Breakdown cells hidden", value: H.num(p.cells_suppressed) },
      ])}
      <div class="m3-grid-2">
        <section class="m3-card">${cardHead("shield-check", "Safeguards active")}
          <ul class="m3-list divided">${safeguards.map(([i, t, s]) => html`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${icon(i)}</span>
            <div class="m3-list-text"><div class="m3-list-headline">${t}</div><div class="m3-list-supporting">${s}</div></div><span></span></li>`)}</ul>
          <div class="m3-actions"><md-text-button href="/api/privacy/ropa" target="_blank"><span slot="icon">${icon("file-text")}</span>Open the record of processing (JSON)</md-text-button></div>
        </section>
        <section class="m3-card">${cardHead("eye", "Hidden cells by dimension", html`<span class="m3-hint">Fewer than ${p.k_anonymity} visitors</span>`)}
          ${raw(H.bars(hidden))}
          <p class="m3-note">Connected sources: ${p.sources.map((s: string) => H.connectorName(s)).join(", ")}.</p></section>
      </div>`;
  }
}
customElements.define("uxa-privacy", UxaPrivacy);
