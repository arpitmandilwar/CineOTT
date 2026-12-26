import cors from "cors";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import mongoose from "mongoose";
import titleRoutes from "./routes/titleRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import seoRoutes from "./routes/seoRoutes.js";
import { servePages } from "./middleware/pages.js";
import { requireDB } from "./middleware/requireDB.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const production = process.env.NODE_ENV === "production";
const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

app.disable("x-powered-by");
// How many proxies are in front of the app; decides which address the login limiter sees
if (production) app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS) || 1);

app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY" });
  // API answers are never cached, so rating changes show at once
  if (req.path.startsWith("/api")) res.set({ "Cache-Control": "no-store", "X-Robots-Tag": "noindex" });
  next();
});
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/titles", requireDB, titleRoutes); // public, GET only
app.use("/api/auth", requireDB, authRoutes);
app.use("/api/admin", requireDB, adminRoutes); // login required

app.use(seoRoutes); // /robots.txt and /sitemap.xml

// Single-service setup: if the React build is here, serve it too.
// With a separate static site there is no build on this server.
const dist = fileURLToPath(new URL("../../frontend/dist", import.meta.url));
if (production && existsSync(join(dist, "index.html"))) {
  app.use(express.static(dist, { index: false }));
  app.use(servePages(dist));
}

app.use(notFound);
app.use(errorHandler);

export default app;