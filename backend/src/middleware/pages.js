import { readFile } from "node:fs/promises";
import { join } from "node:path";
import mongoose from "mongoose";
import Title from "../models/Title.js";
import { pageSeo, titleSeo, renderHead } from "../utils/seo.js";
import { publicReviews } from "../utils/titleRatings.js";
import { PAGES } from "../../../frontend/src/utils/pages.js";

const hidden = (title) => ({ title, noindex: true });

// Production only: sends index.html with the right meta tags and status code
export function servePages(dist) {
  let template;

  return async (req, res, next) => {
    if (!["GET", "HEAD"].includes(req.method) || /^\/api(\/|$)/.test(req.path)) return next();

    const path = req.path.replace(/\/+$/, "") || "/";
    const lower = path.toLowerCase();
    let status = 200;
    let seo;

    if (/^\/admin(\/|$)/.test(lower)) {
      seo = hidden("Admin | CineOTT");
    } else if (Object.hasOwn(PAGES, lower)) {
      seo = pageSeo(lower);
    } else if (/^\/title\/[^/]+$/i.test(path)) {
      if (mongoose.connection.readyState !== 1) {
        status = 503;
        seo = hidden("Temporarily unavailable | CineOTT");
      } else {
        let slug = path.split("/")[2];
        try {
          slug = decodeURIComponent(slug);
        } catch {
          /* bad encoding: it simply will not match */
        }
        const title = await Title.findOne({ slug, status: "published" }).lean();
        if (title) {
          seo = titleSeo(title, await publicReviews(title));
        }
      }
    }

    if (!seo) {
      status = 404;
      seo = hidden("Page not found | CineOTT");
    }
    if (seo.noindex) res.set("X-Robots-Tag", "noindex");

    template ??= await readFile(join(dist, "index.html"), "utf8");
    res.status(status).type("html").send(renderHead(template, seo));
  };
}