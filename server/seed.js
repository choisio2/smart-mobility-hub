/** 시드 데이터 생성 스크립트. 실행할 때마다 기존 시드 데이터를 지우고 다시 넣는다(멱등). `node seed.js`로 실행 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "./src/config/env.js";
import User from "./src/models/User.js";
import Favorite from "./src/models/Favorite.js";
import Reservation from "./src/models/Reservation.js";
import PartnerStation from "./src/models/PartnerStation.js";
import { todayKst, addDaysKst } from "./src/utils/time.js";

const TESTER_EMAIL = "tester@demo.com";
const OTHER_EMAIL = "other@demo.com";
const DEMO_PASSWORD = "demo1234";

// ── 제휴 충전소: 0단계에서 공공 API로 확인한 실제 서울 마포구 statId ──
const PARTNER_STATIONS = [
  { statId: "ME183004", name: "창천공영주차장", address: "서울특별시 마포구 노고산동 33-1, B3 28", lat: 37.55493, lng: 126.9389738, description: "창천공영주차장 지하 충전구역" },
  { statId: "ME183009", name: "스탠포드호텔코리아", address: "서울특별시 마포구 상암동 월드컵북로 58길 15, 지하4층 18", lat: 37.5823581, lng: 126.886648, description: "스탠포드호텔코리아 지하주차장" },
  { statId: "ME19A164", name: "마포중앙도서관", address: "서울특별시 마포구 성산로 128", lat: 37.5636424, lng: 126.9082864, description: "마포중앙도서관 지하 충전구역" },
  { statId: "ME19A245", name: "상암1 공영주차장", address: "서울특별시 마포구 성암로 197", lat: 37.5770112, lng: 126.8973596, description: "상암1 공영주차장" },
  { statId: "ME19A246", name: "Park M (주차복합빌딩)", address: "서울특별시 마포구 매봉산로 80", lat: 37.5783444, lng: 126.8941079, description: "Park M 주차복합빌딩 지하 2층" },
  { statId: "ME19A265", name: "양화진 공영주차장", address: "서울특별시 마포구 토정로 2", lat: 37.5455024, lng: 126.9114135, description: "양화진 공영주차장" },
  { statId: "ME19A601", name: "망원동 공영주차장1", address: "서울특별시 마포구 동교로1길 39", lat: 37.5550325, lng: 126.8977851, description: "망원동 공영주차장1" },
];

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

  console.log(
    `[seed] 완료 — users: 2, partnerStations: ${PARTNER_STATIONS.length}, favorites: 4, reservations: 5`,
  );
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("[seed] 실패:", err);
  process.exit(1);
});
