import { useState } from "react";
import { Link } from "react-router-dom";
import StatusMessage from "../../components/StatusMessage.jsx";
import useFetch from "../../hooks/useFetch.js";
import { apiSend } from "../../services/api.js";

export default function AdminList({ heading, type, status }) {
  const { data, error, loading, retry } = useFetch("/admin/titles");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(method, path) {
    setBusy(true);
    setActionError("");
    try {
      await apiSend(method, path);
      retry();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function remove(item) {
    if (window.confirm(`Delete "${item.title}" permanently?`)) run("DELETE", `/admin/titles/${item._id}`);
  }

  const items = data?.data.filter(
    (item) => (!type || item.type === type) && (!status || item.status === status)
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">{heading}</h1>
        <Link to={type === "series" ? "/admin/series/add" : "/admin/movies/add"} className="btn-primary">Add New Title</Link>
      </div>

      {actionError && <p role="alert" className="mt-4 text-flame">{actionError}</p>}
      {loading && <div className="skeleton mt-8 h-24" />}
      {error && <StatusMessage message={error} onRetry={retry} />}
      {items?.length === 0 && <p className="mt-8 text-muted">Nothing here yet.</p>}

      <ul className="mt-8 space-y-3">
        {items?.map((item) => (
          <li key={item._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-muted">
                {item.type === "movie" ? "Movie" : "Web Series"} · {item.releaseYear || "No year"} ·{" "}
                <span className={item.status === "published" ? "text-gold" : ""}>
                  {item.status === "published" ? "Published" : "Draft"}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <Link to={`/admin/movies/edit/${item._id}`} className="hover:text-gold">Edit</Link>
              <button
                disabled={busy}
                onClick={() => run("PATCH", `/admin/titles/${item._id}/${item.status === "published" ? "unpublish" : "publish"}`)}
                className="hover:text-gold disabled:opacity-50"
              >
                {item.status === "published" ? "Unpublish" : "Publish"}
              </button>
              {item.status === "published" && <Link to={`/title/${item.slug}`} className="hover:text-gold">View</Link>}
              <button disabled={busy} onClick={() => remove(item)} className="text-flame disabled:opacity-50">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}