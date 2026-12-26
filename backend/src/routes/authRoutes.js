import { Router } from "express";
import { login, me, logout } from "../controllers/authController.js";
import { requireAuth, requireCsrf, sameOrigin } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimit.js";

const router = Router();
router.post("/login", sameOrigin, loginLimiter, login);

// Public: the navbar only needs yes or no, so a visitor gets 200, not 401.
// It runs the same check as the protected routes and returns no other data.
router.get("/status", async (req, res) => {
  let authenticated = false;
  const quiet = { status: () => quiet, json: () => quiet };
  await requireAuth(req, quiet, () => {
    authenticated = true;
  });
  res.json({ success: true, data: { authenticated } });
});

router.get("/me", requireAuth, me);
router.post("/logout", requireAuth, requireCsrf, logout);

export default router;