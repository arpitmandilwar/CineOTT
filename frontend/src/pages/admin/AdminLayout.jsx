import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { useAuth } from "./AuthContext.jsx";

const links = [
  ["dashboard", "Dashboard"],
  ["movies", "Manage Movies"],
  ["series", "Manage Web Series"],
  ["movies/add", "Add New Title"],
  ["reviews", "Manage Reviews"],
  ["drafts", "Drafts"],
  ["published", "Published Content"],
  ["settings", "Settings"],
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-line bg-surface p-4 md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between">
          <Logo />
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="rounded-lg border border-line px-3 py-1 md:hidden">
            {open ? "Close" : "Menu"}
          </button>
        </div>
        <nav className={`${open ? "block" : "hidden"} mt-6 space-y-1 md:block`}>
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              end
              to={`/admin/${to}`}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `block rounded-xl px-3 py-2 text-sm ${isActive ? "bg-white/10 text-gold" : "text-muted hover:text-white"}`}
            >
              {label}
            </NavLink>
          ))}
          <button
            onClick={() => logout().catch((err) => setError(err.message))}
            className="block w-full rounded-xl px-3 py-2 text-left text-sm text-flame"
          >
            Logout
          </button>
          {error && <p role="alert" className="px-3 text-xs text-flame">{error}</p>}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}