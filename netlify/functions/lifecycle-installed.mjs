import { getStore } from "@netlify/blobs";

// Receives the one-time INSTALLED lifecycle payload (contains authToken).
// Stores it in Netlify Blobs (private to this site). Never logs the token.
export default async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  const payload = await req.json().catch(() => null);
  if (!payload || !payload.workspaceId) return new Response("bad payload", { status: 400 });
  const store = getStore("cake-addon");
  await store.setJSON(`installed-${payload.workspaceId}`, payload);
  return Response.json({ ok: true });
};
