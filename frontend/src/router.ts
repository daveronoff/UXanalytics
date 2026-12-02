// Real URLs for every section: /personas, /trends?persona=charlie, /personas/charlie, /jobs/<task id>.
// The persona focus is a query parameter because it applies to every section, not just one.
import type { ViewState } from "./legacy";

export const DEFAULT_TAB = "overview";

export function parse(loc: Location | URL = location): ViewState {
  const [, tab = "", item = ""] = loc.pathname.match(/^\/([a-z-]*)\/?([\w-]*)/) || [];
  const q = new URLSearchParams(loc.search).get("persona");
  return { tab: tab || DEFAULT_TAB, scope: (tab === "personas" && item) || q || "all", item: tab !== "personas" ? item : "" };
}

export function format({ tab, scope, item }: ViewState): string {
  if (tab === "personas" && scope && scope !== "all") return `/personas/${encodeURIComponent(scope)}`;
  const path = tab === DEFAULT_TAB && !item ? "/" : item ? `/${tab}/${encodeURIComponent(item)}` : `/${tab}`;
  return scope && scope !== "all" ? `${path}?persona=${encodeURIComponent(scope)}` : path;
}
