/** 예약 가능한 제휴 충전소 목록 (B안) */
import mongoose from "mongoose";

const partnerStationSchema = new mongoose.Schema(
  {
    statId: { type: String, required: true, unique: true }, // 공공 API 충전소 ID
    name: { type: String, required: true },
    address: { type: String },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    openHour: { type: Number, default: 9 },
    closeHour: { type: Number, default: 22 },
    description: { type: String },
  },
  { timestamps: true },
);

export default mongoose.model("PartnerStation", partnerStationSchema);
