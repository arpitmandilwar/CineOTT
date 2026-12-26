import { Link } from "react-router-dom";
import StatusMessage from "../../components/StatusMessage.jsx";
import useFetch from "../../hooks/useFetch.js";

const cards = [
  ["movies", "Total Movies"],
  ["series", "Total Web Series"],
  ["published", "Published Titles"],
  ["drafts", "Draft Titles"],
  ["reviews", "Total Reviews"],
];

export default function Dashboard() {
  const { data, error, loading, retry } = useFetch("/admin/stats");

  return (
    <>
      <h1 className="text-3xl font-extrabold">Dashboard</h1>
      {loading && <div className="skeleton mt-8 h-40" />}
      {error && <StatusMessage message={error} onRetry={retry} />}
      {data && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
            {cards.map(([key, label]) => (
              <div key={key} className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-sm text-muted">{label}</p>
                <p className="mt-2 font-display text-4xl font-bold text-gold">{data.data[key]}</p>
              </div>
            ))}
          </div>
          <h2 className="mt-10 text-xl font-bold">Recently Added Content</h2>
          {data.data.recent.length === 0 ? (
            <p className="mt-3 text-muted">Nothing added yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
              {data.data.recent.map((item) => (
                <li key={item._id} className="flex flex-wrap justify-between gap-2 p-4">
                  <Link to={`/admin/movies/edit/${item._id}`} className="font-semibold hover:text-gold">{item.title}</Link>
                  <span className="text-sm text-muted">
                    {item.type === "movie" ? "Movie" : "Web Series"} · {item.status} · {new Date(item.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}