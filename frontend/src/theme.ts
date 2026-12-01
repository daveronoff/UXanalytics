// Theme settings: light, dark or the system setting, and the three M3 contrast levels.
// index.html applies the stored choice before first paint; this module changes it at runtime.
export type ThemeMode = "system" | "light" | "dark";
export type Contrast = "standard" | "medium" | "high";

const get = (k: string, d: string) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

export const theme = {
  mode: () => get("uxa-theme", "system") as ThemeMode,
  contrast: () => get("uxa-contrast", "standard") as Contrast,
  setMode(m: ThemeMode) { set("uxa-theme", m); apply(); },
  setContrast(c: Contrast) { set("uxa-contrast", c); apply(); },
};

export function apply() {
  const root = document.documentElement;
  const m = theme.mode(), c = theme.contrast();
  if (m === "system") root.removeAttribute("data-theme"); else root.dataset.theme = m;
  if (c === "standard") root.removeAttribute("data-contrast"); else root.dataset.contrast = c;
}
