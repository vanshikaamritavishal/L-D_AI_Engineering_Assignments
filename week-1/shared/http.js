import express from "express";
import { getPort } from "./config.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));
  return app;
}

export function sendBadRequest(res, details) {
  return res.status(400).json({ error: "Invalid request", details });
}

export function sendUpstreamError(
  res,
  message = "The AI service could not produce a response. Please try again."
) {
  return res.status(502).json({ error: message });
}

export function finalizeApp(app) {
  app.use((req, res) => res.status(404).json({ error: "Not found" }));
  
  app.use((err, req, res, next) => {
    if (err?.type === "entity.parse.failed") {
      return res
        .status(400)
        .json({ error: "Invalid request", details: ["Request body must be valid JSON."] });
    }
    if (err?.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body too large" });
    }
    console.error("[server] Unhandled error:", err?.message ?? err);
    return res.status(500).json({ error: "Internal server error" });
  });
}

export function start(app, name, defaultPort) {
  const port = getPort(defaultPort);
  app.listen(port, () => console.log(`${name} listening on http://localhost:${port}`));
}
