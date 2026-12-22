/** 찜 CRUD: 충전소·대여소 통합, type 필드로 구분 (8.4) */
import Favorite from "../models/Favorite.js";
import { AppError } from "../middlewares/errorHandler.js";

const FAVORITE_TYPES = ["EV", "BIKE"];

// ── 목록 ──
export async function listMyFavorites(req, res, next) {
  try {
    const { type } = req.query;
    const filter = { userId: req.user.id };
    if (type) filter.type = type;

    const favorites = await Favorite.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: { favorites } });
  } catch (err) {
    next(err);
  }
}

// ── 추가 ──
export async function addFavorite(req, res, next) {
  try {
    const { type, targetId, name, address, lat, lng } = req.body;

    if (!FAVORITE_TYPES.includes(type)) {
      throw new AppError(400, "INVALID_INPUT", "type은 EV 또는 BIKE여야 합니다.");
    }
    if (!targetId || !name || lat == null || lng == null) {
      throw new AppError(400, "INVALID_INPUT", "targetId, name, lat, lng는 필수입니다.");
    }

    let favorite;
    try {
      favorite = await Favorite.create({ userId: req.user.id, type, targetId, name, address, lat, lng });
    } catch (err) {
      // 같은 대상(userId+type+targetId)을 또 찜하면 유니크 인덱스가 막는다.
      if (err.code === 11000) {
        throw new AppError(409, "ALREADY_FAVORITED", "이미 찜한 대상입니다.");
      }
      throw err;
    }

    res.status(201).json({ success: true, data: { favorite } });
  } catch (err) {
    next(err);
  }
}


// ── 해제 ──
// targetId만으로는 EV statId와 BIKE stationId가 우연히 겹칠 수 있어 type도 같이 받는다(8.4).
export async function removeFavorite(req, res, next) {
  try {
    const { type, targetId } = req.params;
    const result = await Favorite.deleteOne({ userId: req.user.id, type, targetId });
    if (result.deletedCount === 0) {
      throw new AppError(404, "NOT_FOUND", "찜 기록을 찾을 수 없습니다.");
    }
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}
