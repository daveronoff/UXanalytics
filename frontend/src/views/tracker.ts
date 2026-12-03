// Setup › Issue tracker (admins): where "Create issue" on the Backlog opens a pre-filled issue. The app
// stores no token: the browser opens the tracker's own create form, signed in as the person who clicked.
import { html, nothing } from "lit";
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import "@material/web/radio/radio.js";
import "@material/web/textfield/outlined-text-field.js";
import { LightView, cardHead, icon, pageHeader, type Data } from "./ui";
import { failed, getJson } from "./settings-ui";

const TOOLS: { id: string; label: string }[] = [{ id: "", label: "None" }, { id: "jira", label: "Jira" }, { id: "azure", label: "Azure DevOps" }];

export class UxaTracker extends LightView {
  static properties = { ...LightView.properties, saved: { state: true }, draft: { state: true }, saving: { state: true } };
  saved: Data = null;
  draft: Data = null;
  saving = false;

  connectedCallback() {
    super.connectedCallback();
    getJson("/api/settings/tracker").then((t) => { this.saved = t; this.draft = { tool: "", url: "", project: "", issue_type: "", ...t }; })
      .catch((e) => failed("Could not load the issue tracker", e));
  }

  private async save() {
    this.saving = true;
    try {
      const r = await fetch("/api/settings/tracker", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(this.draft) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.detail || `Something went wrong on the server (${r.status}). Try again`);
      this.saved = body; this.draft = { tool: "", url: "", project: "", issue_type: "", ...body };
      window.uxaUI?.snackbar(body.tool ? "Saved. “Create issue” on the Backlog now opens your tracker." : "Saved. No tracker connected.");
    } catch (e) { failed("Could not save the issue tracker", e); } finally { this.saving = false; }
  }

  render() {
    const d = this.draft;
    const set = (patch: Data) => { this.draft = { ...this.draft, ...patch }; };
    const v = (e: Event) => (e.target as HTMLInputElement).value;
    return html`
      ${pageHeader("Issue tracker", "Where “Create issue” on the Backlog opens a pre-filled issue with the evidence. Nothing is sent from the server and no password or token is stored: the issue opens in the browser, signed in as whoever clicks.")}
      ${!d ? html`<p class="m3-supporting">Loading…</p>` : html`<section class="m3-card">${cardHead("bug", "Tracker")}
        <form class="m3-tracker-form" @submit=${(e: Event) => { e.preventDefault(); this.save(); }}>
          <div role="radiogroup" aria-label="Tracker" class="m3-radio-row">${TOOLS.map((t) => html`<label class="m3-check">
            <md-radio name="tool" value=${t.id} ?checked=${d.tool === t.id} @change=${() => set({ tool: t.id })}></md-radio>${t.label}</label>`)}</div>
          ${d.tool === "jira" ? html`
            <md-outlined-text-field label="Jira address" placeholder="https://yourcompany.atlassian.net" .value=${d.url} @input=${(e: Event) => set({ url: v(e) })}></md-outlined-text-field>
            <md-outlined-text-field label="Project ID" .value=${d.project} @input=${(e: Event) => set({ project: v(e) })}
              supporting-text="A number. In Jira: Project settings › Details, the number after pid= in the address."></md-outlined-text-field>
            <md-outlined-text-field label="Issue type ID" .value=${d.issue_type} @input=${(e: Event) => set({ issue_type: v(e) })}
              supporting-text="A number, such as the ID of Bug or Story. In Jira: Settings › Issues › Issue types, open one and read the id in the address."></md-outlined-text-field>`
          : d.tool === "azure" ? html`
            <md-outlined-text-field label="Azure DevOps address" placeholder="https://dev.azure.com/yourorg" .value=${d.url} @input=${(e: Event) => set({ url: v(e) })}></md-outlined-text-field>
            <md-outlined-text-field label="Project" .value=${d.project} @input=${(e: Event) => set({ project: v(e) })} supporting-text="The project's name as it appears in the address."></md-outlined-text-field>
            <md-outlined-text-field label="Work item type" .value=${d.issue_type} placeholder="Bug" @input=${(e: Event) => set({ issue_type: v(e) })}
              supporting-text="Bug, User Story, Product Backlog Item or Task, as your process names it."></md-outlined-text-field>`
          : html`<p class="m3-supporting">${icon("info", "sm")} Without a tracker, the Backlog offers “Copy as issue text” to paste into any tool.</p>`}
          <div class="m3-actions start"><md-filled-button type="submit" ?disabled=${this.saving}>Save</md-filled-button></div>
        </form></section>`}
      ${this.saved?.tool ? html`<p class="m3-note">Connected: ${this.saved.tool === "jira" ? "Jira" : "Azure DevOps"} at ${this.saved.url}.</p>` : nothing}`;
  }
}
customElements.define("uxa-tracker", UxaTracker);
