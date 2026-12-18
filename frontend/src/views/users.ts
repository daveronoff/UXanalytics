// Setup › Users (admins only): who can sign in, with which role. Add an account with a first password
// (the person changes it after signing in), change a role, set a new password, turn an account off or
// remove it. The server keeps at least one active admin and never lets admins remove their own rights.
import { html, nothing } from "lit";
import "@material/web/button/text-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/iconbutton/icon-button.js";
import { legacy } from "../legacy";
import { LightView, cardHead, h, icon, pageHeader, type Data } from "./ui";
import { failed, getJson, guard, send, val } from "./settings-ui";

const ROLE_LABEL: Record<string, string> = { viewer: "Viewer", editor: "Editor", admin: "Admin" };
type SiteMap = Record<string, string> | null;

/** Which sites an account may open: all of them, or some, each with a role up to the account's own. */
function siteAccess(sites: Data[], value: SiteMap, role: string, onChange: (v: SiteMap) => void) {
  if (role === "admin") return html`<p class="m3-note m3-site-access">Admins always have every site.</p>`;
  const some = value !== null, roles = role === "editor" ? ["viewer", "editor"] : ["viewer"];
  const toggle = (id: string, on: boolean) => { const v = { ...(value || {}) }; if (on) v[id] = role; else delete v[id]; onChange(v); };
  return html`<fieldset class="m3-site-access"><legend>Sites</legend>
    <label class="m3-pick"><input type="radio" .checked=${!some} @change=${() => onChange(null)}> Every site, as ${ROLE_LABEL[role].toLowerCase()}</label>
    <label class="m3-pick"><input type="radio" .checked=${some} @change=${() => onChange(value || {})}> Only these sites</label>
    ${some ? html`<ul class="m3-site-picks">${sites.map((s) => html`<li>
      <label class="m3-pick"><input type="checkbox" .checked=${!!value![s.id]} @change=${(e: Event) => toggle(s.id, (e.target as HTMLInputElement).checked)}> ${s.name}</label>
      ${value![s.id] && roles.length > 1 ? html`<label class="m3-field bare"><span class="sr-only">Role on ${s.name}</span>
        <select @change=${(e: Event) => onChange({ ...value, [s.id]: val(e) })}>${roles.map((r) => html`<option value=${r} ?selected=${value![s.id] === r}>${ROLE_LABEL[r]}</option>`)}</select></label>` : nothing}
    </li>`)}</ul>` : nothing}
  </fieldset>`;
}

function siteSummary(sites: Data[], u: Data): string {
  if (sites.length < 2) return "";
  if (u.role === "admin" || !u.sites) return "every site";
  const name = (id: string) => sites.find((s) => s.id === id)?.name || id;
  return Object.entries(u.sites as Record<string, string>).map(([id, r]) => `${name(id)} (${ROLE_LABEL[r].toLowerCase()})`).join(", ");
}

export class UxaUsers extends LightView {
  static properties = { ...LightView.properties, list: { state: true }, error: { state: true }, adding: { state: true }, reset: { state: true }, access: { state: true } };
  list: Data = null;
  error = "";
  adding: Data = null;
  reset: string | null = null;
  /** the account whose sites are being chosen, with the choice so far */
  access: { id: string; sites: SiteMap } | null = null;

  private release?: () => void;
  private shown = new Set<string>();
  connectedCallback() { super.connectedCallback(); this.release = guard(this); this.load(); }
  disconnectedCallback() { super.disconnectedCallback(); this.release?.(); }
  /** a half-filled new account or a typed password is not saved yet */
  get hasChanges() {
    const a = this.adding, typed = (this.querySelector(".m3-inline-form input") as HTMLInputElement | null)?.value;
    return !!(a && (a.email || a.name || a.password)) || !!typed;
  }
  private async load() {
    try { this.list = await getJson("/api/users"); this.error = ""; }
    catch (e) { this.error = e instanceof Error ? e.message : String(e); }
  }

  private async act(fn: () => Promise<unknown>, done: string, title: string): Promise<boolean> {
    try { await fn(); await this.load(); window.uxaUI?.snackbar(done); return true; } catch (e) { failed(title, e); return false; }
  }

  /** a password box that is hidden until "Show" is pressed */
  private pwField(label: string, value: string | undefined, onInput: ((v: string) => void) | undefined, id: string, grow = false) {
    const shown = this.shown.has(id);
    return html`<div class="m3-field ${grow ? "grow" : ""}"><label for=${id}>${label}</label>
      <span class="m3-pw"><input id=${id} type=${shown ? "text" : "password"} required minlength="10" autocomplete="new-password" spellcheck="false"
        .value=${value ?? ""} @input=${onInput ? (e: Event) => onInput(val(e)) : nothing}>
      <md-text-button type="button" aria-pressed=${shown ? "true" : "false"} aria-label=${shown ? "Hide the password" : "Show the password"}
        @click=${() => { if (shown) this.shown.delete(id); else this.shown.add(id); this.requestUpdate(); }}>${shown ? "Hide" : "Show"}</md-text-button></span></div>`;
  }

