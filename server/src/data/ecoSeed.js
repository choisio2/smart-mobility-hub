/** tester 계정의 에코 기록 시드 (21.9). seed.js와 addEcoSeed.mjs가 함께 쓴다. */
import EcoActivity from "../models/EcoActivity.js";
import Reservation from "../models/Reservation.js";
import User from "../models/User.js";
import { RESERVATION_POINTS, levelOf, rawPoints } from "../utils/ecoRules.js";
import { addDaysKst } from "../utils/time.js";

// 예약이 모두 지나 자동 포인트가 붙어도 990점이라 레벨 4에 머물고,
// 다가오는 예약이 2건 이하면 950점 이상이라 "따릉이 5km" 한 번으로 레벨 5(1,000점)가 된다
const TARGET_POINTS = 990;

const RECORDS = [
  { daysAgo: 13, type: "BIKE", distanceKm: 12.5, memo: "한강공원 라이딩" },
  { daysAgo: 12, type: "WALK", distanceKm: 4 },
  { daysAgo: 11, type: "EV_CHARGE", energyKwh: 32 },
  { daysAgo: 9, type: "BIKE", distanceKm: 14, memo: "출퇴근" },
  { daysAgo: 8, type: "WALK", distanceKm: 6 },
  { daysAgo: 6, type: "BIKE", distanceKm: 10.5 },
  { daysAgo: 5, type: "EV_CHARGE", energyKwh: 40, memo: "공영주차장 급속 충전" },
  { daysAgo: 3, type: "BIKE", distanceKm: 18, memo: "여의도 왕복" },
  { daysAgo: 2, type: "BIKE", distanceKm: 17 },
];

export async function seedEcoActivities(userId) {
  const reservations = await Reservation.countDocuments({ userId, status: "CONFIRMED" });
  const recorded = RECORDS.reduce((sum, record) => sum + rawPoints(record), 0);
  const rest = TARGET_POINTS - reservations * RESERVATION_POINTS - recorded;

  // 목표 점수에 모자란 만큼을 어제의 도보 기록으로 채운다 (1km당 10점)
  const records = rest > 0 ? [...RECORDS, { daysAgo: 1, type: "WALK", distanceKm: rest / 10 }] : RECORDS;
  const activities = records.map(({ daysAgo, ...record }) => ({
    ...record,
    userId,
    date: addDaysKst(-daysAgo),
    points: rawPoints(record),
  }));

  await EcoActivity.deleteMany({ userId });
  await EcoActivity.insertMany(activities);

  const points = activities.reduce((sum, activity) => sum + activity.points, 0);
  await User.updateOne({ _id: userId }, { $set: { cityLastSeenLevel: levelOf(points) } });
  return { count: activities.length, points };
}
