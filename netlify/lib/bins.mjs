import { getStore } from "@netlify/blobs";

export const FULL_AT = 80; // % fyldning der tæller som "fuld"
export const store = () => getStore({ name: "bins", consistency: "strong" });
export const newBin = (id) => ({ id, name: id, lat: null, lng: null, fill: 0, full: false, lastSeen: null, fullSince: null });
export const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

export async function allBins() {
  const s = store();
  const { blobs } = await s.list();
  return (await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })))).filter(Boolean);
}
