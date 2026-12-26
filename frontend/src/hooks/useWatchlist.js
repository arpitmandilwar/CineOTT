import { useSyncExternalStore } from "react";

const KEY = "cineott:watchlist";
const MAX = 100;
const listeners = new Set();

function read() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((s) => typeof s === "string" && s))].slice(-MAX);
  } catch {
    return [];
  }
}

// One shared list, so every card and page stays in step
let slugs = read();
const notify = () => listeners.forEach((listener) => listener());

window.addEventListener("storage", (event) => {
  if (event.key === KEY || event.key === null) {
    slugs = read(); // changed in another tab
    notify();
  }
});

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function toggle(slug) {
  slugs = slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug].slice(-MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {
    /* storage is blocked: keep it for this visit only */
  }
  notify();
}

export default function useWatchlist() {
  const current = useSyncExternalStore(subscribe, () => slugs);
  return { slugs: current, toggle };
}