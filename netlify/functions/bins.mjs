// Dashboardets API: hent spande, placér/flyt, markér som tømt. Beskyttet af ADMIN_PASSWORD (hvis sat).
import { store, allBins, newBin, json } from "../lib/bins.mjs";

export const config = { path: ["/api/bins", "/api/bins/*"] };

export default async (req) => {
  const pw = Netlify.env.get("ADMIN_PASSWORD");
  if (pw && req.headers.get("x-admin") !== pw) return json({ error: "unauthorized" }, 401);

  const path = new URL(req.url).pathname.replace(/\/+$/, "");
  const s = store();

  if (path === "/api/bins" && req.method === "GET") return json(await allBins());

  if (path === "/api/bins" && req.method === "POST") {
    const { id, name, lat, lng } = await req.json().catch(() => ({}));
    if (!id || typeof lat !== "number" || typeof lng !== "number") return json({ error: "ugyldig forespørgsel" }, 400);
    const b = (await s.get(id, { type: "json" })) ?? newBin(id);
    Object.assign(b, { lat, lng });
    if (name) b.name = name;
    await s.setJSON(id, b);
    return json(b);
  }

  const m = path.match(/^\/api\/bins\/([^/]+)\/emptied$/);
  if (m && req.method === "POST") {
    const id = decodeURIComponent(m[1]);
    const b = await s.get(id, { type: "json" });
    if (!b) return json({ error: "ukendt skraldespand" }, 404);
    Object.assign(b, { fill: 0, full: false, fullSince: null });
    await s.setJSON(id, b);
    return json({ ok: true });
  }
  return json({ error: "ikke fundet" }, 404);
};
