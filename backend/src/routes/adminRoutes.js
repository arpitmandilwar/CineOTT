import { Router } from "express";
import * as titles from "../controllers/adminController.js";
import * as reviews from "../controllers/reviewController.js";
import * as seasons from "../controllers/seasonController.js";
import { requireAuth, requireCsrf } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireCsrf); // applies to every route below

router.get("/stats", titles.stats);

router.get("/titles", titles.listAll);
router.post("/titles", titles.create);
router.get("/titles/:id", titles.getOne);
router.put("/titles/:id", titles.update);
router.delete("/titles/:id", titles.remove);
router.patch("/titles/:id/publish", titles.publish);
router.patch("/titles/:id/unpublish", titles.unpublish);

router.get("/reviews", reviews.listReviews);
router.post("/titles/:id/review", reviews.createReview);
router.put("/titles/:id/review", reviews.updateReview);
router.delete("/titles/:id/review", reviews.deleteReview);
router.patch("/titles/:id/review/publish", reviews.publishReview);
router.patch("/titles/:id/review/unpublish", reviews.unpublishReview);
router.post("/titles/:id/review/assign", seasons.assignReview);

router.post("/titles/:id/seasons", seasons.createSeason);
router.put("/titles/:id/seasons/:season", seasons.updateSeason);
router.delete("/titles/:id/seasons/:season", seasons.deleteSeason);
router.patch("/titles/:id/seasons/:season/publish", seasons.publishSeason);
router.patch("/titles/:id/seasons/:season/unpublish", seasons.unpublishSeason);

export default router;