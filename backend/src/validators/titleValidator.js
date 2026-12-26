const TEXT = {
  title: 200, originalTitle: 200, language: 100, country: 100, director: 100,
  synopsis: 5000, posterAttribution: 300, imageSource: 500, ageRating: 20,
};
const LISTS = ["genres", "cast", "ottPlatforms"];
const NUMBERS = {
  releaseYear: [1888, new Date().getFullYear() + 10],
  duration: [1, 1000],
  seasons: [1, 100],
  episodes: [1, 10000],
};
const URLS = ["posterUrl", "backdropUrl", "trailerUrl"];
const ALLOWED = [...Object.keys(TEXT), ...LISTS, ...Object.keys(NUMBERS), ...URLS, "type", "releaseDate", "status"];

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

function isHttpUrl(value) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function publishErrors(data) {
  const errors = {};
  if (!data.releaseYear) errors.releaseYear = "Release year is required to publish";
  if (!data.synopsis) errors.synopsis = "Synopsis is required to publish";
  if (!data.genres?.length) errors.genres = "Add at least one genre to publish";
  return errors;
}

export function validateTitle(body) {
  const errors = {};
  const data = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { data, errors: { body: "Send a JSON object" } };
  }

  for (const key of Object.keys(body)) {
    if (!ALLOWED.includes(key)) errors[key] = "Unknown field";
  }

  for (const [key, max] of Object.entries(TEXT)) {
    const value = body[key] ?? "";
    if (typeof value !== "string") errors[key] = "Must be text";
    else if (value.trim().length > max) errors[key] = `Maximum ${max} characters`;
    else data[key] = value.trim();
  }

  for (const key of LISTS) {
    const value = body[key] ?? [];
    if (!Array.isArray(value) || value.length > 50 || value.some((v) => typeof v !== "string" || v.length > 100)) {
      errors[key] = "Use up to 50 text values of 100 characters each";
    } else {
      data[key] = [...new Set(value.map((v) => v.trim()).filter(Boolean))];
    }
  }

  for (const [key, [min, max]] of Object.entries(NUMBERS)) {
    const value = body[key];
    if (value === undefined || value === null || value === "") data[key] = null;
    else if (!Number.isInteger(Number(value)) || Number(value) < min || Number(value) > max) {
      errors[key] = `Enter a whole number from ${min} to ${max}`;
    } else data[key] = Number(value);
  }

  for (const key of URLS) {
    const value = body[key] ?? "";
    if (typeof value !== "string" || (value.trim() && !isHttpUrl(value.trim()))) {
      errors[key] = "Enter a full http or https URL";
    } else data[key] = value.trim();
  }
  if (data.trailerUrl && !youtubeId(data.trailerUrl)) errors.trailerUrl = "Enter a YouTube video URL";

  if (!data.title && !errors.title) errors.title = "Title is required";

  if (["movie", "series"].includes(body.type)) data.type = body.type;
  else errors.type = "Choose movie or series";

  data.releaseDate = null;
  if (body.releaseDate) {
    const date = new Date(`${body.releaseDate}T00:00:00Z`);
    const valid = !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === body.releaseDate;
    if (!valid) errors.releaseDate = "Use a real date (YYYY-MM-DD)";
    else {
      data.releaseDate = date;
      const year = date.getUTCFullYear();
      if (data.releaseYear && data.releaseYear !== year) errors.releaseYear = "Year does not match the release date";
      else data.releaseYear = year;
    }
  }

  if (data.type === "movie") data.seasons = data.episodes = null;

  data.status = body.status ?? "draft";
  if (!["draft", "published"].includes(data.status)) errors.status = "Choose draft or published";
  if (data.status === "published") Object.assign(errors, publishErrors(data));

  return { data, errors };
}