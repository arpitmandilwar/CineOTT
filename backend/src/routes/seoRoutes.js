import { Router } from "express";
import Title from "../models/Title.js";
import Review from "../models/Review.js";
import SeasonReview from "../models/SeasonReview.js";
import { requireDB } from "../middleware/requireDB.js";
import { siteUrl, escapeHtml } from "../utils/seo.js";
import { PAGES } from "../../../frontend/src/utils/pages.js";

const router = Router();

// /admin and /api are not "Disallow"ed on purpose: crawlers must be able to
// read their noindex header.
router.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(`User-agent: *\nAllow: /\n\nSitemap: ${siteUrl()}/sitemap.xml\n`);
});

router.get("/sitemap.xml", requireDB, async (req, res) => {
  const titles = await Title.find({ status: "published" }).select("slug updatedAt").lean();
  const filter = { title: { $in: titles.map((t) => t._id) }, status: "published" };
  const reviews = await Promise.all(
    [Review, SeasonReview].map((Model) => Model.find(filter).select("title updatedAt").lean())
  );
  const reviewed = new Map(); // title id -> newest review change
  for (const r of reviews.flat()) {
    const id = String(r.title);
    if (!reviewed.has(id) || new Date(r.updatedAt) > new Date(reviewed.get(id))) reviewed.set(id, r.updatedAt);
  }

  const entry = (path, date) =>
    `  <url><loc>${escapeHtml(siteUrl() + path)}</loc>${
      date ? `<lastmod>${new Date(date).toISOString()}</lastmod>` : ""
    }</url>`;

  const pages = Object.keys(PAGES).filter((p) => !PAGES[p].noindex).map((p) => entry(p));
  const items = titles.map((t) => {
    const dates = [t.updatedAt, reviewed.get(String(t._id))].filter(Boolean).map((d) => new Date(d));
    return entry(`/title/${encodeURIComponent(t.slug)}`, dates.length ? Math.max(...dates) : null);
  });

  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages, ...items].join("\n")}\n</urlset>\n`
  );
});

export default router;