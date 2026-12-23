/** 특정 좌표에서 가까운 따릉이 대여소를 찾는다 (충전소·대여소 상세 공용) */
import { listBikes } from "../api/mobilityApi.js";

const RADIUS_M = 1000;
const M_PER_LAT = 111320; // 위도 1도의 길이(m)

// 1km 안에서는 지구 곡면 오차가 거의 없어 평면으로 계산한다
function distanceM(a, b) {
  const dy = (a.lat - b.lat) * M_PER_LAT;
  const dx = (a.lng - b.lng) * M_PER_LAT * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(dx, dy);
}

// 1km 안의 대여소를 가까운 순서로 limit개까지. excludeId는 지금 보고 있는 대여소를 뺄 때 쓴다
export async function findNearbyBikes({ lat, lng }, { limit, excludeId } = {}) {
  const dLat = RADIUS_M / M_PER_LAT;
  const dLng = dLat / Math.cos((lat * Math.PI) / 180);
  const { stations, source } = await listBikes({
    swLat: lat - dLat,
    swLng: lng - dLng,
    neLat: lat + dLat,
    neLng: lng + dLng,
  });

  return stations
    .filter((s) => s.stationId !== excludeId)
    .map((s) => ({ ...s, distance: distanceM({ lat, lng }, s), isMock: source === "mock" }))
    .filter((s) => s.distance <= RADIUS_M)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}
