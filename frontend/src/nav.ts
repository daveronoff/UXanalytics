// Navigation destinations, grouped as the expanded navigation rail shows them.
export interface Destination { id: string; label: string; icon: string }
export interface Section { label: string; items: Destination[] }

export function sections(hasOrgs: boolean): Section[] {
  return [
    { label: "Insights", items: [
      { id: "overview", label: "Overview", icon: "gauge" },
      { id: "personas", label: "Personas", icon: "users" },
      { id: "journeys", label: "Journeys", icon: "route" },
      { id: "jobs", label: "Jobs to be done", icon: "target" },
      { id: "pains", label: "Pains and needs", icon: "triangle-alert" },
      { id: "trends", label: "Trends", icon: "trending-up" },
      { id: "marketing", label: "Marketing", icon: "megaphone" },
      { id: "pages", label: "Pages", icon: "web" },
    ] },
    { label: "Action", items: [
      { id: "backlog", label: "Backlog", icon: "list-checks" },
      { id: "releases", label: "Releases", icon: "rocket" },
    ] },
    { label: "Evidence", items: [
      { id: "assumptions", label: "Assumptions", icon: "lightbulb" },
      ...(hasOrgs ? [{ id: "orgs", label: "Organisations", icon: "building-2" }] : []),
    ] },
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
      { id: "goals", label: "Goals", icon: "flag" },
      { id: "page-mapping", label: "Page mapping", icon: "map" },
      { id: "tasks-setup", label: "Tasks", icon: "list-checks" },
    ] }] : []),
    ...(admin ? [{ label: "Access", items: [{ id: "sites", label: "Sites", icon: "web" }, { id: "users", label: "Users", icon: "user-cog" }] }] : []),
  ];
}

export const SETUP_TABS = new Set(setupSections().flatMap((s) => s.items.map((d) => d.id)));

/** Short labels for the collapsed rail, where labels sit under the icon. */
export const SHORT: Record<string, string> = { jobs: "Jobs", pains: "Pains", orgs: "Orgs", "page-mapping": "Mapping", "tasks-setup": "Tasks", marketing: "Marketing", pages: "Pages", releases: "Releases", backlog: "Backlog", tracker: "Tracker" };
