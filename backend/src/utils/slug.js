const RESERVED = ["featured", "options", "suggest"];

export function slugify(title, year) {
  const base = `${title} ${year || ""}`
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
  return base || "title";
}

export async function uniqueSlug(Model, title, year, ownId) {
  const base = slugify(title, year);
  let slug = base;
  for (let n = 2; ; n++) {
    const filter = ownId ? { slug, _id: { $ne: ownId } } : { slug };
    const taken = RESERVED.includes(slug) || (await Model.exists(filter));
    if (!taken) return slug;
    slug = `${base}-${n}`;
  }
}