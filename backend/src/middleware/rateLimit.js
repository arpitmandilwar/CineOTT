const WINDOW = 15 * 60 * 1000;
const MAX = 5;
const attempts = new Map(); // held in memory, so a restart clears it

export function loginLimiter(req, res, next) {
  const now = Date.now();
  for (const [ip, entry] of attempts) if (entry.reset <= now) attempts.delete(ip);

  const entry = attempts.get(req.ip) || { count: 0, reset: now + WINDOW };
  if (entry.count >= MAX) {
    res.set("Retry-After", String(Math.ceil((entry.reset - now) / 1000)));
    return res.status(429).json({ success: false, message: "Too many attempts. Try again in 15 minutes." });
  }

  entry.count++;
  attempts.set(req.ip, entry);
  req.clearAttempts = () => attempts.delete(req.ip);
  next();
}