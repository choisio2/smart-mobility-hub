/** 모빌리티 라우트: /mobility/ev, /mobility/ev/:statId, /mobility/bikes, /mobility/summary (인증 불필요) */
import { Router } from "express";
import { listEv, getEvDetail, listBikes, getSummary } from "../controllers/mobilityController.js";

const router = Router();

router.get("/ev/:statId", getEvDetail);
router.get("/ev", listEv);
router.get("/bikes", listBikes);
router.get("/summary", getSummary);

export default router;
