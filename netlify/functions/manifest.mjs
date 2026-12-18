export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return new Response("method not allowed", { status: 405 });
  }
  const host = new URL(req.url).host;
  const manifest = {
    key: "elsanani-clockify-test-2026",
    name: "Elsanani Test Add-on",
    baseUrl: `https://${host}`,
    description: "Private test add-on owned by the researcher for CAKE.com bug bounty validation on researcher-owned workspaces only.",
    iconPath: "/icon.png",
    minimalSubscriptionPlan: "FREE",
    scopes: ["USER_READ", "WORKSPACE_READ"],
    lifecycle: [
      { path: "/lifecycle/installed", type: "INSTALLED" },
      { path: "/lifecycle/deleted", type: "DELETED" }
    ],
    components: [
      { type: "sidebar", label: "Elsanani Test", accessLevel: "ADMINS", path: "/sidebar.html", iconPath: "/icon.png" }
    ]
  };
  return Response.json(manifest, { headers: { "Cache-Control": "no-store" } });
};
