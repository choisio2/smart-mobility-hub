/** 예약 라우트: /reservations/slots(공개), 나머지는 인증 필요 */
import { Router } from "express";
import { auth, optionalAuth } from "../middlewares/auth.js";
import {
  getSlots,
  createReservation,
  listMyReservations,
  updateReservation,
  cancelReservation,
} from "../controllers/reservationController.js";

const router = Router();

router.get("/slots", optionalAuth, getSlots);
router.post("/", auth, createReservation);
router.get("/me", auth, listMyReservations);
router.patch("/:id", auth, updateReservation);
router.delete("/:id", auth, cancelReservation);

export default router;
