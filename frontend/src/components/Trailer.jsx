export function youtubeId(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^(www\.|m\.)/, "");
    let id = null;
    if (host === "youtu.be") id = url.pathname.slice(1);
    if (host === "youtube.com") {
      id = url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    }
    return /^[\w-]{11}$/.test(id || "") ? id : null;
  } catch {
    return null;
  }
}

export default function Trailer({ url, title }) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}`}
      title={`${title || "Title"} trailer`}
      allow="encrypted-media; picture-in-picture"
      allowFullScreen
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      className="aspect-video w-full rounded-2xl border border-line"
    />
  );
}