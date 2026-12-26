import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PosterImage from "../../components/PosterImage.jsx";
import Trailer, { youtubeId } from "../../components/Trailer.jsx";
import StatusMessage from "../../components/StatusMessage.jsx";
import useFetch from "../../hooks/useFetch.js";
import { apiSend } from "../../services/api.js";

const LISTS = ["genres", "cast", "ottPlatforms"];
const FIELDS = [
  ["title", "Title *"],
  ["originalTitle", "Original title"],
  ["releaseYear", "Release year", "number"],
  ["releaseDate", "Release date", "date"],
  ["genres", "Genres (comma separated)"],
  ["language", "Language"],
  ["country", "Country"],
  ["director", "Director"],
  ["cast", "Cast (comma separated)"],
  ["duration", "Duration in minutes (per episode for series)", "number"],
  ["seasons", "Number of seasons", "number"],
  ["episodes", "Number of episodes", "number"],
  ["ottPlatforms", "OTT platforms (comma separated)"],
  ["ageRating", "Age rating"],
  ["synopsis", "Synopsis", "textarea"],
  ["posterUrl", "Poster image URL", "url"],
  ["backdropUrl", "Backdrop image URL", "url"],
  ["posterAttribution", "Poster attribution"],
  ["imageSource", "Image licence / source information", "textarea"],
  ["trailerUrl", "YouTube trailer URL", "url"],
];

function toForm(item = {}) {
  return Object.fromEntries(
    FIELDS.map(([name]) => {
      const value = item[name] ?? "";
      if (LISTS.includes(name)) return [name, (item[name] || []).join(", ")];
      return [name, name === "releaseDate" ? value.slice(0, 10) : String(value)];
    })
  );
}

function Editor({ id, type, item }) {
  const [form, setForm] = useState(() => toForm(item));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const isMovie = type === "movie";

  async function save(status) {
    const found = {};
    if (!form.title.trim()) found.title = "Title is required";
    if (form.trailerUrl.trim() && !youtubeId(form.trailerUrl.trim())) found.trailerUrl = "Enter a YouTube video URL";
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length) return setMessage("Please fix the highlighted fields.");

    const payload = { ...form, type, status };
    for (const name of LISTS) payload[name] = form[name].split(",").map((v) => v.trim()).filter(Boolean);

    setSaving(true);
    try {
      await apiSend(id ? "PUT" : "POST", id ? `/admin/titles/${id}` : "/admin/titles", payload);
      navigate("/admin");
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      setSaving(false);
    }
  }

  const fields = FIELDS.filter(([name]) => !isMovie || !["seasons", "episodes"].includes(name));

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save(item?.status || "draft");
      }}
    >
      <Link to="/admin" className="text-sm text-muted hover:text-gold">← Back</Link>
      <h1 className="mt-3 text-3xl font-extrabold">{id ? "Edit" : "Add"} {isMovie ? "Movie" : "Web Series"}</h1>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {fields.map(([name, label, kind = "text"]) => {
          const Input = kind === "textarea" ? "textarea" : "input";
          return (
            <label key={name} className={`block text-sm ${kind === "textarea" ? "sm:col-span-2" : ""}`}>
              <span className="text-muted">{label}</span>
              <Input
                type={kind === "textarea" ? undefined : kind}
                rows={kind === "textarea" ? 4 : undefined}
                value={form[name]}
                onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                aria-invalid={Boolean(errors[name])}
                className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 outline-none scheme-dark focus:border-gold"
              />
              {errors[name] && <span className="text-flame">{errors[name]}</span>}
            </label>
          );
        })}
      </div>

      <div className="mt-8 grid items-start gap-5 md:grid-cols-[10rem_1fr_1fr]">
        <div>
          <p className="mb-2 text-sm text-muted">Poster preview</p>
          <PosterImage src={form.posterUrl.trim()} alt="Poster preview" className="aspect-[2/3] w-40 rounded-xl" />
        </div>
        <div>
          <p className="mb-2 text-sm text-muted">Backdrop preview</p>
          <PosterImage src={form.backdropUrl.trim()} alt="Backdrop preview" className="aspect-video w-full rounded-xl" />
        </div>
        <div>
          <p className="mb-2 text-sm text-muted">Trailer preview</p>
          {youtubeId(form.trailerUrl.trim()) ? (
            <Trailer url={form.trailerUrl.trim()} title={form.title} />
          ) : (
            <p className="text-sm text-muted">Add a YouTube URL</p>
          )}
        </div>
      </div>

      {message && <p role="alert" className="mt-6 text-flame">{message}</p>}
      <div className="mt-8 flex flex-wrap gap-4">
        <button type="button" disabled={saving} onClick={() => save("draft")} className="btn-ghost disabled:opacity-50">
          {item?.status === "published" ? "Unpublish and save draft" : "Save as Draft"}
        </button>
        <button type="button" disabled={saving} onClick={() => save("published")} className="btn-primary disabled:opacity-50">
          {item?.status === "published" ? "Save changes" : "Publish"}
        </button>
      </div>
    </form>
  );
}

function EditLoader({ id }) {
  const { data, error, loading, retry } = useFetch(`/admin/titles/${id}`);
  if (error) return <StatusMessage message={error} onRetry={retry} />;
  if (loading || !data) return <div className="skeleton h-96" />;
  return <Editor key={id} id={id} type={data.data.type} item={data.data} />;
}

export default function TitleForm({ type }) {
  const { id } = useParams();
  return id ? <EditLoader id={id} /> : <Editor type={type} />;
}