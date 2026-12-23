// The discovery catalog (pages and events seen in the data, the sitemap and the site file), fetched once
// for editors and shared by the Setup pages. It turns catalog entries into <uxa-autocomplete> options
// and counts which known pages a pattern matches, so a rule shows its reach before it is saved.
import { html, nothing } from "lit";
import { getJson } from "../api";
import { legacy } from "../state";
import type { AutocompleteOption } from "../components/uxa-autocomplete";
import type { Data } from "./ui";

export interface CatalogPage { path: string; title: string; name: string; topic: string | null; stage: string | null; mapped: boolean; source: string; visitors: number | null }
export interface Catalog { events: Data[]; pages: CatalogPage[]; topics: string[]; goals: string[]; stages: string[]; k: number }

let cached: Promise<Catalog | null> | null = null;
// a new analysis (saving settings, switching sites) can change what the catalog holds
window.addEventListener("uxa:data", () => { cached = null; });

/** The catalog, or null for viewers and when it can't be loaded (the fields then work as plain inputs). */
export function loadCatalog(): Promise<Catalog | null> {
  if (!legacy()?.can("editor")) return Promise.resolve(null);
  if (!cached) cached = getJson("/api/settings/catalog").catch(() => { cached = null; return null; });
  return cached;
}

const EVENT_BADGE: Record<string, string> = { goal: "Goal event", interaction: "Interaction", raw: "Seen in GA4" };
const pageBadge = (p: CatalogPage) => (p.source === "sitemap" ? "Sitemap" : p.mapped ? "Mapped page" : "Unmapped");

/** Event options. `goal`: bare analytics event names for Setup › Goals. `spec`: the form tasks use,
 *  such as conversion:po_upload or copy:sku. */
export function eventOptions(cat: Catalog | null, form: "goal" | "spec"): AutocompleteOption[] {
  if (!cat) return [];
  const seen = new Set<string>(), out: AutocompleteOption[] = [];
  for (const e of cat.events) {
    if (form === "goal" && e.kind === "interaction") continue;
    const value = form === "goal" ? e.event_name : e.kind === "raw" ? `conversion:${e.event_name}` : e.name;
    if (seen.has(value)) continue;
    seen.add(value);
    out.push({ value, badge: EVENT_BADGE[e.kind] || "Event", count: e.visitors ?? null,
      title: e.kind === "raw" && form === "spec" ? "Counts once it is a goal in Studio › Goals" : undefined, keywords: e.event_name });
  }
  return out;
}

const EVENT_WORDS: Record<string, string> = { download: "any download", "copy:sku": "SKU copied", "copy:product_identifier": "product name copied",
  "product_finder:match": "product finder match", filter: "any filter", teaser_cta: "teaser click", form_submit: "any form sent", search: "any search", video_play: "video played" };
/** An event in words: conversion:purchase is “event purchase”, download is “any download”. */
export const eventWords = (spec: string) => EVENT_WORDS[spec] || `event ${spec.replace(/^conversion:/, "")}`;
/** A typed event name in the form goals and tasks store: a bare analytics name is a conversion. */
export const toSpec = (name: string, cat: Catalog | null) =>
  (name.includes(":") || name in EVENT_WORDS || cat?.events.some((e) => e.kind === "interaction" && e.name === name) ? name : `conversion:${name}`);

/** Page options: the path, with its title and topic to search by. `asPattern` offers ^/path$ values. */
export function pageOptions(cat: Catalog | null, asPattern = false): AutocompleteOption[] {
  const pages = cat?.pages || [], seen = new Map<string, number>();
  for (const p of pages) if (p.title) seen.set(p.title, (seen.get(p.title) || 0) + 1);
  // a title most pages share (usually the site name) says nothing: show the page name instead
  const useful = (t: string) => t && (seen.get(t) || 0) <= Math.max(3, pages.length * 0.1);
  return pages.map((p) => ({
    value: asPattern ? exactPattern(p.path) : p.path, label: asPattern ? undefined : p.path,
    title: useful(p.title) ? p.title : p.name !== p.path ? p.name : undefined, badge: pageBadge(p),
    count: p.visitors, keywords: [p.name, p.topic, p.stage].filter(Boolean).join(" "),
  }));
}

