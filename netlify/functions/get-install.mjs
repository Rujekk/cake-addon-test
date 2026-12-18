import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

// Researcher-only retrieval of a stored INSTALLED payload.
// Requires header x-capture-secret matching env CAPTURE_SECRET.
// Usage: ?workspaceId=<id> for the latest capture, or
//        ?key=installed-<workspaceId>-<receivedAt> for a history copy.
export default async (req) => {
  const secret = process.env.CAPTURE_SECRET;
  const provided = req.headers.get("x-capture-secret") || "";
  const ok =
    Boolean(secret) &&
    provided.length === secret.length &&
    timingSafeEqual(Buffer.from(provided), Buffer.from(secret));
  if (!ok) return new Response("forbidden", { status: 403 });
  const params = new URL(req.url).searchParams;
  const keyParam = params.get("key");
  const workspaceId = params.get("workspaceId");
  let key = null;
  if (keyParam && /^(installed|deleted)-[A-Za-z0-9:.\-]+$/.test(keyParam)) key = keyParam;
  else if (workspaceId) key = `installed-${workspaceId}`;
  if (!key) return new Response("workspaceId or key required", { status: 400 });
  const store = getStore("cake-addon");
  const payload = await store.get(key, { type: "json" });
  if (!payload) return new Response("not found", { status: 404 });
  return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
};
