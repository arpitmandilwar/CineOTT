import { timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import Session from "../models/Session.js";
import { authConfig, COOKIE } from "../config/auth.js";

const deny = (res, status, message) => res.status(status).json({ success: false, message });

function readCookie(req, name) {
  const pair = (req.headers.cookie || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return pair ? pair.slice(name.length + 1) : null;
}

export async function requireAuth(req, res, next) {
  const config = authConfig();
  const token = readCookie(req, COOKIE);
  if (!config.ready || !token) return deny(res, 401, "Please log in");

  let payload;
  try {
    payload = jwt.verify(token, config.secret, { algorithms: ["HS256"] });
  } catch {
    return deny(res, 401, "Your session has expired. Please log in again.");
  }

  const current =
    payload.sub === config.email &&
    payload.v === config.version &&
    (await Session.exists({ jti: payload.jti, expiresAt: { $gt: new Date() } }));
  if (!current) return deny(res, 401, "Your session has ended. Please log in again.");

  req.auth = payload;
  next();
}

// The public site can be on another address than this server (Render static
// site with rewrite rules), so SITE_URL is accepted too
function allowedHosts(req) {
  const hosts = [req.get("host")];
  try {
    if (process.env.SITE_URL) hosts.push(new URL(process.env.SITE_URL).host);
  } catch {
    /* SITE_URL is not a valid address */
  }
  return hosts;
}

// Browsers send Origin on write requests; it must match this site
export function sameOrigin(req, res, next) {
  const origin = req.get("origin");
  if (origin) {
    let host = null;
    try {
      host = new URL(origin).host;
    } catch {
      /* invalid origin */
    }
    if (!allowedHosts(req).includes(host)) return deny(res, 403, "Forbidden: wrong origin");
  }
  next();
}

export function requireCsrf(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const sent = Buffer.from(req.get("x-csrf-token") || "");
  const expected = Buffer.from(req.auth.csrf);
  if (sent.length !== expected.length || !timingSafeEqual(sent, expected)) {
    return deny(res, 403, "Forbidden: invalid CSRF token. Reload the page.");
  }
  sameOrigin(req, res, next);
}