/** 찜 라우트: /favorites/me, /favorites, /favorites/:type/:targetId (전부 인증 필요) */
import { Router } from "express";
import { auth } from "../middlewares/auth.js";
import { listMyFavorites, addFavorite, removeFavorite } from "../controllers/favoriteController.js";

const router = Router();

router.get("/me", auth, listMyFavorites);
router.post("/", auth, addFavorite);
router.delete("/:type/:targetId", auth, removeFavorite);

export default router;
