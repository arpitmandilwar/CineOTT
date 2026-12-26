import { useLocation } from "react-router-dom";
import useSeo from "../hooks/useSeo.js";
import { PAGES } from "../utils/pages.js";

// Meta tags for every page except title pages (Details sets its own)
export default function RouteSeo() {
  const { pathname } = useLocation();
  const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";

  let seo = null;
  if (!path.startsWith("/title/")) {
    const name = /^\/admin(\/|$)/.test(path) ? "Admin" : "Page not found";
    const page = PAGES[path] || { title: `${name} | CineOTT`, noindex: true };
    seo = { ...page, url: page.noindex ? undefined : window.location.origin + path };
  }
  useSeo(seo);
  return null;
}