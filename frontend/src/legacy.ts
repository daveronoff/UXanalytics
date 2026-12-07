// The views are still the plain-JS dashboard in uxa/web/app.js (rebuilt view by view in later PRs).
// It exposes a small bridge on window.uxa; the shell talks to the views only through it.

export interface Persona { id: string; alias: string; title: string; share: number; group: { id?: string; color: number; label: string; icon?: string } }
export interface PersonaGroup { id: string; label: string; color: number; icon: string; personas: string[]; visitors: number; share: number }
export interface SiteRef { id: string; name: string; domain: string; role: "viewer" | "editor" | "admin"; current: boolean; status: string; builtin: boolean; demo: boolean }
export interface Me { enabled: boolean; user: { id?: string; name?: string; email?: string; role: "viewer" | "editor" | "admin"; account_role?: string } | null;
  persistent?: boolean; site?: string; sites?: SiteRef[] }
export interface AnalysisData { personas: Persona[]; groups?: PersonaGroup[]; site: { name?: string }; available: { organizations?: boolean }; me?: Me }
export interface ViewState { tab: string; scope: string; item?: string; period?: string }

export interface LegacyBridge {
  data(): AnalysisData | null;
  me(): Me;
  /** may the signed-in account do what this role may do (viewer < editor < admin)? */
  can(role: "viewer" | "editor" | "admin"): boolean;
  /** the API query for the chosen period, such as "period=90d" ("" for the default) */
  periodQuery(): string;
  state(): ViewState;
  /** go to a section; `item` opens something inside it, such as one task on /jobs/<task id> */
  navigate(tab: string, scope?: string, item?: string, period?: string): void;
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
