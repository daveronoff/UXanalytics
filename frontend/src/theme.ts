// Theme settings: the color theme (from the brand colors), light, dark or the system setting, and the
// three M3 contrast levels.
import { THEMES } from "./themes.gen";
export { THEMES };
// index.html applies the stored choice before first paint; this module changes it at runtime.
export type ThemeMode = "system" | "light" | "dark";
export type Contrast = "standard" | "medium" | "high";

const get = (k: string, d: string) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

export const theme = {
  mode: () => get("uxa-theme", "system") as ThemeMode,
  contrast: () => get("uxa-contrast", "standard") as Contrast,
  palette: () => { const p = get("uxa-palette", THEMES[0].id); return THEMES.some((t) => t.id === p) ? p : THEMES[0].id; },
  setPalette(p: string) { set("uxa-palette", p); apply(); },
  setMode(m: ThemeMode) { set("uxa-theme", m); apply(); },
  setContrast(c: Contrast) { set("uxa-contrast", c); apply(); },
};

const darkQuery = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
let listening = false;

export function apply() {
  const root = document.documentElement;
  const m = theme.mode(), c = theme.contrast(), p = theme.palette();
  if (p === THEMES[0].id) root.removeAttribute("data-palette"); else root.dataset.palette = p;
  const dark = m === "dark" || (m === "system" && !!darkQuery?.matches);
  root.dataset.theme = dark ? "dark" : "light";
  if (c === "standard") root.removeAttribute("data-contrast"); else root.dataset.contrast = c;
  if (!listening && darkQuery) {
    listening = true;
    darkQuery.addEventListener("change", () => { if (theme.mode() === "system") apply(); });
  }
}
