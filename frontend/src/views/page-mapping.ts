// Page mapping: which journey stage (and topic) each page belongs to. Test an address, add your own
// rules (they come before the site file's rules), map the most visited pages no rule covers, and tune
// how "How it feels" is judged. The site file's rules are listed read-only for reference.
import { html, nothing } from "lit";
import "@material/web/button/outlined-button.js";
import "@material/web/button/text-button.js";
import "@material/web/iconbutton/icon-button.js";
import { h, cardHead, icon, pageHeader, statRow, type Data } from "./ui";
import "../components/uxa-autocomplete";
import { SettingsView, failed, send, saveSettings, val } from "./settings-ui";
import { smooth, exactPattern, loadCatalog, matchBadge, pageOptions, prefixPattern, topicOptions, validRegex, type Catalog } from "./catalog";

/** `from`: the unmapped page a new rule was made for, so it can switch between that page and its section */
interface Rule { pattern: string; topic: string; stage: string; roles?: Record<string, number>; needs?: string[]; from?: string }

export class UxaPageMapping extends SettingsView {
  static properties = { ...SettingsView.properties, testUrl: { state: true }, tested: { state: true }, filter: { state: true }, cat: { state: true } };
  cat: Catalog | null = null;
  testUrl = "";
  tested: Data = null;
  filter = "";
  protected url = "/api/settings/pages";

  protected async reload() {
    await super.reload();
    loadCatalog().then((c) => { this.cat = c; });
    // "Map" on an unmapped page in Pages brings its address here as a new rule
    const path = sessionStorage.getItem("uxa:map-path");
    if (path && this.draft) { sessionStorage.removeItem("uxa:map-path"); this.addRule(path); }
  }

  private rulesToSend(): Rule[] {
    return (this.draft.custom as Rule[]).filter((r) => r.pattern.trim()).map(({ from: _f, ...r }) => r);
  }

  protected toDraft(p: Data) {
    return {
      custom: (p.rules as Data[]).filter((r) => r.source === "custom").map((r) => ({ pattern: r.pattern, topic: r.topic, stage: r.stage,
        roles: { ...(r.roles || {}) }, needs: [...(r.needs || [])] })),
      feeling: { ...p.feeling },
    };
  }

  render() {
    if (!this.loaded || !this.draft) return html`${pageHeader("Page mapping")}${this.loading()}`;
    const p = this.loaded, H = h();
    const site = (p.rules as Data[]).filter((r) => r.source === "site");
    return html`
      ${pageHeader("Page mapping", "Which journey stage each page belongs to. The journey map, the emotion curve and the personas' content mix all build on this.")}
      ${statRow([
        { icon: "map", label: "Page views with a stage", value: p.mapped_share == null ? "–" : H.pct(p.mapped_share) },
        { icon: "list-checks", label: "Rules", value: `${p.rules.length}` },
        { icon: "file-x", label: "Pages without a stage", value: p.unmapped.length ? `${p.unmapped.length}${p.unmapped.length >= 25 ? "+" : ""}` : "0" },
      ])}
      ${this.tester()}
      ${this.custom(p)}
      ${this.unmapped(p)}
      ${this.feeling(p)}
      ${this.siteRules(site)}
      ${this.saveBar(() => this.save())}`;
  }

  private tester() {
    const t = this.tested, H = h();
    const run = async () => {
      if (!this.testUrl.trim()) return;
      // test against the rules as they are on screen, saved or not
      try { this.tested = { ...(await send("POST", "/api/settings/pages/test", { url: this.testUrl, custom_pages: this.rulesToSend() })), draft: this.dirty }; }
      catch (e) { failed("Could not test the address", e); }
    };
    return html`<section class="m3-card">
      ${cardHead("search", "Test an address")}
      <div class="m3-inline-form">
        <uxa-autocomplete class="m3-ac-grow" label="Page address" .value=${this.testUrl} .options=${pageOptions(this.cat)} custom-label="Test"
          placeholder="Paste an address or search pages, such as /products/…" @change=${(e: CustomEvent) => { this.testUrl = e.detail as string; }}
          @commit=${() => run()}></uxa-autocomplete>
        <md-outlined-button @click=${run} ?disabled=${!this.testUrl.trim()}>Test</md-outlined-button>
      </div>
      ${t ? html`<div class="m3-test-result" aria-live="polite">
        ${t.rule ? html`${icon("circle-check", "sm")}<span><strong>${H.cap(t.rule.stage)}</strong>, topic “${t.rule.topic}”.
            Matched by ${t.rule.source === "custom" ? "your rule" : "the site file's rule"} <code>${t.rule.pattern}</code>${t.draft ? ", including your unsaved changes" : ""}.</span>`
          : html`${icon("circle-alert", "sm")}<span>No rule matches <code>${t.path}</code>, so these views are left out of the journey map.
            <md-text-button @click=${() => this.addRule(t.path)}>Add a rule for it</md-text-button></span>`}
        ${t.goal ? html`<span class="m3-test-goal">${icon("flag", "sm")}Counts as the goal “${t.goal}”.</span>` : nothing}
      </div>` : nothing}
    </section>`;
  }

