import { createHash } from "node:crypto";

export const COOKIE = "cineott_session";

export function authConfig() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const hash = (process.env.ADMIN_PASSWORD_HASH || "").trim();
  const secret = process.env.JWT_SECRET || "";
  const minutes = Number(process.env.SESSION_MINUTES) || 120;

  return {
    email,
    hash,
    secret,
    seconds: Math.round(minutes * 60),
    ready: Boolean(email) && /^\$2[aby]\$\d\d\$.{53}$/.test(hash) && secret.length >= 32,
    // Changes when the email or password changes, which ends old sessions
    version: createHash("sha256").update(`${email}:${hash}`).digest("hex").slice(0, 16),
  };
}

export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/api",
});