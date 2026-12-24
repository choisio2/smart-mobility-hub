/** 시드 데이터 생성 스크립트. 실행할 때마다 예약·찜·제휴·에코 데이터를 모두 지우고 다시 넣는다(멱등). 제휴 충전소만 추가하려면 scripts/addPartners.mjs, tester의 에코 기록만 다시 넣으려면 scripts/addEcoSeed.mjs를 쓴다. `node seed.js`로 실행 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "./src/config/env.js";
import User from "./src/models/User.js";
import Favorite from "./src/models/Favorite.js";
import Reservation from "./src/models/Reservation.js";
import PartnerStation from "./src/models/PartnerStation.js";
import { PARTNER_STATIONS } from "./src/data/partnerStations.js";
import { seedEcoActivities } from "./src/data/ecoSeed.js";
import EcoActivity from "./src/models/EcoActivity.js";
import { todayKst, addDaysKst } from "./src/utils/time.js";

const TESTER_EMAIL = "tester@demo.com";
const OTHER_EMAIL = "other@demo.com";
const DEMO_PASSWORD = "demo1234";

// ── 따릉이 대여소: 0단계 확인 응답 기준 (찜 시드용) ──
const BIKE_STATIONS = [
  { stationId: "ST-4", name: "망원역 1번출구 앞", lat: 37.5556488, lng: 126.9106293 },
  { stationId: "ST-5", name: "망원역 2번출구 앞", lat: 37.5549507, lng: 126.9108353 },
  { stationId: "ST-6", name: "합정역 1번출구 앞", lat: 37.5507393, lng: 126.9150848 },
];


// ── 지우기: 기존 시드 데이터를 모두 비운다 ──
async function clearAll() {
  await Promise.all([
    User.deleteMany({ email: { $in: [TESTER_EMAIL, OTHER_EMAIL] } }),
    Favorite.deleteMany({}),
    Reservation.deleteMany({}),
    PartnerStation.deleteMany({}),
    EcoActivity.deleteMany({}),
  ]);
}


// ── 채우기 ──
async function seedUsers() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [tester, other] = await User.create([
    { email: TESTER_EMAIL, passwordHash, nickname: "테스터" },
    { email: OTHER_EMAIL, passwordHash, nickname: "다른사용자" },
  ]);
  return { tester, other };
}

async function seedPartnerStations() {
  await PartnerStation.insertMany(PARTNER_STATIONS);
}

async function seedFavorites(tester) {
  const evFavorites = PARTNER_STATIONS.slice(0, 2).map((station) => ({
    userId: tester._id,
    type: "EV",
    targetId: station.statId,
    name: station.name,
    address: station.address,
    lat: station.lat,
    lng: station.lng,
  }));
  const bikeFavorites = BIKE_STATIONS.slice(0, 2).map((station) => ({
    userId: tester._id,
    type: "BIKE",
    targetId: station.stationId,
    name: station.name,
    lat: station.lat,
    lng: station.lng,
  }));
  await Favorite.insertMany([...evFavorites, ...bikeFavorites]);
}

async function seedReservations(tester, other) {
  const today = todayKst();
  const tomorrow = addDaysKst(1);
  const main = PARTNER_STATIONS[0];
  const second = PARTNER_STATIONS[1];

  // tester 예약: 마이페이지 조회·변경·취소 시연용
  await Reservation.create([
    { userId: tester._id, statId: main.statId, stationName: main.name, address: main.address, lat: main.lat, lng: main.lng, date: today, timeSlot: "10:00" },
    { userId: tester._id, statId: second.statId, stationName: second.name, address: second.address, lat: second.lat, lng: second.lng, date: tomorrow, timeSlot: "11:00" },
  ]);

  // other 예약: 대표 제휴 충전소의 특정 슬롯을 막아 "마감" 표시와 중복 예약 방지를 시연
  await Reservation.create([
    { userId: other._id, statId: main.statId, stationName: main.name, address: main.address, lat: main.lat, lng: main.lng, date: today, timeSlot: "14:00" },
    { userId: other._id, statId: main.statId, stationName: main.name, address: main.address, lat: main.lat, lng: main.lng, date: today, timeSlot: "15:00" },
    { userId: other._id, statId: main.statId, stationName: main.name, address: main.address, lat: main.lat, lng: main.lng, date: tomorrow, timeSlot: "14:00" },
  ]);
}


// ── 실행 ──
async function main() {
  await mongoose.connect(env.mongodbUri, { dbName: "smart-mobility" });
  console.log("[seed] DB 연결 성공");

  await clearAll();
  const { tester, other } = await seedUsers();
  await seedPartnerStations();
  await seedFavorites(tester);
  await seedReservations(tester, other);
  const eco = await seedEcoActivities(tester._id); // 예약 수를 세므로 예약 다음에 넣는다

  console.log(
    `[seed] 완료 — users: 2, partnerStations: ${PARTNER_STATIONS.length}, favorites: 4, reservations: 5, ecoActivities: ${eco.count}`,
  );
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("[seed] 실패:", err);
  process.exit(1);
});
