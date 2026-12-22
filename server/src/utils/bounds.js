/** 지도 화면 범위(bounds) 쿼리 처리 — 전기차·따릉이 공통 (8.3) */

// swLat, swLng, neLat, neLng가 모두 숫자로 들어왔을 때만 bounds를 적용한다.
// 하나라도 없거나 숫자가 아니면 전체 목록을 돌려준다(Postman 등으로 테스트하기 편하게).
export function parseBounds(query) {
  const { swLat, swLng, neLat, neLng } = query;
  if (swLat == null || swLng == null || neLat == null || neLng == null) return null;

  const nums = [swLat, swLng, neLat, neLng].map(Number);
  if (nums.some((n) => Number.isNaN(n))) return null;

  const [swLatNum, swLngNum, neLatNum, neLngNum] = nums;
  return { swLat: swLatNum, swLng: swLngNum, neLat: neLatNum, neLng: neLngNum };
}

export function withinBounds(lat, lng, bounds) {
  if (!bounds) return true;
  return lat >= bounds.swLat && lat <= bounds.neLat && lng >= bounds.swLng && lng <= bounds.neLng;
}
