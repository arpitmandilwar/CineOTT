// Keep in step with backend/src/validators/password.js
const MIN_CHARS = 8;
const MAX_BYTES = 72;

export function passwordError(password) {
  if ([...password].length < MIN_CHARS) return `Password must be at least ${MIN_CHARS} characters`;
  if (new TextEncoder().encode(password).length > MAX_BYTES) return `Password must be no more than ${MAX_BYTES} bytes`;
  return null;
}