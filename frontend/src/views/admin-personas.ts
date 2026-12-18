// Studio › Personas & sedcards (editors and admins): the one home for everything that feeds the personas
// from the team's side. Your own persona cards (upload, template, view and edit, also when there are none yet),
// the inbox of hypotheses drafted for behaviour groups nothing explains (accept, draft again, remove an accepted
// one) and every public share link of the site, including the ones viewers made, with a way to revoke each.
// The upload, template and remove buttons keep the data-* hooks that frontend/src/state.ts answers (frontend/src/state.ts).
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import { legacy } from "../state";
import { openSedcardManager } from "../components/sedcard-manager";
import { LightView, cardHead, h, icon, pageHeader, raw, type Data } from "./ui";
import { fitExplainer, fitParts, fitPct, fitStrength } from "./fit";
import { failed, getJson, send } from "./settings-ui";

/** a button that opens the file input next to it */
const pick = (e: Event) => ((e.currentTarget as HTMLElement).parentElement!.querySelector("input[type=file]") as HTMLInputElement).click();

export class UxaAdminPersonas extends LightView {
  static properties = { ...LightView.properties, links: { state: true }, accepted: { state: true }, error: { state: true } };
  links: Data[] | null = null;
  accepted: Data[] | null = null;
  error = "";

  connectedCallback() { super.connectedCallback(); this.load(); }

