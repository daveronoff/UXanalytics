// Sections rebuilt as Material 3 views. Each view is code-split and loaded on demand when navigated to
// (see render() in uxa/web/app.js).
import "./views.css";

declare global {
  interface Window {
    uxaViews?: Record<string, string>;
    uxaLoadView?: (tab: string) => Promise<void>;
  }
}

const LOADERS: Record<string, () => Promise<unknown>> = {
  overview: () => import("./overview"),
  personas: () => import("./personas"),
  journeys: () => import("./journeys"),
  jobs: () => import("./jobs"),
  pains: () => import("./pains"),
  needs: () => import("./needs"),
  trends: () => import("./trends"),
  assumptions: () => import("./assumptions"),
  orgs: () => import("./orgs"),
  connectors: () => import("./connectors"),
  privacy: () => import("./privacy"),
  goals: () => import("./goals"),
  "page-mapping": () => import("./page-mapping"),
  "tasks-setup": () => import("./jtbd-setup"),
  "personas-setup": () => import("./admin-personas"),
  "releases-setup": () => import("./admin-releases"),
  "privacy-ops": () => import("./admin-privacy-ops"),
  "jtbd-setup": () => import("./jtbd-setup"),
  conversions: () => import("./conversions"),
  marketing: () => import("./marketing"),
  users: () => import("./users"),
  pages: () => import("./pages"),
  alerts: () => import("./alerts"),
  releases: () => import("./releases"),
  backlog: () => import("./backlog"),
  tracker: () => import("./tracker"),
  sites: () => import("./sites"),
  admin: () => import("./admin-home"),
};

const pending = new Map<string, Promise<void>>();

window.uxaViews = { overview: "uxa-overview", personas: "uxa-personas", journeys: "uxa-journeys",
  jobs: "uxa-jobs", pains: "uxa-pains", needs: "uxa-needs", trends: "uxa-trends", assumptions: "uxa-assumptions",
  orgs: "uxa-orgs", connectors: "uxa-connectors", privacy: "uxa-privacy",
  goals: "uxa-goals", "page-mapping": "uxa-page-mapping", "tasks-setup": "uxa-jtbd-setup", "personas-setup": "uxa-admin-personas", "releases-setup": "uxa-admin-releases", "privacy-ops": "uxa-admin-privacy-ops", "jtbd-setup": "uxa-jtbd-setup", conversions: "uxa-conversions",
  marketing: "uxa-marketing", users: "uxa-users", pages: "uxa-pages", alerts: "uxa-alerts",
  releases: "uxa-releases", backlog: "uxa-backlog", tracker: "uxa-tracker", sites: "uxa-sites", admin: "uxa-admin-home" };

window.uxaLoadView = (tab: string): Promise<void> => {
  const tag = window.uxaViews?.[tab];
  if (!tag || customElements.get(tag)) return Promise.resolve();
  let p = pending.get(tab);
  if (!p) {
    const load = LOADERS[tab];
    p = load ? load().then(() => {}) : Promise.resolve();
    pending.set(tab, p);
  }
  return p;
};

// the dashboard may already have data ready before the shell module loads: draw the current section now
const b = window.uxa;
if (b && b.data()) { const s = b.state(); b.navigate(s.tab, s.scope, s.item, s.period); }