  private addForm() {
    const a = this.adding;
    const set = (patch: Data) => { this.adding = { ...this.adding, ...patch }; };
    return html`<form class="m3-user-form" @submit=${(e: Event) => { e.preventDefault();
        this.act(() => send("POST", "/api/users", a), `${a.email} can sign in now`, "Could not add the account").then((ok) => { if (ok) this.adding = null; }); }}>
      <label class="m3-field"><span>E-mail address</span><input type="email" required autocomplete="off" .value=${a.email} @input=${(e: Event) => set({ email: val(e) })}></label>
      <label class="m3-field"><span>Name</span><input .value=${a.name} autocomplete="off" @input=${(e: Event) => set({ name: val(e) })}></label>
      <label class="m3-field"><span>Role</span><select .value=${a.role} @change=${(e: Event) => set({ role: val(e) })}>
        ${Object.entries(ROLE_LABEL).map(([k, l]) => html`<option value=${k} ?selected=${a.role === k}>${l}</option>`)}</select></label>
      ${this.pwField("First password, at least 10 characters", a.password, (v) => set({ password: v }), "new-password-add")}
      ${(this.list?.sites || []).length > 1 ? siteAccess(this.list.sites, a.sites ?? null, a.role, (v) => set({ sites: v })) : nothing}
      <p class="m3-note">Send the password to the person yourself, for example in person or by phone. They can change it in the account menu after signing in.</p>
      <div class="m3-actions"><md-text-button type="button" @click=${() => { this.adding = null; }}>Cancel</md-text-button>
        <md-filled-tonal-button type="submit">Add account</md-filled-tonal-button></div>
    </form>`;
  }

  private user(u: Data, me: Data, boot: string | null) {
    const H = h(), self = me?.id === u.id;
    const change = (patch: Data, done: string) => this.act(() => send("PATCH", `/api/users/${u.id}`, patch), done, "Could not change the account");
    return html`<li class="m3-list-item m3-user-row ${u.active ? "" : "off"}">
      <span class="m3-lead"><span class="m3-initial" aria-hidden="true">${(u.name || u.email)[0].toUpperCase()}</span></span>
      <div class="m3-list-text"><div class="m3-list-headline">${u.name}${self ? " (you)" : ""}${u.active ? "" : ", turned off"}</div>
        <div class="m3-list-supporting">${u.email}${u.email === boot ? ", set on the server" : ""} · ${u.last_login ? `last signed in ${H.fmtDateTime(u.last_login)}` : "never signed in"}${
          siteSummary(this.list.sites || [], u) ? html`<br>Sites: ${siteSummary(this.list.sites, u)}` : nothing}</div>
        ${this.access?.id === u.id ? html`<form class="m3-access-form" @submit=${(e: Event) => { e.preventDefault();
            const v = this.access!.sites;
            change(v === null ? { all_sites: true } : { sites: v }, `Sites changed for ${u.email}`).then((ok) => { if (ok) this.access = null; }); }}>
          ${siteAccess(this.list.sites, this.access!.sites, u.role, (v) => { this.access = { id: u.id, sites: v }; })}
          <div class="m3-actions"><md-text-button type="button" @click=${() => { this.access = null; }}>Cancel</md-text-button>
            <md-filled-tonal-button type="submit">Save sites</md-filled-tonal-button></div></form>` : nothing}
        ${this.reset === u.id ? html`<form class="m3-inline-form" @submit=${(e: Event) => { e.preventDefault();
            const pw = (e.target as HTMLFormElement).querySelector("input")!.value;
            change({ password: pw }, `New password set for ${u.email}`).then((ok) => { if (ok) this.reset = null; }); }}>
          ${this.pwField("New password, at least 10 characters", undefined, undefined, `new-password-${u.id}`, true)}
          <md-text-button type="button" @click=${() => { this.reset = null; }}>Cancel</md-text-button>
          <md-filled-tonal-button type="submit">Set password</md-filled-tonal-button></form>` : nothing}
      </div>
      <label class="m3-field bare m3-role-pick"><span class="sr-only">Role of ${u.email}</span>
        <select ?disabled=${self} @change=${(e: Event) => change({ role: val(e) }, `${u.email} is now ${ROLE_LABEL[val(e)].toLowerCase()}`)}>
          ${Object.entries(ROLE_LABEL).map(([k, l]) => html`<option value=${k} ?selected=${u.role === k}>${l}</option>`)}</select></label>
      <span class="m3-row-actions m3-row-labelled">
        ${(this.list.sites || []).length > 1 && u.role !== "admin" ? html`<md-text-button aria-label=${`Choose the sites ${u.email} can open`}
          @click=${() => { this.access = { id: u.id, sites: u.sites ?? null }; }}><span slot="icon">${icon("web")}</span>Sites</md-text-button>` : nothing}
        <md-text-button aria-label=${`Set a new password for ${u.email}`} @click=${() => { this.reset = u.id; }}><span slot="icon">${icon("key")}</span>New password</md-text-button>
        ${self ? nothing : html`<md-text-button aria-label=${u.active ? `Turn off ${u.email}` : `Turn on ${u.email}`}
          @click=${() => change({ active: !u.active }, u.active ? `${u.email} can't sign in any more` : `${u.email} can sign in again`)}><span slot="icon">${icon(u.active ? "ban" : "check")}</span>${u.active ? "Turn off" : "Turn on"}</md-text-button>
        <md-text-button aria-label=${`Remove ${u.email}`} @click=${async () => {
          if (!(await window.uxaUI?.confirm({ icon: "delete", title: `Remove ${u.email}?`, text: "The account is deleted and signed out everywhere. What it changed stays.", confirm: "Remove" }))) return;
          this.act(() => send("DELETE", `/api/users/${u.id}`), `${u.email} removed`, "Could not remove the account"); }}><span slot="icon">${icon("delete")}</span>Remove</md-text-button>`}
      </span>
    </li>`;
  }

