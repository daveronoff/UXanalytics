// The look every filter button shares (Audience, Period and the page's own filters): one 32px button that
// shows the current choice and opens a menu. It is clickable, so its text and icons carry the primary color;
// the frame stays neutral.
import { css, html } from "lit";
import "@material/web/focus/md-focus-ring.js";
import "@material/web/ripple/ripple.js";
import type { MdMenu } from "@material/web/menu/menu.js";

export const filterStyles = css`
    :host { display: inline-flex; align-items: center; min-width: 0; }
    .anchor { position: relative; display: inline-flex; align-items: center; min-width: 0; }
    .filter { position: relative; display: inline-flex; align-items: center; gap: 7px; height: 32px; max-width: 100%; padding: 0 8px 0 10px; margin: 0;
      border: 1px solid var(--lumina-border, var(--md-sys-color-outline)); border-radius: 8px; background: var(--card, transparent);
      color: var(--md-sys-color-primary); cursor: pointer; outline: none; --md-focus-ring-shape: 8px;
      font: 500 13px / 1 var(--md-ref-typeface-plain); letter-spacing: 0.005em; }
    .filter::after { content: ""; position: absolute; inset: -8px 0; }   /* 48dp touch target */
    .filter .ico { width: 17px; height: 17px; }
    .label { max-width: 44ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.4; }
    .av { display: inline-flex; line-height: 0; }
    .av .badge { display: none; }
    md-menu { --md-menu-container-shape: var(--md-sys-shape-corner-large); min-width: 280px; max-height: min(70vh, 640px); }
    md-menu-item .ico { width: 24px; height: 24px; }
    .count { font-variant-numeric: tabular-nums; }
`;

/** menus on screen: from opening until their closing animation has ended */
const shown = new WeakSet<MdMenu>();

/** Open or close the menu next to a filter button. md-menu stays invisible when it is opened during its own
 *  closing animation (a quick second click after a choice), so that click opens it once it has closed. */
export const toggleMenu = (e: Event) => {
  const m = (e.currentTarget as HTMLElement).parentElement?.querySelector<MdMenu>("md-menu");
  if (!m) return;
  const open = () => {
    shown.add(m);
    m.addEventListener("closed", () => shown.delete(m), { once: true });
    m.show();
  };
  if (m.open) m.close();
  else if (shown.has(m)) m.addEventListener("closed", () => setTimeout(open), { once: true });   // hidden right after the event
  else open();
};

export const pressStates = html`<md-focus-ring></md-focus-ring><md-ripple></md-ripple>`;
