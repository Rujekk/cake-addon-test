import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  const payload = await req.json().catch(() => null);
  if (payload && payload.workspaceId) {
    const store = getStore("cake-addon");
    await store.delete(`installed-${payload.workspaceId}`);
  }
  return Response.json({ ok: true });
};
