/** tester 계정의 찜·예약 시드 (12장). seed.js와 addTesterSeed.mjs가 함께 쓴다. 이미 있는 것은 건드리지 않는다. */
import Favorite from "../models/Favorite.js";
import Reservation from "../models/Reservation.js";
import { addDaysKst } from "../utils/time.js";
import { PARTNER_STATIONS } from "./partnerStations.js";

// ── 찜 ──
const FAVORITE_EV_IDS = ["ME183004", "ME183009", "ME19A164", "HM001659", "SF001163", "CV000826"];

// 따릉이 대여소: 0단계 확인 응답 기준
const FAVORITE_BIKES = [
  { stationId: "ST-4", name: "망원역 1번출구 앞", lat: 37.5556488, lng: 126.9106293 },
  { stationId: "ST-5", name: "망원역 2번출구 앞", lat: 37.5549507, lng: 126.9108353 },
  { stationId: "ST-6", name: "합정역 1번출구 앞", lat: 37.5507393, lng: 126.9150848 },
  { stationId: "ST-7", name: "합정역 5번출구 앞", lat: 37.5500069, lng: 126.9148254 },
];


// ── 예약: day는 오늘 기준 날짜 차이 ──
const RESERVATIONS = [
  // 다가오는 예약: 조회·변경·취소 시연용
  { statId: "ME183004", day: 0, timeSlot: "10:00" },
  { statId: "ME183009", day: 1, timeSlot: "11:00" },
  { statId: "ME19A164", day: 2, timeSlot: "19:00" },
  { statId: "HM001659", day: 3, timeSlot: "13:00" },
  { statId: "SF001163", day: 5, timeSlot: "15:00" },
  // 지난 예약: 에코 자동 포인트(1건 20점)로도 쌓인다
  { statId: "ME19A164", day: -3, timeSlot: "18:00" },
  { statId: "ME183004", day: -6, timeSlot: "20:00" },
  { statId: "CV000826", day: -9, timeSlot: "12:00" },
  { statId: "SF001163", day: -14, timeSlot: "16:00" },
  { statId: "ME19A265", day: -18, timeSlot: "10:00" },
  { statId: "HM001659", day: -23, timeSlot: "14:00" },
  { statId: "ME183009", day: -31, timeSlot: "19:00" },
  { statId: "ME183004", day: -38, timeSlot: "11:00" },
  // 취소한 예약
  { statId: "CV004466", day: -11, timeSlot: "15:00", status: "CANCELLED" },
  { statId: "JA110170", day: 4, timeSlot: "17:00", status: "CANCELLED" },
];

function findStation(statId) {
  return PARTNER_STATIONS.find((station) => station.statId === statId);
}

export async function seedTesterFavorites(userId) {
  const favorites = [
    ...FAVORITE_EV_IDS.map((statId) => {
      const { name, address, lat, lng } = findStation(statId);
      return { type: "EV", targetId: statId, name, address, lat, lng };
    }),
    ...FAVORITE_BIKES.map(({ stationId, ...station }) => ({ type: "BIKE", targetId: stationId, ...station })),
  ];
  const result = await Favorite.bulkWrite(
    favorites.map(({ type, targetId, ...rest }) => ({
      updateOne: { filter: { userId, type, targetId }, update: { $setOnInsert: rest }, upsert: true },
    })),
  );
  return result.upsertedCount;
}

export async function seedTesterReservations(userId) {
  // 날짜가 "오늘" 기준이라 다른 날 다시 실행하면 계속 쌓인다. 이미 충분하면 넣지 않는다
  if ((await Reservation.countDocuments({ userId })) >= RESERVATIONS.length) return 0;

  const result = await Reservation.bulkWrite(
    RESERVATIONS.map(({ statId, day, timeSlot, status = "CONFIRMED" }) => {
      const { name, address, lat, lng } = findStation(statId);
      const slot = { statId, date: addDaysKst(day), timeSlot, status };
      const cancelled = status === "CANCELLED";
      return {
        updateOne: {
          // 확정 예약은 슬롯당 하나뿐이므로, 다른 사람이 잡은 슬롯이면 그대로 두고 넘어간다
          filter: cancelled ? { userId, ...slot } : slot,
          update: {
            $setOnInsert: {
              ...(cancelled ? { cancelledAt: new Date() } : { userId }),
              stationName: name,
              address,
              lat,
              lng,
            },
          },
          upsert: true,
        },
      };
    }),
  );
  return result.upsertedCount;
}
