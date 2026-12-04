import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import apiRoutes from "./routes/index.js";
import { seedIfEmpty } from "./utils/seed.js";
import { notFound, errorHandler } from "./middleware/error.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.set("trust proxy", 1);

app.use(
  cors({
    origin: [env.clientUrl, "http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// Public static assets (images, CVs)
app.use(
  "/images",
  express.static(path.resolve(__dirname, "../public/images"), { maxAge: "30d" }),
);
app.use(
  "/cv",
  express.static(path.resolve(__dirname, "../public/cv"), {
    maxAge: "7d",
    setHeaders: (res) => {
      res.setHeader("Content-Disposition", "inline");
    },
  }),
);

if (process.env.VERCEL) {
  app.use("/api", async (req, res, next) => {
    try {
      await ensureReady();
      next();
    } catch (err) {
      next(err);
    }
  });
}

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api", apiRoutes);
app.use("/api", notFound);

if (env.isProd && !process.env.VERCEL) {
  const dist = path.resolve(__dirname, "../../client/dist");
  app.use(express.static(dist));
  app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
} else if (!env.isProd) {
  app.get(["/", "/manage-profile", "/manage-profile/*"], (req, res) => {
    res.redirect(`${env.clientUrl}${req.originalUrl}`);
  });
}

app.use(notFound);
app.use(errorHandler);

let readyPromise = null;
export function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDB();
      await seedIfEmpty();
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

if (!process.env.VERCEL) {
  ensureReady()
    .then(() => {
      app.listen(env.port, () =>
        console.log(`Server listening on http://localhost:${env.port}`),
      );
    })
    .catch((err) => {
      console.error("Failed to start:", err);
      process.exit(1);
    });
}

export default app;
