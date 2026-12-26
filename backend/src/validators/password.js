export const MIN_CHARS = 8;
export const MAX_BYTES = 72; // bcrypt ignores anything longer

// Returns an error message, or null when the length is allowed
export function passwordError(password) {
  if ([...password].length < MIN_CHARS) return `Password must be at least ${MIN_CHARS} characters`;
  if (Buffer.byteLength(password, "utf8") > MAX_BYTES) return `Password must be no more than ${MAX_BYTES} bytes`;
  return null;
}