// Navigation architecture: 5 top-level UX pillars in the rail, each with focused in-page sub-tabs.
export interface Destination { id: string; label: string; icon: string }
export interface Pillar { id: string; label: string; icon: string; items: Destination[] }
export interface Section { label: string; items: Destination[] }

/** The 5 core UX pillars and their sub-views. Each pillar's `id` is its default sub-view. */
export function pillars(hasOrgs: boolean): Pillar[] {
  return [
    { id: "overview", label: "Overview", icon: "gauge", items: [
      { id: "overview", label: "Overview", icon: "gauge" },
      { id: "trends", label: "Trends", icon: "trending-up" },
    ] },
    { id: "personas", label: "People", icon: "users", items: [
      { id: "personas", label: "Personas", icon: "users" },
      ...(hasOrgs ? [{ id: "orgs", label: "Organisations", icon: "building-2" }] : []),
      { id: "assumptions", label: "Assumptions", icon: "lightbulb" },
    ] },
    { id: "journeys", label: "Experience", icon: "route", items: [
      { id: "journeys", label: "Journeys", icon: "route" },
      { id: "jobs", label: "Jobs to be done", icon: "target" },
      { id: "pains", label: "Pains and needs", icon: "triangle-alert" },
    ] },
    { id: "pages", label: "Traffic", icon: "web", items: [
      { id: "pages", label: "Pages", icon: "web" },
      { id: "marketing", label: "Marketing", icon: "megaphone" },
    ] },
    { id: "backlog", label: "Action", icon: "list-checks", items: [
      { id: "backlog", label: "Backlog", icon: "list-checks" },
      { id: "releases", label: "Releases", icon: "rocket" },
    ] },
  ];
}

/** Which top-level pillar owns a given route tab. */
export function pillarFor(tab: string, hasOrgs: boolean): Pillar | undefined {
  const key = tab === "conversions" ? "overview" : tab;
  return pillars(hasOrgs).find((p) => p.items.some((i) => i.id === key));
}

/** Flat list of all insight sub-views (for page titles and lookups). */
export function allDestinations(hasOrgs: boolean): Destination[] {
  return pillars(hasOrgs).flatMap((p) => p.items);
}

export function sections(hasOrgs: boolean): Section[] {
  return [
    { label: "Insights", items: pillars(hasOrgs).map(({ id, label, icon }) => ({ id, label, icon })) },
  ];
}

/** The setup area, opened from the settings button in the top app bar: data sources, how things are
 *  measured, and who has access. Each part shows only to the roles that may change it: editors see
 *  Measurement, admins everything. */
export function setupSections(role = "admin"): Section[] {
  const admin = role === "admin", editor = admin || role === "editor";
  return [
    ...(admin ? [{ label: "Data", items: [
      { id: "connectors", label: "Connectors", icon: "link" },
      { id: "privacy", label: "Privacy", icon: "shield-check" },
      { id: "alerts", label: "Alerts", icon: "bell" },
      { id: "tracker", label: "Issue tracker", icon: "bug" },
    ] }] : []),
    ...(editor ? [{ label: "Measurement", items: [
      { id: "jtbd-setup", label: "Jobs", icon: "target" },
      { id: "goals", label: "Goals", icon: "flag" },
      { id: "page-mapping", label: "Page mapping", icon: "map" },
      { id: "tasks-setup", label: "Tasks", icon: "list-checks" },
    ] }] : []),
    ...(admin ? [{ label: "Access", items: [{ id: "sites", label: "Sites", icon: "web" }, { id: "users", label: "Users", icon: "user-cog" }] }] : []),
  ];
}

export const SETUP_TABS = new Set(setupSections().flatMap((s) => s.items.map((d) => d.id)));

/** Short labels for the collapsed rail, where labels sit under the icon. */
export const SHORT: Record<string, string> = {
  overview: "Overview", personas: "People", journeys: "Experience", pages: "Traffic", backlog: "Action",
  jobs: "Jobs", pains: "Pains", orgs: "Orgs", "page-mapping": "Mapping", "tasks-setup": "Tasks", "jtbd-setup": "Jobs",
  marketing: "Marketing", releases: "Releases", tracker: "Tracker",
};
