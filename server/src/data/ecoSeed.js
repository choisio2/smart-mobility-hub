/** tester 계정의 에코 기록 시드 (21.9). seed.js와 addEcoSeed.mjs가 함께 쓴다. */
import EcoActivity from "../models/EcoActivity.js";
import Reservation from "../models/Reservation.js";
import User from "../models/User.js";
import { RESERVATION_POINTS, levelOf, rawPoints } from "../utils/ecoRules.js";
import { addDaysKst } from "../utils/time.js";

// 예약이 모두 지나 자동 포인트가 붙어도 5,490점이라 레벨 9에 머물고,
// 다가오는 예약이 7건 이하면 5,350점 이상이라 "따릉이 15km" 한 번으로 레벨 10(5,500점)이 된다
const TARGET_POINTS = 5490;

// 목표 점수에 모자란 만큼을 도보 기록으로 나눠 채울 날. RECORDS의 도보와 겹치지 않아야 한다
const FILL_DAYS_AGO = [7, 4, 1];

const RECORDS = [
  { daysAgo: 52, type: "BIKE", distanceKm: 15 },
  { daysAgo: 50, type: "WALK", distanceKm: 7 },
  { daysAgo: 49, type: "EV_CHARGE", energyKwh: 33 },
  { daysAgo: 48, type: "BIKE", distanceKm: 19 },
  { daysAgo: 45, type: "WALK", distanceKm: 5 },
  { daysAgo: 45, type: "BIKE", distanceKm: 15 },
  { daysAgo: 44, type: "BIKE", distanceKm: 13 },
  { daysAgo: 43, type: "EV_CHARGE", energyKwh: 36 },
  { daysAgo: 41, type: "BIKE", distanceKm: 16.5 },
  { daysAgo: 39, type: "WALK", distanceKm: 6.5 },
  { daysAgo: 38, type: "BIKE", distanceKm: 11 },
  { daysAgo: 37, type: "EV_CHARGE", energyKwh: 26 },
  { daysAgo: 35, type: "BIKE", distanceKm: 20, memo: "서울숲 나들이" },
  { daysAgo: 34, type: "WALK", distanceKm: 5 },
  { daysAgo: 32, type: "BIKE", distanceKm: 14 },
  { daysAgo: 31, type: "EV_CHARGE", energyKwh: 42 },
  { daysAgo: 31, type: "BIKE", distanceKm: 13, memo: "퇴근길" },
  { daysAgo: 30, type: "WALK", distanceKm: 8, memo: "북촌 산책" },
  { daysAgo: 29, type: "BIKE", distanceKm: 12 },
  { daysAgo: 27, type: "WALK", distanceKm: 4 },
  { daysAgo: 26, type: "BIKE", distanceKm: 18 },
  { daysAgo: 25, type: "EV_CHARGE", energyKwh: 38 },
  { daysAgo: 24, type: "BIKE", distanceKm: 15 },
  { daysAgo: 23, type: "WALK", distanceKm: 6 },
  { daysAgo: 23, type: "BIKE", distanceKm: 14 },
  { daysAgo: 21, type: "BIKE", distanceKm: 9 },
  { daysAgo: 20, type: "WALK", distanceKm: 5.5 },
  { daysAgo: 20, type: "EV_CHARGE", energyKwh: 30 },
  { daysAgo: 19, type: "BIKE", distanceKm: 24, memo: "반포대교까지 왕복" },
  { daysAgo: 18, type: "WALK", distanceKm: 7, memo: "남산 둘레길" },
  { daysAgo: 17, type: "BIKE", distanceKm: 13 },
  { daysAgo: 16, type: "EV_CHARGE", energyKwh: 45, memo: "주말 나들이 전 충전" },
  { daysAgo: 15, type: "BIKE", distanceKm: 16 },
  { daysAgo: 15, type: "WALK", distanceKm: 5 },
  { daysAgo: 13, type: "BIKE", distanceKm: 12.5 },
  { daysAgo: 12, type: "BIKE", distanceKm: 11 },
  { daysAgo: 12, type: "WALK", distanceKm: 4.5 },
  { daysAgo: 11, type: "EV_CHARGE", energyKwh: 32 },
  { daysAgo: 10, type: "BIKE", distanceKm: 21, memo: "한강공원 라이딩" },
  { daysAgo: 10, type: "WALK", distanceKm: 4, memo: "점심 산책" },
  { daysAgo: 9, type: "EV_CHARGE", energyKwh: 35 },
  { daysAgo: 8, type: "BIKE", distanceKm: 14, memo: "출퇴근" },
  { daysAgo: 8, type: "WALK", distanceKm: 6 },
  { daysAgo: 6, type: "BIKE", distanceKm: 10.5 },
  { daysAgo: 5, type: "BIKE", distanceKm: 9.5 },
  { daysAgo: 5, type: "WALK", distanceKm: 6 },
  { daysAgo: 5, type: "EV_CHARGE", energyKwh: 40, memo: "공영주차장 급속 충전" },
  { daysAgo: 3, type: "BIKE", distanceKm: 18, memo: "여의도 왕복" },
  { daysAgo: 2, type: "BIKE", distanceKm: 17 },
  { daysAgo: 2, type: "WALK", distanceKm: 5 },
  { daysAgo: 2, type: "EV_CHARGE", energyKwh: 28 },
  { daysAgo: 1, type: "BIKE", distanceKm: 12 },
];

export async function seedEcoActivities(userId) {
  const reservations = await Reservation.countDocuments({ userId, status: "CONFIRMED" });
  const recorded = RECORDS.reduce((sum, record) => sum + rawPoints(record), 0);
  const rest = TARGET_POINTS - reservations * RESERVATION_POINTS - recorded;

  // 1km당 10점. 며칠에 고르게 나눠 하루 상한(150점)을 넘지 않게 한다
  const fills = FILL_DAYS_AGO.map((daysAgo, i) => ({
    daysAgo,
    type: "WALK",
    distanceKm: Math.floor((Math.max(rest, 0) + i) / FILL_DAYS_AGO.length) / 10,
  })).filter((record) => record.distanceKm > 0);
  const records = [...RECORDS, ...fills];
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
