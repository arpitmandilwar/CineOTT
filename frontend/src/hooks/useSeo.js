import { useEffect } from "react";
import { SITE_NAME } from "../utils/pages.js";

// Keeps the <head> tags correct while moving between pages
export default function useSeo(seo) {
  const json = seo ? JSON.stringify(seo) : "";

  useEffect(() => {
    if (!json) return;
    const { title, description, url, image, noindex, jsonLd, type = "website" } = JSON.parse(json);

    document.title = title;
    document.head.querySelectorAll('[data-seo], meta[name="description"]').forEach((node) => node.remove());

    function add(tag, attributes, content) {
      const node = document.createElement(tag);
      node.setAttribute("data-seo", "");
      Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
      if (content) node.textContent = content;
      document.head.appendChild(node);
    }
    const meta = (attr, key, value) => value && add("meta", { [attr]: key, content: value });

    meta("name", "description", description);
    meta("name", "robots", noindex && "noindex");
    if (url) add("link", { rel: "canonical", href: url });
    meta("property", "og:site_name", SITE_NAME);
    meta("property", "og:type", type);
    meta("property", "og:title", title);
    meta("property", "og:description", description);
    meta("property", "og:url", url);
    meta("property", "og:image", image);
    meta("name", "twitter:card", image ? "summary_large_image" : "summary");
    if (jsonLd) add("script", { type: "application/ld+json" }, JSON.stringify(jsonLd));
  }, [json]);
}