  private custom(p: Data) {
    const rows: Rule[] = this.draft.custom;
    const edit = (i: number, patch: Partial<Rule>) => this.set({ custom: rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
    const move = (i: number, by: number) => { if (i + by < 0 || i + by >= rows.length) return; const c = [...rows]; const [x] = c.splice(i, 1); c.splice(i + by, 0, x); this.set({ custom: c }); };
    const pages = pageOptions(this.cat, true), topics = topicOptions(this.cat, p.topics);
    return html`<section class="m3-card" id="custom-rules">
      ${cardHead("workflow", "Your rules")}
      <p class="m3-body">Your rules are checked before the site file's rules, so they win when both match. The first matching rule decides.</p>
      ${rows.length ? html`<div class="m3-rule-table" role="table" aria-label="Your page rules">
        <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
        ${rows.map((r, i) => html`<div class="m3-rule-row" role="row">
          <div class="m3-field bare m3-ac-field" role="cell"><uxa-autocomplete .value=${r.pattern} .options=${pages} .validate=${validRegex} custom-label="Use pattern"
            input-label="Address pattern" placeholder="^/company/" @change=${(e: CustomEvent) => edit(i, { pattern: e.detail as string })}></uxa-autocomplete>
            ${matchBadge(this.cat, r.pattern)}
            ${r.from ? html`<fieldset class="m3-segmented compact" aria-label=${`What the rule for ${r.from} covers`}>
              ${([["page", "This page", exactPattern(r.from)], ["section", `Section ${prefixPattern(r.from).slice(1)}*`, prefixPattern(r.from)]] as const).map(([k, l, pat]) =>
                html`<label class="m3-segment ${r.pattern === pat ? "on" : ""}"><input type="radio" name=${`cover-${i}`} .checked=${r.pattern === pat}
                  @change=${() => edit(i, { pattern: pat })} data-k=${k}>${icon("check", "sm")}<span>${l}</span></label>`)}</fieldset>` : nothing}</div>
          <div class="m3-field bare" role="cell"><uxa-autocomplete .value=${r.topic} .options=${topics} custom-label="New topic" input-label="Topic"
            placeholder="product page" @change=${(e: CustomEvent) => edit(i, { topic: e.detail as string })}></uxa-autocomplete></div>
          <label class="m3-field bare" role="cell"><span class="sr-only">Stage</span><select .value=${r.stage} @change=${(e: Event) => edit(i, { stage: val(e) })}>
            ${(p.stages as string[]).map((s) => html`<option value=${s} ?selected=${s === r.stage}>${h().cap(s)}</option>`)}</select></label>
          <span role="cell" class="m3-row-actions">
            <md-icon-button aria-label=${`Move ${r.pattern || "this rule"} up`} aria-disabled=${i === 0 ? "true" : "false"} @click=${() => move(i, -1)}>${icon("chevron-up")}</md-icon-button>
            <md-icon-button aria-label=${`Move ${r.pattern || "this rule"} down`} aria-disabled=${i === rows.length - 1 ? "true" : "false"} @click=${() => move(i, 1)}>${icon("chevron-down")}</md-icon-button>
            <md-icon-button aria-label="Remove this rule" @click=${() => this.set({ custom: rows.filter((_, j) => j !== i) })}>${icon("close")}</md-icon-button></span>
        </div>`)}</div>` : html`<p class="m3-supporting">No rules of your own yet. Every page is mapped by the site file.</p>`}
      <div class="m3-actions"><md-text-button @click=${() => this.addRule("")}><span slot="icon">${icon("add")}</span>Add a rule</md-text-button></div>
      <p class="m3-note">Patterns are matched against the page path without the country prefix (such as /DE-en or /US-en). <code>^/company/</code> matches every
        page under /company; <code>thank-you</code> matches the text anywhere.</p>
    </section>`;
  }

  private unmapped(p: Data) {
    const H = h(), list: Data[] = p.unmapped;
    return html`<section class="m3-card">
      ${cardHead("file-x", "Most visited pages without a stage")}
      ${list.length ? html`<ul class="m3-list dense">${list.map((u) => html`<li class="m3-list-item">
          <span class="m3-lead">${icon("file", "sm")}</span>
          <div class="m3-list-text"><code class="m3-path-code">${u.path}</code></div>
          <span class="m3-trailing m3-row-actions">${H.num(u.visitors)} visitors<md-text-button @click=${() => this.addRule(u.path)}>Map</md-text-button></span></li>`)}</ul>
          <p class="m3-note">Pages seen by fewer than ${p.k} visitors are not listed.</p>`
        : html`<p class="m3-supporting">Every page with at least ${p.k} visitors has a stage.</p>`}
    </section>`;
  }

  private feeling(p: Data) {
    const f = this.draft.feeling, num = (e: Event) => Number(val(e));
    return html`<section class="m3-card">
      ${cardHead("smile", "How it feels", p.feeling_customised ? html`<span class="m3-hint">Changed in the app</span>` : nothing)}
      <p class="m3-body">Each stage is compared with the site average: how many visitors struggled there, against how many struggle per stage across the site.</p>
      <div class="m3-number-fields">
        <label class="m3-field"><span>A visitor struggled at</span>
          <input type="number" min="0.1" max="10" step="0.1" .value=${String(f.struggle_at)} @input=${(e: Event) => this.set({ feeling: { ...f, struggle_at: num(e) } })}>
          <small>Weighted friction, 1 = one rage click (a dead click is 0.6, a quick exit 0.3)</small></label>
        <label class="m3-field"><span>Clearly different from average</span>
          <span class="m3-suffix"><input type="number" min="5" max="300" step="5" .value=${String(Math.round((f.band - 1) * 100))}
            @input=${(e: Event) => this.set({ feeling: { ...f, band: 1 + num(e) / 100 } })}>%</span>
          <small>This much more struggle is frustrated; the same factor less is positive</small></label>
        <label class="m3-field"><span>Always positive below</span>
          <span class="m3-suffix"><input type="number" min="0" max="50" step="1" .value=${String(Math.round(f.floor * 100))}
            @input=${(e: Event) => this.set({ feeling: { ...f, floor: num(e) / 100 } })}>%</span>
          <small>Stages where hardly anyone struggles stay positive</small></label>
      </div>
      ${p.feeling_customised ? html`<div class="m3-actions"><md-text-button @click=${() => this.resetFeeling()}>Reset to the defaults</md-text-button></div>` : nothing}
    </section>`;
  }

  private siteRules(site: Data[]) {
    const H = h(), q = this.filter.trim().toLowerCase();
    const shown = q ? site.filter((r) => `${r.pattern} ${r.topic} ${r.stage}`.toLowerCase().includes(q)) : site;
    return html`<section class="m3-card">
      <details class="m3-expand">
        <summary>${icon("file-text", "sm")}<span>Rules from the site file (${site.length})</span>${icon("arrow-drop-down", "m3-chevron")}</summary>
        <p class="m3-supporting">From <code>taxonomy.yaml</code>. Override copies a rule into your rules, with its roles and needs, where you can change it: yours comes first.</p>
        <label class="m3-field"><span>Filter</span><input .value=${this.filter} @input=${(e: Event) => { this.filter = val(e); }} placeholder="product, decision, /shop…"></label>
        <div class="m3-rule-table readonly" role="table" aria-label="Rules from the site file">
          <div class="m3-rule-row head" role="row"><span role="columnheader">Address pattern</span><span role="columnheader">Topic</span><span role="columnheader">Stage</span><span></span></div>
          ${shown.map((r) => html`<div class="m3-rule-row" role="row"><code role="cell">${r.pattern}</code><span role="cell">${r.topic}</span><span role="cell">${H.cap(r.stage)}</span>
            <span role="cell"><md-text-button @click=${() => this.override(r)} aria-label=${`Override the rule ${r.pattern}`}>Override</md-text-button></span></div>`)}
        </div>
      </details>
    </section>`;
  }

  private addRule(path: string, rule?: Rule) {
    const r: Rule = rule || { pattern: path ? exactPattern(path) : "", topic: "", stage: "consideration", ...(path ? { from: path } : {}) };
    this.set({ custom: [...this.draft.custom, r] });
    this.updateComplete.then(() => {
      const rows = this.querySelectorAll("#custom-rules .m3-rule-row:not(.head)");
      const last = rows[rows.length - 1];
      last?.scrollIntoView({ block: "center", behavior: smooth() });
      const fields = last?.querySelectorAll("uxa-autocomplete");
      const target = fields?.[path ? 1 : 0] as HTMLElement | undefined;
      (target?.shadowRoot?.querySelector("input") as HTMLInputElement | null)?.focus({ preventScroll: true });
    });
  }

  private override(r: Data) {
    if ((this.draft.custom as Rule[]).some((c) => c.pattern === r.pattern)) { window.uxaUI?.snackbar("This rule is already in your rules"); return; }
    this.addRule("", { pattern: r.pattern, topic: r.topic, stage: r.stage, roles: { ...(r.roles || {}) }, needs: [...(r.needs || [])] });
  }

  private async save() {
    const d = this.draft;
    try {
      const body: Data = { custom_pages: this.rulesToSend() };
      if (JSON.stringify(d.feeling) !== JSON.stringify(this.loaded.feeling)) body.feeling = d.feeling;
      this.loaded = await saveSettings(this.url, body,
        "Saving the page mapping and rebuilding the analysis…", "Page mapping saved");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not save the page mapping", e); }
  }

  private async resetFeeling() {
    try {
      this.loaded = await saveSettings(this.url, { feeling: null }, "Resetting “How it feels” and rebuilding the analysis…", "“How it feels” reset");
      this.draft = this.toDraft(this.loaded);
    } catch (e) { failed("Could not reset", e); }
  }
}
customElements.define("uxa-page-mapping", UxaPageMapping);
