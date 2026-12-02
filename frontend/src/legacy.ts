// The views are still the plain-JS dashboard in uxa/web/app.js (rebuilt view by view in later PRs).
// It exposes a small bridge on window.uxa; the shell talks to the views only through it.

export interface Persona { id: string; alias: string; title: string; share: number; group: { color: number; label: string } }
export interface AnalysisData { personas: Persona[]; site: { name?: string }; available: { organizations?: boolean } }
export interface ViewState { tab: string; scope: string; item?: string }

export interface LegacyBridge {
  data(): AnalysisData | null;
  state(): ViewState;
  /** go to a section; `item` opens something inside it, such as one task on /jobs/<task id> */
  navigate(tab: string, scope?: string, item?: string): void;
  scoped(tab: string): boolean;
  avatar(p: Persona, size: number): string;
  /** the URL name of a persona (its alias), from its id */
  slug(id: string): string;
  /** reload the analysis from the server and draw the current section again, with a busy message */
  refresh(busyText: string): Promise<void>;
}

declare global {
  interface Window { uxa?: LegacyBridge }
  interface WindowEventMap {
    "uxa:render": CustomEvent<ViewState>;
    "uxa:data": CustomEvent<AnalysisData>;
  }
  /** icons.js: Material Symbols as inline SVG */
  function ICON(name: string, cls?: string, filled?: boolean): string;
}

export const legacy = (): LegacyBridge | undefined => window.uxa;
