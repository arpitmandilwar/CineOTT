import TitleRow from "./TitleRow.jsx";
import Skeletons from "./Skeletons.jsx";
import useFetch from "../hooks/useFetch.js";

export default function RelatedTitles({ slug }) {
  const { data, loading } = useFetch(`/titles/${encodeURIComponent(slug)}/related`);
  if (loading) return <Skeletons />;
  if (!data?.data.length) return null;
  return <TitleRow heading="Related titles" titles={data.data} />;
}