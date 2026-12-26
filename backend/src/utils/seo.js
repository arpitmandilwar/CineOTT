import { SITE_NAME, PAGES } from "../../../frontend/src/utils/pages.js";

export const siteUrl = () =>
  (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:5173").replace(/\/+$/, "");

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function clip(value, max = 160) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

function absolute(url) {
  if (/^https?:\/\//i.test(url || "")) return url;
  return url?.startsWith("/") ? siteUrl() + url : undefined;
}

const person = (name) => ({ "@type": "Person", name });

export function pageSeo(path) {
  const page = PAGES[path];
  return { ...page, url: page.noindex ? undefined : siteUrl() + path };
}

// info comes from publicReviews(), so it only reflects PUBLISHED reviews
export function titleSeo(t, info) {
  const kind = t.type === "movie" ? "Movie" : "Web Series";
  const name = t.releaseYear ? `${t.title} (${t.releaseYear})` : t.title;
  const { rating, reviewed, updatedAt } = info;
  const url = `${siteUrl()}/title/${encodeURIComponent(t.slug)}`;
  const poster = absolute(t.posterUrl);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": t.type === "movie" ? "Movie" : "TVSeries",
    name: t.title,
    url,
    image: poster,
    description: clip(t.synopsis, 500) || undefined,
    genre: t.genres?.length ? t.genres : undefined,
    inLanguage: t.language || undefined,
    director: t.director ? person(t.director) : undefined,
    actor: t.cast?.length ? t.cast.map(person) : undefined,
    datePublished: t.releaseDate
      ? new Date(t.releaseDate).toISOString().slice(0, 10)
      : t.releaseYear?.toString(),
    contentRating: t.ageRating || undefined,
    numberOfSeasons: t.seasons || undefined,
    numberOfEpisodes: t.episodes || undefined,
  };

  if (rating !== null) {
    jsonLd.review = {
      "@type": "Review",
      author: { "@type": "Organization", name: SITE_NAME },
      dateModified: updatedAt ? updatedAt.toISOString() : undefined,
      reviewRating: { "@type": "Rating", ratingValue: rating, bestRating: 5, worstRating: 0 },
    };
  }

  return {
    title: `${name} ${reviewed ? "Review & Rating" : kind} | ${SITE_NAME}`,
    description: clip(t.synopsis || `${kind} details for ${name} on ${SITE_NAME}.`),
    url,
    image: absolute(t.backdropUrl) || poster,
    type: t.type === "movie" ? "video.movie" : "video.tv_show",
    jsonLd,
  };
}

// Puts the tags into index.html so link previews work without JavaScript
export function renderHead(template, seo) {
  const meta = (attr, key, value) =>
    value ? `<meta data-seo ${attr}="${key}" content="${escapeHtml(value)}">` : "";

  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    meta("name", "description", seo.description),
    meta("name", "robots", seo.noindex ? "noindex" : ""),
    seo.url ? `<link data-seo rel="canonical" href="${escapeHtml(seo.url)}">` : "",
    meta("property", "og:site_name", SITE_NAME),
    meta("property", "og:type", seo.type || "website"),
    meta("property", "og:title", seo.title),
    meta("property", "og:description", seo.description),
    meta("property", "og:url", seo.url),
    meta("property", "og:image", seo.image),
    meta("name", "twitter:card", seo.image ? "summary_large_image" : "summary"),
    seo.jsonLd
      ? `<script data-seo type="application/ld+json">${JSON.stringify(seo.jsonLd).replace(/</g, "\\u003c")}</script>`
      : "",
  ].filter(Boolean).join("\n    ");

  return template
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name=["']description["'][^>]*>/i, "")
    .replace("</head>", () => `    ${tags}\n  </head>`);
}