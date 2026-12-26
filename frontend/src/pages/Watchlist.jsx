import { useState } from "react";
import { Link } from "react-router-dom";
import TitleRow from "../components/TitleRow.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import Skeletons from "../components/Skeletons.jsx";
import useFetch from "../hooks/useFetch.js";
import useWatchlist from "../hooks/useWatchlist.js";

function Saved({ slugs }) {
  // Fetch the list as it was on opening, so removing a card does not reload the page
  const [requested] = useState(() => slugs.map(encodeURIComponent).join(","));
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useFetch(`/titles?slugs=${requested}&page=${page}`);

  if (loading) return <Skeletons />;
  if (error) return <StatusMessage message={error} onRetry={retry} />;
  if (!data) return null;

  const shown = data.data.filter((t) => slugs.includes(t.slug));
  return (
    <>
      {shown.length ? (
        <TitleRow heading="Saved titles" titles={shown} />
      ) : (
        <StatusMessage message="No saved titles to show here. Some may no longer be available." />
      )}
      <Pagination page={page} pages={data.pages} onChange={setPage} />
    </>
  );
}

export default function Watchlist() {
  const { slugs } = useWatchlist();

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10">
      <h1 className="text-4xl font-extrabold">Watchlist</h1>
      <p className="mt-2 text-sm text-muted">Saved in this browser only.</p>
      {slugs.length ? (
        <Saved slugs={slugs} />
      ) : (
        <div className="mt-8">
          <p className="text-muted">Your watchlist is empty.</p>
          <Link to="/movies" className="btn-primary mt-4 inline-block">Browse movies</Link>
        </div>
      )}
    </div>
  );
}