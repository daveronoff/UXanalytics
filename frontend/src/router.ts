// Real URLs for every section: /personas, /trends?persona=charlie, /personas/charlie, /jobs/<task id>.
// The persona focus and the period are query parameters because they apply to every section, not just one:
// /jobs?persona=robin&period=month:2026-11. A custom period is "<from>_<to>" (ISO dates).
import type { ViewState } from "./legacy";

export const DEFAULT_TAB = "overview";

function decodeSafe(s: string): string {
  try { return decodeURIComponent(s); } catch { return s; }   // a malformed escape stays as typed
}

export function parse(loc: Location | URL = location): ViewState {
  // the item is percent-encoded in the path (/personas/group%3Acore), so decode it: group ids contain a colon
  const [, tab = "", rawItem = ""] = loc.pathname.match(/^\/([a-z-]*)\/?([^/]*)/) || [];
  const item = decodeSafe(rawItem);
  const qs = new URLSearchParams(loc.search), q = qs.get("persona");
  return { tab: tab || DEFAULT_TAB, scope: (tab === "personas" && item) || q || "all", item: tab !== "personas" ? item : "",
    period: qs.get("period") || "" };
}

export function format({ tab, scope, item, period }: ViewState): string {
  const qs = new URLSearchParams();
  let path: string;
  if (tab === "personas" && scope && scope !== "all") path = `/personas/${encodeURIComponent(scope)}`;
  else {
    path = tab === DEFAULT_TAB && !item ? "/" : item ? `/${tab}/${encodeURIComponent(item)}` : `/${tab}`;
    if (scope && scope !== "all") qs.set("persona", scope);
  }
  if (period) qs.set("period", period);
  const q = qs.toString();
  return q ? `${path}?${q}` : path;
}
