// The Key conversion rate explained, in a side sheet over the page you are on (no page change).
// Opens from the rate on Overview, Journeys, Traffic and Trends, and from /conversions or /?inspect=conversions.
import { html, render } from "lit";
import "@material/web/iconbutton/icon-button.js";
import { legacy } from "../state";
import { icon, periodLine } from "../views/ui";
import { conversionBody } from "../views/conversions";

let dlg: HTMLDialogElement | null = null;
let opener: Element | null = null;

function draw() {
  const d = legacy()?.data();
  if (!dlg || !d) return;
  const go = (tab: string) => { closeConversionSheet(); legacy()?.navigate(tab); window.scrollTo(0, 0); };
  render(html`
    <header class="m3-sheet-head">
      <div><h2 id="m3-sheet-title" class="m3-sheet-title">Key conversion rate</h2><p class="m3-supporting">${periodLine(d)}</p></div>
      <md-icon-button aria-label="Close" @click=${() => closeConversionSheet()}>${icon("close")}</md-icon-button>
    </header>
    <div class="m3-sheet-body">${conversionBody(d, go)}</div>`, dlg);
}

export function openConversionSheet() {
  if (!legacy()?.data()) return;
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.className = "m3-sheet";
    dlg.setAttribute("aria-labelledby", "m3-sheet-title");
    // a click on the dark area, or on a link inside, closes it; Escape closes it natively
    dlg.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      if (t === dlg || t.closest?.("[data-tab-link]")) closeConversionSheet(!!t.closest?.("[data-tab-link]"));
    });
    dlg.addEventListener("close", () => { (opener as HTMLElement | null)?.focus?.(); opener = null; });
    document.body.appendChild(dlg);
    window.addEventListener("uxa:data", () => { if (dlg?.open) draw(); });
  }
  opener = document.activeElement;
  draw();
  if (!dlg.open) dlg.showModal();
}

export function closeConversionSheet(_keepFocus = false) { if (dlg?.open) dlg.close(); }

// /conversions and /?inspect=conversions open the Overview with the sheet on top
let pending = location.pathname.replace(/\/$/, "") === "/conversions" || new URLSearchParams(location.search).get("inspect") === "conversions";
window.addEventListener("uxa:render", () => { if (pending) { pending = false; setTimeout(openConversionSheet); } });
