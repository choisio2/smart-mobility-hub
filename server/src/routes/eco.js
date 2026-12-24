/** 에코 도시 라우트: 모두 인증 필요 (21.6) */
import { Router } from "express";
import { auth } from "../middlewares/auth.js";
import {
  getSummary,
  getLevels,
  listActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  updateSeenLevel,
} from "../controllers/ecoController.js";

const router = Router();

router.use(auth);
router.get("/summary", getSummary);
router.get("/levels", getLevels);
router.get("/activities", listActivities);
router.post("/activities", createActivity);
router.patch("/activities/:id", updateActivity);
router.delete("/activities/:id", deleteActivity);
router.patch("/seen-level", updateSeenLevel);

export default router;
