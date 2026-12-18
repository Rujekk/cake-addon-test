import { getStore } from "@netlify/blobs";

// DELETED lifecycle: record a tombstone instead of hard-deleting the stored
// INSTALLED payload. This endpoint is unauthenticated, so a hard delete would
// let anyone who learns the site URL + workspaceId wipe the one-time capture
// before retrieval. Per CAKE docs the installation tokens become invalid on
// delete, so retaining the record until manual purge after validation is the
// safer tradeoff for this private test add-on.
export default async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  const payload = await req.json().catch(() => null);
  if (payload && typeof payload.workspaceId === "string" && payload.workspaceId) {
    const store = getStore("cake-addon");
    await store.setJSON(`deleted-${payload.workspaceId}-${new Date().toISOString()}`, {
      ...payload,
      _receivedAt: new Date().toISOString(),
      _lifecycleTokenPresent: Boolean(req.headers.get("x-addon-lifecycle-token")),
    });
  }
  return Response.json({ ok: true });
};