/** smooth scrolling unless the visitor asked for reduced motion */
export const smooth = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

export const topicOptions = (cat: Catalog | null, extra: string[] = []): AutocompleteOption[] =>
  [...new Set([...(cat?.topics || []), ...extra])].filter(Boolean).map((t) => ({ value: t }));

export const escapeRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const exactPattern = (path: string) => `^${escapeRx(path)}$`;
export const prefixPattern = (path: string) => {
  const parts = path.split("/").filter(Boolean);
  return `^/${parts.length > 1 ? parts.slice(0, -1).map(escapeRx).join("/") : escapeRx(parts[0] || "")}/`;
};

/** How many catalog pages match any of the patterns (Python-only syntax such as (?i:…) can't be previewed: null). */
export function matchCount(cat: Catalog | null, patterns: string | string[]): number | null {
  const list = (Array.isArray(patterns) ? patterns : [patterns]).map((p) => p.trim()).filter(Boolean);
  if (!cat || !list.length) return null;
  let rxs: RegExp[];
  try { rxs = list.map((p) => new RegExp(p)); } catch { return null; }
  return cat.pages.reduce((n, p) => n + (rxs.some((rx) => rx.test(p.path)) ? 1 : 0), 0);
}

/** A small badge with the live match count next to a pattern field. */
export function matchBadge(cat: Catalog | null, patterns: string | string[]) {
  if (!cat || !(Array.isArray(patterns) ? patterns.some((p) => p.trim()) : patterns.trim())) return nothing;
  const n = matchCount(cat, patterns);
  const text = n == null ? "Can't preview" : n === 0 ? "No known page" : `${n.toLocaleString("en-US")} known page${n === 1 ? "" : "s"}`;
  return html`<span role="status" class="m3-match-badge ${n === 0 ? "none" : ""}" title=${n == null ? "This pattern uses syntax only the server understands" : "Pages in the catalog that match"}>${text}</span>`;
}

/** Address match modes for page patterns: plain text, ^start, ^exact$ or a free regex. */
export type MatchMode = "contains" | "starts" | "exact" | "regex";
export const MATCH_MODES: [MatchMode, string][] = [["contains", "Contains"], ["starts", "Starts with"], ["exact", "Exact"], ["regex", "Regex"]];

export function modeOf(pattern: string): { mode: MatchMode; text: string } {
  const unesc = (s: string) => s.replace(/\\(.)/g, "$1");
  const plain = (s: string) => !/(?<!\\)[.*+?^${}()|[\]]/.test(s);
  if (/^\^.*\$$/.test(pattern) && plain(pattern.slice(1, -1))) return { mode: "exact", text: unesc(pattern.slice(1, -1)) };
  if (pattern.startsWith("^") && plain(pattern.slice(1))) return { mode: "starts", text: unesc(pattern.slice(1)) };
  if (plain(pattern)) return { mode: "contains", text: unesc(pattern) };
  return { mode: "regex", text: pattern };
}

export function toPattern(mode: MatchMode, text: string): string {
  if (mode === "regex") return text;
  const t = escapeRx(text.trim());
  return mode === "exact" ? (t ? `^${t}$` : "") : mode === "starts" ? (t ? `^${t}` : "") : t;
}

/** Inline check for a regex typed into an autocomplete. */
export const validRegex = (v: string): string | null => {
  try { new RegExp(v); return null; } catch { return /\(\?[a-zA-Z]/.test(v) ? null : "This isn't a valid pattern."; }
};

export const validEvent = (v: string) => (/^[\w.\-:]{1,80}$/.test(v) ? null : "Use letters, digits, _ . - and : only.");
export const sentence = (words: string) => words.charAt(0).toUpperCase() + words.slice(1);

/** A page pattern in words, for rules the server hasn't described yet. */
export function patternWords(pattern: string): string {
  const m = modeOf(pattern);
  return m.mode === "regex" ? `a page matching ${pattern}` : `a page ${m.mode === "exact" ? "at" : m.mode === "starts" ? "starting with" : "with"} “${m.text}”${m.mode === "contains" ? " in its address" : ""}`;
}