  private async load() {
    try {
      const [l, a] = await Promise.all([getJson("/api/share-links"), getJson("/api/hypotheses/accepted")]);
      this.links = l.links; this.accepted = a.hypotheses; this.error = "";
    } catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  render() {
    const d = this.data;
    if (!d) return nothing;
    const drafts: Data[] = (d.personas as Data[]).filter((p) => p.draft);
    return html`
      ${pageHeader("Personas & sedcards", "Your own persona cards, the hypotheses drafted for groups nothing explains yet, and the public links to personas. Editors and admins can do all of it here.")}
      ${this.sedcards(d)}
      ${this.inbox(drafts)}
      ${this.shareLinks()}`;
  }

  // ---------------------------------------------------------------- sedcards
  private sedcards(d: Data) {
    const H = h(), u = legacy()!, cr = d.cards;
    const unmatched: Data[] = cr.unmatched || [];
    const suggested: Data[] = (cr.suggested_new || []).map((id: string) => H.persona(id)).filter(Boolean);
    const chip = (p: Data, extra = "") => html`<button class="m3-assist" data-scope=${p.id} style="--gc:${H.gc(p.group)}">${raw(u.avatar(p, 20))}${p.alias}${extra}</button>`;
    return html`<section class="m3-card" id="sedcards">
      ${cardHead("id-card", "Your persona sedcards", cr.uploaded ? html`<span class="m3-hint">${cr.uploaded} uploaded</span>` : nothing)}
      <p class="m3-body">Upload your team's persona cards as JSON or YAML, or write them here. Each card is matched to a behaviour group, every field is
        checked against the data, and you get concrete suggestions. Matched personas then carry your names and titles across the app.</p>
      <div class="m3-actions">
        <span class="m3-file"><md-filled-button @click=${pick}><span slot="icon">${icon("upload", "", false)}</span>Upload sedcards</md-filled-button>
          <input type="file" id="cards-file" accept=".json,.yaml,.yml,application/json" class="sr-only" tabindex="-1" aria-hidden="true"></span>
        <md-filled-tonal-button @click=${() => openSedcardManager({ edit: !cr.uploaded })}>
          <span slot="icon">${icon("pencil", "", false)}</span>${cr.uploaded ? "View & edit sedcards" : "Write the first sedcard"}</md-filled-tonal-button>
        <md-outlined-button data-download-template>Download the template</md-outlined-button>
        ${cr.uploaded ? html`<md-text-button data-remove-cards>Remove uploaded cards</md-text-button>` : nothing}
      </div>
      ${cr.uploaded ? html`<div class="m3-grid-2 m3-sedcard-result">
        <div><h3 class="m3-subhead">Matched to the data</h3>${cr.matched.length ? html`<ul class="m3-list dense">${cr.matched.map((m: Data) => { const p = H.persona(m.persona); return p ? html`<li class="m3-list-item">
            <span class="m3-lead tone-positive">${icon("circle-check")}</span><div class="m3-list-text"><div class="m3-fit-line">${chip(p)}<span class="m3-fit" title="Match score ${m.fit.toFixed(2)} on a 0 to 1 scale"><strong>${fitPct(m.fit)}</strong> ${fitStrength(m.fit)}</span></div>
            ${m.topic != null ? html`<div class="m3-list-supporting">${fitParts(m)}</div>` : nothing}</div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${p.alias}'s sedcard`} title="View or edit sedcard"
              @click=${() => openSedcardManager({ cardId: m.card_id })}>${icon("pencil")}</md-icon-button></li>` : nothing; })}</ul>`
          : html`<p class="m3-supporting">None.</p>`}</div>
        <div><h3 class="m3-subhead">Not found in the data</h3>${unmatched.length ? html`<ul class="m3-list dense">${unmatched.map((x) => html`<li class="m3-list-item">
            <span class="m3-lead tone-negative">${icon("circle-x")}</span><div class="m3-list-text"><div class="m3-list-headline wrap"><strong>${x.name}</strong>${x.title ? `, ${x.title}` : ""}</div>
            <div class="m3-list-supporting">No behaviour group fits (best match ${fitPct(x.best_fit)}, a card needs at least 30%). Check whether this persona uses the website at all.</div></div>
            <md-icon-button class="m3-trailing" aria-label=${`View or edit ${x.name}'s sedcard`} title="View or edit sedcard"
              @click=${() => openSedcardManager({ cardId: x.card_id })}>${icon("pencil")}</md-icon-button></li>`)}</ul>`
          : html`<p class="m3-supporting">Every card matches a group.</p>`}</div>
        <div class="m3-expanders m3-fit-help">${fitExplainer()}</div>
        ${suggested.length ? html`<div><h3 class="m3-subhead">Groups your cards don't describe yet</h3>
          <div class="m3-chips-inline">${suggested.map((p) => chip(p, `, ${p.title}, ${H.pct(p.share)}`))}</div>
          <p class="m3-note">Consider writing new sedcards for these groups.</p></div>` : nothing}
      </div>` : html`<p class="m3-note">No sedcards yet, so the personas are drafted from behaviour alone and named by the analysis.</p>`}
    </section>`;
  }

  // ---------------------------------------------------------------- hypothesis inbox
  private async act(fn: () => Promise<unknown>, busy: string, done: string, title: string) {
    try { await fn(); await legacy()?.refresh(busy); await this.load(); window.uxaUI?.snackbar(done); }
    catch (e) { failed(title, e); }
  }

  private inbox(drafts: Data[]) {
    const H = h(), acc = this.accepted || [];
    return html`<section class="m3-card" id="hypotheses">
      ${cardHead("list-checks", "Hypothesis inbox", drafts.length ? html`<span class="m3-hint">${drafts.length} to review</span>` : nothing)}
      <p class="m3-body">Behaviour groups that none of your hypotheses explains get a drafted hypothesis. Accept it to test it against the data from now on,
        or draft it again. A draft stays low confidence until you have checked it with people.</p>
      ${drafts.length ? html`<ul class="m3-list divided">${drafts.map((p) => { const dr = p.draft; return html`<li class="m3-list-item" data-draft=${p.id}>
        <span class="m3-lead tone-neutral">${icon("sparkles")}</span>
        <div class="m3-list-text"><div class="m3-list-headline wrap">${dr.alias}, ${dr.title} <span class="m3-hint">drafted by ${dr.drafted_by} for ${p.alias}, ${H.pct(p.share)} of visitors</span></div>
          <div class="m3-list-supporting">${dr.summary || ""}</div>
          ${dr.rationale ? html`<div class="m3-list-supporting">Why: ${dr.rationale}</div>` : nothing}
          ${dr.uncertainties ? html`<div class="m3-list-supporting">What could make this wrong: ${dr.uncertainties}</div>` : nothing}</div>
        <span class="m3-row-actions m3-row-labelled">
          <md-filled-tonal-button aria-label=${`Accept ${dr.alias} as a hypothesis`} @click=${() => this.act(() => send("POST", `/api/drafts/${encodeURIComponent(p.id)}/accept`),
            "Adding the draft to your hypotheses and testing it against the data…", `${dr.alias} added to your hypotheses`, "Could not accept the draft")}>Accept</md-filled-tonal-button>
          <md-text-button aria-label=${`Draft ${dr.alias} again`} @click=${() => this.act(() => send("POST", `/api/drafts/${encodeURIComponent(p.id)}/redraft`),
            "Drafting again…", "New draft ready", "Could not draft again")}>Draft again</md-text-button>
          <md-text-button aria-label=${`Open ${p.alias}`} @click=${() => this.go("personas", p.id)}>Open persona</md-text-button></span></li>`; })}</ul>`
        : html`<p class="m3-supporting">Nothing to review: every behaviour group is explained by a hypothesis.</p>`}
      ${acc.length ? html`<h3 class="m3-subhead">Accepted drafts</h3><ul class="m3-list dense">${acc.map((x) => html`<li class="m3-list-item">
        <span class="m3-lead tone-positive">${icon("circle-check")}</span>
        <div class="m3-list-text"><div class="m3-list-headline">${x.alias}, ${x.title}</div><div class="m3-list-supporting">Accepted ${x.accepted_on || ""}. ${x.origin || ""}</div></div>
        <md-text-button class="m3-trailing" aria-label=${`Remove ${x.alias} from the hypotheses`} data-remove-hyp=${x.id}><span slot="icon">${icon("delete")}</span>Remove</md-text-button></li>`)}</ul>` : nothing}
    </section>`;
  }

  // ---------------------------------------------------------------- share links
  private async revoke(l: Data) {
    if (!(await window.uxaUI?.confirm({ icon: "delete", title: "Revoke this link?", text: "Anyone who has the link can no longer open it. This can't be undone.", confirm: "Revoke" }))) return;
    try {
      await send("DELETE", `/api/personas/${encodeURIComponent(l.persona_id)}/share-links/${encodeURIComponent(l.token)}`);
      await this.load(); window.uxaUI?.snackbar("Link revoked");
    } catch (e) { failed("Could not revoke the link", e); }
  }

  private shareLinks() {
    const H = h(), links = this.links;
    const period = (l: Data) => l.period || (l.from || l.to ? `${l.from || "…"} to ${l.to || "…"}` : "Current period");
    return html`<section class="m3-card" id="share-links">
      ${cardHead("link", "Public share links", links ? html`<span class="m3-hint">${links.length} active</span>` : nothing)}
      <p class="m3-body">Everyone with a link can read that persona, without signing in. Viewers can make links too; editors and admins see and revoke all of them.</p>
      ${this.error ? html`<p class="m3-banner error">${icon("circle-alert")} ${this.error} <md-text-button @click=${() => this.load()}>Try again</md-text-button></p>`
        : !links ? html`<p class="m3-supporting">Loading…</p>`
        : !links.length ? html`<p class="m3-supporting">No persona is shared by link. Use “Share brief” on a persona page to make one.</p>`
        : html`<ul class="m3-list divided">${links.map((l) => html`<li class="m3-list-item" data-token=${l.token}>
          <span class="m3-lead">${icon("link")}</span>
          <div class="m3-list-text"><div class="m3-list-headline wrap">${l.persona_alias || l.persona_id}
            <span class="m3-hint">${l.kind === "journey" ? "Journey brief" : "Persona brief"} · ${period(l)}</span></div>
            <div class="m3-list-supporting">Made by ${l.created_by || "unknown"}${l.created_at ? `, ${H.fmtDate(l.created_at.slice(0, 10))}` : ""}.${l.expires_at ? ` Expires ${H.fmtDate(l.expires_at)}.` : ""}
              <a class="m3-link" href=${l.url} target="_blank" rel="noopener">Open the link</a></div></div>
          <md-text-button class="m3-trailing" aria-label=${`Revoke the link to ${l.persona_alias || l.persona_id}`} @click=${() => this.revoke(l)}><span slot="icon">${icon("delete")}</span>Revoke</md-text-button>
        </li>`)}</ul>`}
    </section>`;
  }
}
customElements.define("uxa-admin-personas", UxaAdminPersonas);
