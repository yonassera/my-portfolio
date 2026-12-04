import app, { ensureReady } from "../server/src/server.js";

export default async function handler(req, res) {
  await ensureReady();
  return app(req, res);
}
