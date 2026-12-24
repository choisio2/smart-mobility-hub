/** 서울 전체 요약: 지도와 같은 캐시를 써서 충전 가능 충전기 수와 대여 가능 따릉이 수를 합산한다 (8.3) */
import { listEvStations } from "./evService.js";
import { listBikeStations } from "./bikeService.js";

function sumAvailable(stations) {
  return stations.reduce((sum, station) => sum + (Number(station.available) || 0), 0);
}

// 둘 중 하나라도 목업이면 mock, 하나라도 캐시면 cache로 알린다
function mergeSource(...sources) {
  return ["mock", "cache"].find((source) => sources.includes(source)) ?? "live";
}

// GET /mobility/summary
export async function getMobilitySummary() {
  const [ev, bikes] = await Promise.all([listEvStations(null), listBikeStations(null)]);
  return {
    availableChargers: sumAvailable(ev.stations),
    availableBikes: sumAvailable(bikes.stations),
    // 더 오래된 쪽 시각을 써서 실제보다 최신처럼 보이지 않게 한다 (ISO 문자열이라 그대로 비교된다)
    updatedAt: ev.updatedAt < bikes.updatedAt ? ev.updatedAt : bikes.updatedAt,
    source: mergeSource(ev.source, bikes.source),
  };
}
