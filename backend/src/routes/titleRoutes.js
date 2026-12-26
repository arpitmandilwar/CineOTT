import { Router } from "express";
import {
  getPublished,
  getFeaturedTitles,
  getOptions,
  getSuggestions,
  getRelated,
  getBySlug,
} from "../controllers/titleController.js";

const router = Router();
router.get("/", getPublished);
router.get("/featured", getFeaturedTitles);
router.get("/options", getOptions);
router.get("/suggest", getSuggestions);
router.get("/:slug/related", getRelated);
router.get("/:slug", getBySlug); // keep last

export default router;