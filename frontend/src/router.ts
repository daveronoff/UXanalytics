// Real URLs for every section: /personas, /trends?persona=charlie, /personas/charlie, /jobs/<task id>.
// The persona focus and the period are query parameters because they apply to every section, not just one:
// /jobs?persona=robin&period=month:2026-11. A custom period is "<from>_<to>" (ISO dates).
// The admin area lives under /admin: /admin is the Setup health overview, /admin/jtbd the "jtbd-setup" view,
// /admin/tasks/<task id> one task's rules. The old setup URLs (/connectors, /jtbd-setup/<id>) still open.
import type { ViewState } from "./legacy";

export const DEFAULT_TAB = "overview";

/** view id -> its path under /admin (keep in step with ADMIN_PATHS in uxa/schemas.py and uxa/web/app.js) */
export const ADMIN_PATH: Record<string, string> = {
  admin: "", "page-mapping": "page-mapping", goals: "goals", "jtbd-setup": "jtbd", "tasks-setup": "tasks",
  connectors: "connectors", alerts: "alerts", sites: "sites", users: "users",
};
const ADMIN_VIEW: Record<string, string> = Object.fromEntries(Object.entries(ADMIN_PATH).map(([k, v]) => [v, k]));
/** old URLs that now open another view: the issue tracker is left out of the admin area for now */
const RENAMED: Record<string, string> = { tracker: "admin" };

function decodeSafe(s: string): string {
  try { return decodeURIComponent(s); } catch { return s; }   // a malformed escape stays as typed
}

export function parse(loc: Location | URL = location): ViewState {
  const qs = new URLSearchParams(loc.search), q = qs.get("persona");
  const admin = loc.pathname.match(/^\/admin(?:\/([a-z-]*))?\/?([^/]*)/);
  if (admin) {
    const [, seg = "", rawItem = ""] = admin;
    return { tab: RENAMED[seg] || ADMIN_VIEW[seg] || "admin", scope: "all", item: decodeSafe(rawItem), period: "" };
  }
  // the item is percent-encoded in the path (/personas/group%3Acore), so decode it: group ids contain a colon
  const [, rawTab = "", rawItem = ""] = loc.pathname.match(/^\/([a-z-]*)\/?([^/]*)/) || [];
  const tab = RENAMED[rawTab] || rawTab;
  const item = decodeSafe(rawItem);
  return { tab: tab || DEFAULT_TAB, scope: (tab === "personas" && item) || q || "all", item: tab !== "personas" ? item : "",
    period: qs.get("period") || "" };
}

/** the path of a view, without the persona and period: /admin/jtbd, /jobs/<task id>, / */
export function pathFor(tab: string, item = ""): string {
  const it = item ? `/${encodeURIComponent(item)}` : "";
  if (tab in ADMIN_PATH) return `/admin${ADMIN_PATH[tab] ? `/${ADMIN_PATH[tab]}` : ""}${it}`;
  return tab === DEFAULT_TAB && !item ? "/" : `/${tab}${it}`;
}

export function format({ tab, scope, item, period }: ViewState): string {
  const qs = new URLSearchParams();
  let path: string;
  if (tab === "personas" && scope && scope !== "all") path = `/personas/${encodeURIComponent(scope)}`;
  else {
    path = pathFor(tab, item);
    if (scope && scope !== "all" && !(tab in ADMIN_PATH)) qs.set("persona", scope);
  }
  if (period && !(tab in ADMIN_PATH)) qs.set("period", period);
  const q = qs.toString();
  return q ? `${path}?${q}` : path;
}
