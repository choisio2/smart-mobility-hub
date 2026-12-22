/** 찜 모델 (충전소·대여소 통합, type 필드로 구분) */
import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["EV", "BIKE"], required: true },
    targetId: { type: String, required: true }, // EV면 statId, BIKE면 stationId
    name: { type: String, required: true }, // 저장 시점의 이름 (비정규화)
    address: { type: String }, // BIKE는 없을 수 있음
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// 같은 대상 중복 찜 방지
favoriteSchema.index({ userId: 1, type: 1, targetId: 1 }, { unique: true });
// 마이페이지 목록 조회 정렬
favoriteSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Favorite", favoriteSchema);
