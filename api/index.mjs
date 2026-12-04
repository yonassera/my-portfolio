export default async function handler(req, res) {
  try {
    const { default: app, ensureReady } = await import("../server/src/server.js");
    if (req.url === "/api/health") {
      return app(req, res);
    }
    await ensureReady();
    return app(req, res);
  } catch (err) {
    console.error("Serverless handler error:", err);
    return res.status(500).json({ error: err?.message || "Server initialization failed" });
  }
}
