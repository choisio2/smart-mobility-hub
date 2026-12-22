/** 충전기 예약 모델. 핵심은 부분 유니크 인덱스로 동시 예약을 DB 레벨에서 막는 것. */
import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    statId: { type: String, required: true },
    stationName: { type: String, required: true }, // 비정규화
    address: { type: String }, // 비정규화
    lat: { type: Number },
    lng: { type: Number },
    date: { type: String, required: true }, // YYYY-MM-DD, 한국 시간 기준 날짜
    timeSlot: { type: String, required: true }, // HH:00, 09:00~21:00
    status: { type: String, enum: ["CONFIRMED", "CANCELLED"], default: "CONFIRMED" },
    cancelledAt: { type: Date },
  },
  { timestamps: true },
);

// 중복 예약 방지 (핵심 로직).
// CONFIRMED 상태인 문서끼리만 유니크가 적용된다 → 취소(CANCELLED)되면 인덱스 대상에서 빠져
// 같은 슬롯을 다른 사람이 다시 예약할 수 있다. 두 사람이 동시에 같은 슬롯을 눌러도
// "조회 후 저장" 방식과 달리 DB가 하나만 받아준다(경쟁 상태에 안전).
reservationSchema.index(
  { statId: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { status: "CONFIRMED" } },
);
// 마이페이지 목록 조회
reservationSchema.index({ userId: 1, date: -1, timeSlot: -1 });
// 슬롯 조회 (특정 충전소·날짜의 예약 현황)
reservationSchema.index({ statId: 1, date: 1, status: 1 });

export default mongoose.model("Reservation", reservationSchema);
