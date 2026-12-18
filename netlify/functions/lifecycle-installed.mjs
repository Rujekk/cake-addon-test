import { getStore } from "@netlify/blobs";

// Receives the one-time INSTALLED lifecycle payload (contains authToken).
// Stores it in Netlify Blobs (private to this site). Never logs the token.
//
// Robustness rules (payload is supplied only once per installation):
// - Never reject a parseable payload: if workspaceId is missing/unexpected,
//   store it under a timestamped fallback key instead of returning 400 and
//   losing the token.
// - Keep an immutable timestamped history copy in addition to the
//   latest-pointer key, so an unauthenticated overwrite of the pointer
//   cannot destroy the original capture. (Lifecycle signature verification
//   is intentionally not enforced here: rejecting a genuine one-time
//   payload would lose the token; the site URL is unlisted and the payload
//   is retrieved promptly via the CAPTURE_SECRET-gated get-install.)
export default async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  const payload = await req.json().catch(() => null);
  if (!payload || typeof payload !== "object") return new Response("bad payload", { status: 400 });
  const receivedAt = new Date().toISOString();
  const record = {
    ...payload,
    _receivedAt: receivedAt,
    _lifecycleTokenPresent: Boolean(req.headers.get("x-addon-lifecycle-token")),
  };
  const store = getStore("cake-addon");
  const workspaceId =
    typeof payload.workspaceId === "string" && payload.workspaceId ? payload.workspaceId : null;
  if (workspaceId) {
    await store.setJSON(`installed-${workspaceId}-${receivedAt}`, record);
    await store.setJSON(`installed-${workspaceId}`, record);
  } else {
    await store.setJSON(`installed-unknown-${receivedAt}`, record);
  }
  return Response.json({ ok: true });
};
