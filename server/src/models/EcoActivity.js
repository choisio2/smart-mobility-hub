/** 친환경 이동 기록 모델 (21.5). 충전기 예약 포인트는 저장하지 않고 요약할 때 예약에서 센다. */
import mongoose from "mongoose";
import { ACTIVITY_TYPES } from "../utils/ecoRules.js";

const ecoActivitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD, 한국 시간 기준 날짜
    distanceKm: { type: Number, min: 0.1, max: 100 }, // BIKE·WALK 필수 (컨트롤러에서 검증)
    energyKwh: { type: Number, min: 0, max: 200 }, // EV_CHARGE 선택
    memo: { type: String, maxlength: 100 },
    points: { type: Number, required: true, default: 0 }, // 서버가 계산한 값만 저장한다
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// 월별 목록, 하루 상한 계산
ecoActivitySchema.index({ userId: 1, date: -1 });

export default mongoose.model("EcoActivity", ecoActivitySchema);
