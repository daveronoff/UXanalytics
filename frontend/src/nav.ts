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
    ] },
    { label: "Evidence", items: [{ id: "assumptions", label: "Assumptions", icon: "lightbulb" }] },
    { label: "Data", items: [
      ...(hasOrgs ? [{ id: "orgs", label: "Organisations", icon: "building-2" }] : []),
      { id: "connectors", label: "Connectors", icon: "link" },
      { id: "privacy", label: "Privacy", icon: "shield-check" },
    ] },
    { label: "Setup", items: [
      { id: "goals", label: "Goals", icon: "flag" },
      { id: "page-mapping", label: "Page mapping", icon: "map" },
      { id: "tasks-setup", label: "Tasks", icon: "list-checks" },
    ] },
  ];
}

/** Short labels for the collapsed rail, where labels sit under the icon. */
export const SHORT: Record<string, string> = { jobs: "Jobs", pains: "Pains", orgs: "Orgs", "page-mapping": "Pages", "tasks-setup": "Tasks" };