  /** Hosts without a volume rebuild the database on every deploy. The accounts can then live in the
   *  server variable UXA_USERS: copy them here and paste them into the host's variables. */
  private keepCard(l: Data) {
    const ok = l.env_up_to_date;
    return html`<section class="m3-card m3-banner">${icon(ok ? "info" : "circle-alert")}
      <p>${ok
        ? html`<strong>Accounts are kept in the server variable <code>UXA_USERS</code>.</strong> After you add or change an account, copy them again
            and replace the variable's value, or the change is lost at the next deploy.`
        : html`<strong>Copy the accounts to the server, or they are lost at the next deploy.</strong> This server has no permanent storage, so
            its database is rebuilt on every deploy. Copy the accounts, then in Railway open the service's <strong>Variables</strong>,
            add <code>UXA_USERS</code> and paste the value. Do it again after each change here. Passwords are copied only as
            scrypt hashes. With a volume attached to the service, nothing needs to be copied.`}</p>
        <md-filled-tonal-button @click=${() => this.copyEnv()}><span slot="icon">${icon("key")}</span>Copy accounts</md-filled-tonal-button>
    </section>`;
  }

  private async copyEnv() {
    try {
      const { value } = await getJson("/api/users/env");
      await navigator.clipboard.writeText(value);
      window.uxaUI?.snackbar("Copied. Paste it as the value of UXA_USERS in Railway.");
    } catch (e) { failed("Could not copy the accounts", e); }
  }

  render() {
    const head = pageHeader("Users", "Who can sign in, and what each role may do.");
    if (this.error) return html`${head}<section class="m3-card m3-banner error">${icon("circle-alert")}<p>${this.error}</p>
      <md-text-button @click=${() => this.load()}>Try again</md-text-button></section>`;
    const l = this.list, me = legacy()?.me();
    if (!l) return html`${head}<p class="m3-supporting">Loading…</p>`;
    if (!me?.enabled) return html`${head}<section class="m3-card m3-banner">${icon("info")}<p>Sign-in is off: this app has no accounts yet, so it is open to anyone who
      can reach it. To turn it on, set <code>UXA_ADMIN_EMAIL</code> and <code>UXA_ADMIN_PASSWORD</code> on the server and restart it, or run
      <code>python -m uxa user add</code>. That first account is an admin and can add everyone else here.</p></section>`;
    return html`${head}
      ${l.persistent ? nothing : this.keepCard(l)}
      <section class="m3-card">${cardHead("user-cog", "Accounts", !this.adding ? html`<md-filled-tonal-button class="m3-head-action"
          @click=${() => { this.adding = { email: "", name: "", role: "viewer", password: "", sites: null }; }}><span slot="icon">${icon("user-plus")}</span>Add account</md-filled-tonal-button>` : nothing)}
        ${this.adding ? this.addForm() : nothing}
        <ul class="m3-list divided">${l.users.map((u: Data) => this.user(u, me.user, l.bootstrap_admin))}</ul>
      </section>
      <section class="m3-card">${cardHead("shield-check", "Roles")}
        <ul class="m3-list dense">${Object.entries(l.roles as Record<string, string>).map(([k, t]) => html`<li class="m3-list-item">
          <span class="m3-lead">${icon(k === "admin" ? "user-cog" : k === "editor" ? "pencil" : "scan-eye")}</span>
          <div class="m3-list-text"><div class="m3-list-headline">${ROLE_LABEL[k]}</div><div class="m3-list-supporting">${t}</div></div></li>`)}</ul>
        <p class="m3-note">Changing a password or turning an account off signs it out in every browser. Sign-ins, changes and downloads are written to the audit log with the account that did them.</p>
      </section>`;
  }
}
customElements.define("uxa-users", UxaUsers);
