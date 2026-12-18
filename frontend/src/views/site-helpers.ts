// Pure browser helpers and sub-card views for Setup › Sites.
import { html, nothing } from "lit";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { cardHead, h, icon, type Data } from "./ui";

export function download(url: string) {
  const a = document.createElement("a"); a.href = url; a.download = ""; document.body.append(a); a.click(); a.remove();
}

export function saveText(text: string, name: string) {
  const u = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(u);
}

export async function copy(text: string, done: string) {
  try { await navigator.clipboard.writeText(text); window.uxaUI?.snackbar(done); }
  catch { window.uxaUI?.alert("Could not copy", "Your browser didn't allow copying. Download the prompt as a file instead."); }
}

export const pct = (x: number | null | undefined) => (x == null ? "–" : `${Math.round(x * 100)}%`);

/** A numbered step of the setup: done steps show a check, the current one is open. */
export function step(n: number, title: string, state: "done" | "open" | "later", body: unknown, summary?: unknown) {
  return html`<section class="m3-card m3-step ${state}" aria-label=${`Step ${n}: ${title}`}>
    <div class="m3-card-head"><span class="m3-step-num" aria-hidden="true">${state === "done" ? icon("check") : n}</span><h2>${title}</h2></div>
    ${state === "open" ? body : state === "done" && summary ? html`<div class="m3-step-summary">${summary}</div>` : nothing}
  </section>`;
}

export function checkResultView(r: Data) {
  const st = r.stats || {};
  const max = Math.max(1, ...(r.topics || []).map((t: Data) => t.pages));
  return html`<div class="m3-check-result" aria-live="polite">
    ${r.errors.length ? html`<div class="m3-banner m3-card error">${icon("circle-alert")}<div><p><strong>${r.errors.length} ${r.errors.length === 1 ? "mistake" : "mistakes"} to fix before the file can be used</strong></p>
        <ul class="m3-msgs">${r.errors.map((m: string) => html`<li>${m}</li>`)}</ul>
        <md-text-button @click=${() => copy(`Please fix these problems in the setup file and answer with the complete corrected file only:\n- ${r.errors.join("\n- ")}`, "Copied. Paste it into the same AI chat.")}>Copy as a request to the AI</md-text-button></div></div>`
      : html`<div class="m3-banner m3-card">${icon("circle-check", "tone-positive")}<p><strong>The file can be used.</strong> ${st.roles} roles, ${st.topics} topics, ${st.tasks} tasks,
        ${st.personas} persona hypotheses${st.pages ? html`, and ${pct(st.covered)} of the ${st.pages.toLocaleString("en")} pages in the page list get a topic` : ""}.</p></div>`}
    ${r.warnings?.length ? html`<div class="m3-banner m3-card">${icon("info")}<div><p><strong>Worth a look</strong></p>
        <ul class="m3-msgs">${r.warnings.map((m: string) => html`<li>${m}</li>`)}</ul></div></div>` : nothing}
    ${r.topics?.length ? html`<h3 class="m3-subhead">Pages per topic</h3>
      <div class="m3-table-wrap"><table class="m3-table m3-topic-table m3-card-table"><thead><tr><th>Topic</th><th>Stage</th><th class="num">Pages</th><th>Example</th></tr></thead>
        <tbody>${r.topics.map((t: Data) => html`<tr class=${t.pages ? "" : "muted"}><td data-label="Topic">${t.topic}</td><td data-label="Stage">${t.stage}</td>
          <td class="num" data-label="Pages"><span class="m3-bar-cell"><span class="m3-mini-bar" style=${`width:${Math.round((t.pages / max) * 100)}%`}></span>${t.pages}</span></td>
          <td class="m3-path" data-label="Example">${t.examples[0] || "–"}</td></tr>`)}
        ${r.unmatched?.count ? html`<tr class="m3-unmatched"><td data-label="Topic"><strong>No topic</strong></td><td data-label="Stage">–</td><td class="num" data-label="Pages">${r.unmatched.count}</td>
          <td class="m3-path" data-label="Example">${r.unmatched.examples.slice(0, 3).join(", ")}</td></tr>` : nothing}</tbody></table></div>` : nothing}
  </div>`;
}

export function versionsCardView(s: Data, onRestore: (n: number) => void) {
  const H = h(), vs: Data[] = s.versions || [];
  if (!vs.length) return nothing;
  return html`<section class="m3-card">${cardHead("history", "Versions")}
    <ul class="m3-list divided">${vs.map((v, i) => html`<li class="m3-list-item">
      <span class="m3-lead">${i === 0 ? icon("circle-check", "tone-positive") : icon("history")}</span>
      <div class="m3-list-text"><div class="m3-list-headline">Version ${v.n}${i === 0 ? ", in use" : ""} · ${v.note}</div>
        <div class="m3-list-supporting">${H.fmtDateTime(v.at)} by ${v.by} · ${v.stats.topics} topics, ${v.stats.tasks} tasks, ${v.stats.personas} personas${v.stats.covered != null ? `, ${pct(v.stats.covered)} of pages covered` : ""}</div></div>
      <span class="m3-row-actions">
        <md-text-button @click=${() => download(`/api/sites/${s.id}/setup.yaml?v=${v.n}`)}>Download</md-text-button>
        ${i === 0 ? nothing : html`<md-text-button @click=${() => onRestore(v.n)}>Use again</md-text-button>`}</span>
    </li>`)}</ul></section>`;
}

export function followupCardView(s: Data, f: Data) {
  if (!f) return nothing;
  const none = !f.visited_count && !f.sitemap_count;
  return html`<section class="m3-card">${cardHead("search-x", "Pages without a topic")}
    ${none ? html`<p class="m3-body">${f.sitemap_pages ? "Every visited page and every page in the page list matches a rule." : "Every page visited in the last 30 days matches a rule."} Nothing to add.</p>`
      : html`<p class="m3-body">${f.visited_count ? html`<strong>${f.visited_count} visited ${f.visited_count === 1 ? "page" : "pages"}</strong> in the last 30 days` : ""}${f.visited_count && f.sitemap_count ? " and " : ""}${
        f.sitemap_count ? html`<strong>${f.sitemap_count} of ${f.sitemap_pages.toLocaleString("en")} pages</strong> in the page list` : ""} match no page rule,
        so the analysis can't tell what they are about. The follow-up prompt hands the current file and these pages to your AI assistant, which answers with an updated file to upload above.</p>
      <div class="m3-grid-2">
        ${f.visited.length ? html`<div><h3 class="m3-subhead">Most visited</h3><ul class="m3-path-list">${f.visited.slice(0, 8).map((x: Data) => html`<li><span class="m3-path">${x.path}</span><span class="m3-hint">${x.visits} visits</span></li>`)}</ul></div>` : nothing}
        ${f.sitemap_unmatched.length ? html`<div><h3 class="m3-subhead">From the page list</h3><ul class="m3-path-list">${f.sitemap_unmatched.slice(0, 8).map((p: string) => html`<li><span class="m3-path">${p}</span></li>`)}</ul></div>` : nothing}
      </div>
      <div class="m3-actions start"><md-filled-tonal-button @click=${() => copy(f.prompt, "Follow-up prompt copied. Paste it into your AI assistant.")}><span slot="icon">${icon("content-copy")}</span>Copy the follow-up prompt</md-filled-tonal-button>
        <md-text-button @click=${() => saveText(f.prompt, `${s.id}-followup-prompt.txt`)}>Download it</md-text-button></div>`}
  </section>`;
}
