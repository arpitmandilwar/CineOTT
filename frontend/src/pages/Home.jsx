import Hero from "../components/Hero.jsx";
import TitleRow from "../components/TitleRow.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import Skeletons from "../components/Skeletons.jsx";
import useFetch from "../hooks/useFetch.js";

export default function Home() {
  const { data, error, loading, retry } = useFetch("/titles/featured");

  return (
    <>
      <Hero />
      <div className="mx-auto max-w-6xl px-4">
        {loading && <Skeletons />}
        {error && <StatusMessage message={error} onRetry={retry} />}
        {data && (
          <>
            <TitleRow heading="Featured Movies" titles={data.data.movies} />
            <TitleRow heading="Featured Web Series" titles={data.data.series} />
          </>
        )}
      </div>
    </>
  );
}