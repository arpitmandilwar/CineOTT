export const CATEGORIES = [
  ["story", "Story"],
  ["acting", "Acting"],
  ["direction", "Direction"],
  ["cinematography", "Cinematography"],
  ["music", "Background music"],
  ["screenplay", "Screenplay"],
  ["entertainment", "Entertainment"],
];

export const RECOMMENDATIONS = {
  must_watch: "Must Watch",
  recommended: "Recommended",
  average: "Average",
  skip: "Skip",
};

export const LANGUAGES = { en: "English", hi: "Hindi" };

export const hasValue = (v) => v !== null && v !== undefined && v !== "";

export const SCALE = 5;

// Empty is allowed in a draft; otherwise 0 to 5 with at most two decimals
export const validScore = (v) =>
  !hasValue(v) || (Number(v) >= 0 && Number(v) <= SCALE && Math.abs(v * 100 - Math.round(v * 100)) < 1e-9);

// Live preview only: the server calculates the real value the same way
export function cineottRating(ratings) {
  const values = CATEGORIES.map(([key]) => ratings[key]);
  if (!values.every((v) => hasValue(v) && validScore(v))) return null;
  const hundredths = values.reduce((sum, v) => sum + Math.round(Number(v) * 100), 0);
  return Math.round(hundredths / (values.length * 10)) / 10;
}