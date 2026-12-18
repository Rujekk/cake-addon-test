import { getStore } from "@netlify/blobs";

// Researcher-only retrieval of a stored INSTALLED payload.
// Requires header x-capture-secret matching env CAPTURE_SECRET.
export default async (req) => {
  const secret = process.env.CAPTURE_SECRET;
  if (!secret || req.headers.get("x-capture-secret") !== secret) {
    return new Response("forbidden", { status: 403 });
  }
  const workspaceId = new URL(req.url).searchParams.get("workspaceId");
  if (!workspaceId) return new Response("workspaceId required", { status: 400 });
  const store = getStore("cake-addon");
  const payload = await store.get(`installed-${workspaceId}`, { type: "json" });
  if (!payload) return new Response("not found", { status: 404 });
  return Response.json(payload);
};
