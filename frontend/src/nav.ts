// Navigation architecture: two separate areas.
//   Insights  7 destinations in the rail (2 named groups) plus "Trust & GDPR" at the rail's foot. A destination
//             that bundles several views shows them as visible tabs under the page headline.
//   Studio & Admin (/admin/...)  how things are measured, data sources and access, with its own rail in
//             3 named groups and a Setup health overview on /admin. Only editors and admins see it.
// Route tabs (the `tab` of the view state) stay the view ids: "pages", "jtbd-setup" and so on. router.ts
// turns them into URLs (/traffic is not a tab of its own; /admin/jtbd is the "jtbd-setup" tab).
export interface Destination { id: string; label: string; icon: string; short?: string }
/** a rail destination; `tabs` are the views it bundles, shown as tabs under the headline (first = default) */
export interface Group extends Destination { tabs?: Destination[] }
export interface Section { label: string; items: Destination[]; footer?: boolean }
export type Role = "viewer" | "editor" | "admin";

/** The 7 Insights destinations and their tabs. Each destination's `id` is its default view. */
export function insightGroups(_hasOrgs = true): { label: string; items: Group[] }[] {
  return [
    { label: "Pulse & traffic", items: [
      { id: "overview", label: "Overview", icon: "gauge" },
      { id: "trends", label: "Trends & impact", short: "Trends", icon: "trending-up", tabs: [
        { id: "trends", label: "Metric trends", icon: "trending-up" },
        { id: "releases", label: "Release & campaign impact", icon: "rocket" },
      ] },
      { id: "pages", label: "Traffic", icon: "web", tabs: [
        { id: "pages", label: "Pages", icon: "web" },
        { id: "marketing", label: "Channels & campaigns", icon: "megaphone" },
        { id: "orgs", label: "Organisations (B2B)", icon: "building-2" },
      ] },
    ] },
    { label: "People & UX", items: [
      { id: "personas", label: "Personas", icon: "users" },
      { id: "journeys", label: "Journeys", icon: "route" },
      { id: "jobs", label: "Jobs to be done", short: "Jobs", icon: "target" },
      { id: "backlog", label: "Pains & backlog", short: "Pains", icon: "triangle-alert", tabs: [
        { id: "backlog", label: "Prioritised backlog", icon: "list-checks" },
        { id: "pains", label: "By signal", icon: "triangle-alert" },
        { id: "needs", label: "Needs & search gaps", icon: "search-x" },
      ] },
    ] },
  ];
}

/** "Trust & GDPR" at the foot of the rail: open to every role, viewers included. */
export const TRUST: Group = { id: "assumptions", label: "Trust & GDPR", short: "Trust", icon: "shield-check", tabs: [
  { id: "assumptions", label: "Assumptions & confidence", icon: "lightbulb" },
  { id: "privacy", label: "Privacy & k-anonymity", icon: "lock" },
] };

/** Views reached from inside another view, not from the rail: they belong to that destination. */
const PARENT: Record<string, string> = { conversions: "overview" };

function allGroups(hasOrgs: boolean): Group[] {
  return [...insightGroups(hasOrgs).flatMap((s) => s.items), TRUST];
}

/** The rail destination that owns a view (Traffic owns Pages, Channels and Organisations). */
export function groupFor(tab: string, hasOrgs: boolean): Group | undefined {
  const key = PARENT[tab] || tab;
  return allGroups(hasOrgs).find((g) => g.id === key || g.tabs?.some((t) => t.id === key));
}

/** Every Insights view (for page titles and lookups). */
export function allDestinations(hasOrgs: boolean): Destination[] {
  return allGroups(hasOrgs).flatMap((g) => g.tabs?.length ? g.tabs : [g]);
}

/** The Insights rail: 2 named groups, then Trust & GDPR as a footer section. */
export function sections(hasOrgs: boolean): Section[] {
  return [...insightGroups(hasOrgs), { label: "Trust", items: [TRUST], footer: true }];
}

/** The 4 destinations of the bottom navigation bar on phones; the rest sit behind "More". */
export const BOTTOM_BAR = ["overview", "personas", "jobs", "backlog"];

/** Studio & Admin: each part shows only to the roles that may change it. Editors see the Setup health
 *  overview and the Measurement studio, admins everything. The issue tracker is left out for now
 *  (decision 2026-12-17); its backend stays for a later Jira link. */
export function adminSections(role: string = "admin"): Section[] {
  const admin = role === "admin", editor = admin || role === "editor";
  if (!editor) return [];
  return [
    { label: "Overview", items: [{ id: "admin", label: "Setup health", short: "Health", icon: "gauge" }] },
    { label: "Measurement studio", items: [
      { id: "page-mapping", label: "Page mapping", short: "Mapping", icon: "map" },
      { id: "goals", label: "Goals", icon: "flag" },
      { id: "jtbd-setup", label: "Jobs & tasks", short: "Jobs", icon: "target" },
      { id: "personas-setup", label: "Personas & sedcards", short: "Personas", icon: "users" },
      { id: "releases-setup", label: "Releases & campaigns", short: "Releases", icon: "rocket" },
    ] },
    ...(admin ? [
      { label: "Data & operations", items: [
        { id: "connectors", label: "Connectors", icon: "link" },
        { id: "alerts", label: "Alerts", icon: "bell" },
      ] },
      { label: "Governance & access", items: [
        { id: "sites", label: "Sites", icon: "web" },
        { id: "users", label: "Users & roles", short: "Users", icon: "user-cog" },
        { id: "privacy-ops", label: "GDPR operations & audit", short: "GDPR", icon: "shield-check" },
      ] },
    ] : []),
  ];
}

/** Short names for the collapsed rail's group headers (the full names don't fit in 80px). */
export const SHORT_SECTION: Record<string, string> = {
  "Measurement studio": "Studio", "Data & operations": "Data", "Governance & access": "Access", Overview: "",
};

/** Views of the admin area that open inside another one: a task's rules sit under Jobs & tasks. */
export const ADMIN_ALIAS: Record<string, string> = { "tasks-setup": "jtbd-setup" };

/** Every view of the admin area, whatever the role. */
export const ADMIN_TABS = new Set([...adminSections().flatMap((s) => s.items.map((d) => d.id)), ...Object.keys(ADMIN_ALIAS)]);

/** The role a view of the admin area needs (the server checks every change too). */
export const ADMIN_ROLE: Record<string, Role> = Object.fromEntries([...ADMIN_TABS].map((t) =>
  [t, adminSections("editor").some((s) => s.items.some((d) => d.id === (ADMIN_ALIAS[t] || t))) ? "editor" : "admin"]));

/** Where "Edit in Studio" in an Insights page header leads, for editors and admins. */
export const STUDIO_FOR: Record<string, { tab: string; item?: string; label: string }> = {
  jobs: { tab: "jtbd-setup", label: "Rate and edit the jobs" },
  releases: { tab: "releases-setup", label: "Log releases and campaigns" },
  pages: { tab: "page-mapping", label: "Map pages to stages" },
  journeys: { tab: "page-mapping", label: "Map pages to stages" },
  conversions: { tab: "goals", label: "Change the goals" },
};
