import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Session from "../models/Session.js";
import { authConfig, cookieOptions, COOKIE } from "../config/auth.js";
import { passwordError } from "../validators/password.js";

const sessionData = (payload) => ({
  email: payload.sub,
  csrfToken: payload.csrf,
  expiresAt: new Date(payload.exp * 1000),
});

export async function login(req, res) {
  const config = authConfig();
  if (!config.ready) {
    return res.status(503).json({ success: false, message: "Admin login is not configured" });
  }

  const { email, password } = req.body || {};
    if (
    typeof email !== "string" || typeof password !== "string" ||
    !email || !password || email.length > 254
  ) {
    return res.status(400).json({ success: false, message: "Enter a valid email and password" });
  }

  const problem = passwordError(password);
  if (problem) return res.status(400).json({ success: false, message: problem });
  // Always compare the password, so a wrong email takes the same time
  const passwordOk = await bcrypt.compare(password, config.hash);
  if (!passwordOk || email.trim().toLowerCase() !== config.email) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  req.clearAttempts?.();

  const jti = randomUUID();
  const token = jwt.sign(
    { csrf: randomBytes(32).toString("hex"), v: config.version },
    config.secret,
    { algorithm: "HS256", expiresIn: config.seconds, subject: config.email, jwtid: jti }
  );
  const payload = jwt.verify(token, config.secret, { algorithms: ["HS256"] });
  await Session.create({ jti, expiresAt: new Date(payload.exp * 1000) });

  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: config.seconds * 1000 });
  res.json({ success: true, data: sessionData(payload) });
}

export function me(req, res) {
  res.json({ success: true, data: sessionData(req.auth) });
}

export async function logout(req, res) {
  await Session.deleteOne({ jti: req.auth.jti });
  res.clearCookie(COOKIE, cookieOptions());
  res.json({ success: true });
}