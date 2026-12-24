/** 에코 포인트 집계: 기록 합계, 자동 예약 포인트, 하루 상한 재계산 (21.2, 21.5) */
import mongoose from "mongoose";
import EcoActivity from "../models/EcoActivity.js";
import Reservation from "../models/Reservation.js";
import { RESERVATION_POINTS, assignDailyPoints } from "../utils/ecoRules.js";
import { isPastSlot, todayKst } from "../utils/time.js";

// YYYY-MM-DD는 문자열 비교로 날짜 순서가 맞으므로 그 달의 처음과 끝만 정하면 된다
function monthRange(month) {
  return { $gte: `${month}-01`, $lte: `${month}-31` };
}

// ── 자동 예약 포인트 ──
// 이미 시작 시각이 지났고 취소되지 않은 예약. 저장하지 않고 매번 세므로 이중으로 쌓이지 않는다
export async function findUsedReservations(userId, month) {
  const date = { ...(month && monthRange(month)), $lte: todayKst() };
  const reservations = await Reservation.find({ userId, status: "CONFIRMED", date }).lean();
  return reservations.filter((r) => (!month || r.date.startsWith(month)) && isPastSlot(r.date, r.timeSlot));
}


// ── 합계 ──
export async function getTotalPoints(userId) {
  const [[sum], reservations] = await Promise.all([
    EcoActivity.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: null, points: { $sum: "$points" } } },
    ]),
    findUsedReservations(userId),
  ]);
  return (sum?.points ?? 0) + reservations.length * RESERVATION_POINTS;
}

export async function getMonthStats(userId, month) {
  const [rows, reservations] = await Promise.all([
    EcoActivity.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), date: monthRange(month) } },
      { $group: { _id: "$type", km: { $sum: "$distanceKm" }, count: { $sum: 1 } } },
    ]),
    findUsedReservations(userId, month),
  ]);
  const byType = Object.fromEntries(rows.map((row) => [row._id, row]));
  const roundKm = (km = 0) => Math.round(km * 10) / 10;
  return {
    bikeKm: roundKm(byType.BIKE?.km),
    bikeRecords: byType.BIKE?.count ?? 0, // 에코 시티의 자전거 수를 정한다 (21.3)
    walkKm: roundKm(byType.WALK?.km),
    evCharges: byType.EV_CHARGE?.count ?? 0,
    reservations: reservations.length,
  };
}


// ── 목록 ──
// 직접 쓴 기록과 자동 예약 항목을 합쳐 최신순으로 돌려준다
export async function listMonthActivities(userId, month) {
  const [activities, reservations] = await Promise.all([
    EcoActivity.find({ userId, date: monthRange(month) }).sort({ date: -1, createdAt: -1 }).lean(),
    findUsedReservations(userId, month),
  ]);
  const autoItems = reservations.map((r) => ({
    _id: `reservation-${r._id}`,
    type: "RESERVATION",
    date: r.date,
    timeSlot: r.timeSlot,
    stationName: r.stationName,
    points: RESERVATION_POINTS,
    auto: true,
  }));
  return [...activities.map((a) => ({ ...a, auto: false })), ...autoItems].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
}


// ── 하루 상한 ──
// 저장·수정·삭제 뒤에 그날 같은 종류를 처음부터 다시 매긴다.
// 앞 기록이 지워지면 상한에 걸려 0점이던 뒤 기록이 살아나야 하기 때문이다
export async function recalculateDay(userId, type, date) {
  const activities = await EcoActivity.find({ userId, type, date }).sort({ createdAt: 1, _id: 1 }).lean();
  const points = assignDailyPoints(type, activities);
  const updates = activities
    .map((activity, i) => ({ activity, points: points[i] }))
    .filter((item) => item.activity.points !== item.points)
    .map((item) => ({
      updateOne: { filter: { _id: item.activity._id, userId }, update: { $set: { points: item.points } } },
    }));
  if (updates.length > 0) await EcoActivity.bulkWrite(updates);
}
