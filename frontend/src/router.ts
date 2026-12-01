// Real URLs for every section: /personas, /trends?persona=charlie, /personas/charlie.
// The persona focus is a query parameter because it applies to every section, not just one.
import type { ViewState } from "./legacy";

export const DEFAULT_TAB = "overview";

export function parse(loc: Location | URL = location): ViewState {
  const [, tab = "", item = ""] = loc.pathname.match(/^\/([a-z-]*)\/?([\w-]*)/) || [];
  const q = new URLSearchParams(loc.search).get("persona");
  return { tab: tab || DEFAULT_TAB, scope: (tab === "personas" && item) || q || "all" };
}

export function format({ tab, scope }: ViewState): string {
  if (tab === "personas" && scope && scope !== "all") return `/personas/${encodeURIComponent(scope)}`;
  const path = tab === DEFAULT_TAB ? "/" : `/${tab}`;
  return scope && scope !== "all" ? `${path}?persona=${encodeURIComponent(scope)}` : path;
}
