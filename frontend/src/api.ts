// Shared JSON API client for frontend views and components.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any;

export async function getJson(url: string): Promise<Json> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Something went wrong on the server (${r.status}). Try again`);
  return r.json();
}

export async function send(method: string, url: string, body?: Json): Promise<Json> {
  const r = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = typeof d.detail === "string"
      ? d.detail
      : d.detail?.message || `Something went wrong on the server (${r.status}). Try again`;
    const err = new Error(msg);
    if (d.detail?.check !== undefined) (err as Json).check = d.detail.check;
    throw err;
  }
  return d;
}
