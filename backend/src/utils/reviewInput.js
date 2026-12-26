import { validateReview } from "../validators/reviewValidator.js";

export const fail = (status, message, errors) => Object.assign(new Error(message), { status, errors });

// Validated review fields, ready to save. Anything saved through here is out of 5.
export function checked(body) {
  const { data, errors } = validateReview(body);
  if (Object.keys(errors).length) throw fail(400, Object.values(errors).join(". "), errors);
  return { ...data, ratingScale: 5 };
}