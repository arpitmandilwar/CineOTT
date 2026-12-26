import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo.jsx";
import SearchBar from "./SearchBar.jsx";
import useFetch from "../hooks/useFetch.js";

const links = [
  { to: "/", label: "Home" },
  { to: "/movies", label: "Movies" },
  { to: "/series", label: "Web Series" },
  { to: "/watchlist", label: "Watchlist" },
];

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Uses the existing session check. A 401 simply means "not logged in".
  const { data, loading } = useFetch("/auth/status");
  const admin = data?.data.authenticated
    ? { to: "/admin/dashboard", label: "Admin Dashboard" }
    : { to: "/admin/login", label: "Admin Login" };

  const adminLink = (
    <Link
      to={admin.to}
      onClick={() => setOpen(false)}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-flame/60 px-4 py-2 text-sm font-semibold text-flame transition hover:bg-flame hover:text-ink ${loading ? "invisible" : ""}`}
    >
      <LockIcon />
      {admin.label}
    </Link>
  );

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur-lg">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3">
        <Link to="/" onClick={() => setOpen(false)} aria-label="CineOTT home">
          <Logo />
        </Link>
        <button
          className="grid size-10 place-items-center rounded-lg border border-line text-xl lg:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? "✕" : "☰"}
        </button>
        <ul className={`${open ? "flex animate-rise" : "hidden"} w-full flex-col gap-1 pt-3 lg:flex lg:w-auto lg:flex-row lg:pt-0`}>
          {links.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition ${
                    isActive ? "bg-white/10 text-gold" : "text-muted hover:text-white"
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
          <li className="px-3 py-2 lg:hidden">{adminLink}</li>
        </ul>
        <div className="mt-3 flex w-full items-center gap-3 lg:mt-0 lg:w-auto">
          <SearchBar className="w-full lg:w-48" />
          <div className="hidden lg:block">{adminLink}</div>
        </div>
      </nav>
    </header>
  );
}