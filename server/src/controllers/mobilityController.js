/** 모빌리티 공공 API 프록시 컨트롤러: 전기차·따릉이 목록/상세, 서울 전체 요약 (8.3) */
import { listEvStations, getEvStationDetail } from "../services/evService.js";
import { listBikeStations } from "../services/bikeService.js";
import { getMobilitySummary } from "../services/summaryService.js";
import { parseBounds } from "../utils/bounds.js";
import { AppError } from "../middlewares/errorHandler.js";

export async function listEv(req, res, next) {
  try {
    const bounds = parseBounds(req.query);
    const data = await listEvStations(bounds);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getEvDetail(req, res, next) {
  try {
    const result = await getEvStationDetail(req.params.statId);
    if (!result) {
      throw new AppError(404, "NOT_FOUND", "해당 충전소를 찾을 수 없습니다.");
    }
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function listBikes(req, res, next) {
  try {
    const bounds = parseBounds(req.query);
    const data = await listBikeStations(bounds);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getSummary(req, res, next) {
  try {
    const data = await getMobilitySummary();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
