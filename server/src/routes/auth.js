/** 인증 라우트: /auth/signup, /auth/login, /auth/me */
import { Router } from "express";
import { signup, login, me } from "../controllers/authController.js";
import { auth } from "../middlewares/auth.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", auth, me);

export default router;
