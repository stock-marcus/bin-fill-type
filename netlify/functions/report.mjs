// Modtager signalet fra ESP32: POST /api/report  {"id":"SP-001","fill":100}
// Accepterer også formulardata og GET ?id=SP-001 . Kun id = "jeg er fuld".
import { store, newBin, json, FULL_AT } from "../lib/bins.mjs";

export const config = { path: "/api/report" };
const pick = (o, keys) => { for (const k of keys) if (o[k] !== undefined) return o[k]; };

export default async (req) => {
  let data = {};
  if (req.method === "GET") data = Object.fromEntries(new URL(req.url).searchParams);
  else if (req.method === "POST") {
    const t = await req.text();
    try { data = JSON.parse(t); } catch { data = Object.fromEntries(new URLSearchParams(t)); }
  } else return json({ error: "method not allowed" }, 405);

  const key = Netlify.env.get("API_KEY");                      // sættes i Netlify → Environment variables
  if (key && (req.headers.get("x-api-key") || data.key) !== key) return json({ error: "unauthorized" }, 401);

  const id = String(pick(data, ["id", "bin_id", "binId", "device", "device_id"]) ?? "").trim();
  if (!id) return json({ error: "mangler id" }, 400);

  let fill = Number(pick(data, ["fill", "level", "fill_level", "percent"]));
  if (Number.isNaN(fill)) {
    const f = pick(data, ["full", "status", "state"]);
    fill = f === undefined || ["1", "true", "full", "fuld", "on"].includes(String(f).toLowerCase()) ? 100 : 0;
  }

  const s = store();
  const b = (await s.get(id, { type: "json" })) ?? newBin(id);
  const wasFull = b.full;
  b.fill = Math.max(0, Math.min(100, Math.round(fill)));
  b.lastSeen = Date.now();
  b.full = b.fill >= FULL_AT;
  if (b.full && !wasFull) b.fullSince = Date.now();
  if (!b.full) b.fullSince = null;
  await s.setJSON(id, b);
  return json({ ok: true });
};
