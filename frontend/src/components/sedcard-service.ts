// Pure data helpers, normalization, download, and API persistence for persona sedcards.
import { getJson, send } from "../api";
import type { Data } from "../views/ui";

export type Sedcard = Record<string, unknown>;

export const CORE_KEYS = new Set([
  "name", "title", "role", "description", "goals", "key_pages", "channels", "devices", "age", "gender",
]);

export function cloneCards(cards: Sedcard[]): Sedcard[] {
  return JSON.parse(JSON.stringify(cards || []));
}

export function asStr(v: unknown): string {
  return v == null ? "" : String(v);
}

export function asList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x));
  if (typeof v === "string" && v.trim()) return [v.trim()];
  return [];
}

export function niceLabel(key: string): string {
  const spaced = key.replace(/_/g, " ").trim();
  return spaced ? spaced[0].toUpperCase() + spaced.slice(1) : key;
}

export function cardIndexFromId(cardId?: string | number | null): number {
  if (typeof cardId === "number") return cardId;
  if (!cardId) return 0;
  const m = String(cardId).match(/^team_(\d+)$/);
  return m ? Number(m[1]) : 0;
}

export function blankCard(): Sedcard {
  return { name: "", title: "", role: "", description: "", goals: [], key_pages: [], channels: [], devices: [] };
}

/** Normalize a draft card before saving: trim strings, drop empty lines, keep unknown fields intact. */
export function normalizeCard(c: Sedcard): Sedcard {
  const out: Sedcard = {};
  for (const [k, v] of Object.entries(c)) {
    if (k === "goals" || k === "key_pages" || k === "channels" || k === "devices") {
      const list = Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
      if (list.length) out[k] = list;
    } else if (CORE_KEYS.has(k)) {
      const s = asStr(v).trim();
      if (s) out[k] = s;
    } else if (Array.isArray(v) && v.every((x) => typeof x === "string")) {
      const list = v.map((x) => x.trim()).filter(Boolean);
      if (list.length) out[k] = list;
    } else if (typeof v === "string") {
      const s = v.trim();
      if (s) out[k] = s;
    } else if (v !== undefined && v !== null) {
      out[k] = v;
    }
  }
  return out;
}

export function downloadSedcardsJson(cards: Sedcard[]) {
  const payload = { personas: cards.map(normalizeCard) };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: "persona-sedcards.json" });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const fetchSedcards = (): Promise<Sedcard[]> => getJson("/api/persona-cards") as Promise<Sedcard[]>;
export const saveSedcards = (personas: Sedcard[]): Promise<Data> => send("PUT", "/api/persona-cards", { personas });
