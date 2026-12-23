/** 축소된 지도에서 가까운 장소를 격자 칸으로 묶는다. 마커 수천 개를 만들지 않고 칸 수만큼만 그리기 위한 것. */
const CELL_PX = 90; // 화면에서 묶음 하나가 차지하는 대략적인 크기
const METERS_PER_LAT = 111000;
const METERS_PER_LNG = 88000; // 서울 위도(약 37.5도) 기준

export const CLUSTER_MIN_LEVEL = 6; // 카카오맵은 레벨이 클수록 멀리서 본다

// 화면 범위 밖의 장소를 뺀다. 확대 직후 이전의 넓은 목록이 전부 낱개 마커로 그려지는 것을 막는다.
export function filterByBounds(stations, bounds) {
  if (!bounds) return [];
  return stations.filter(
    (s) => s.lat >= bounds.swLat && s.lat <= bounds.neLat && s.lng >= bounds.swLng && s.lng <= bounds.neLng,
  );
}

// 반환: [{ key, lat, lng, items }] — lat·lng는 묶인 장소들의 평균 위치
export function clusterByGrid(stations, level) {
  const cellMeters = CELL_PX * 2 ** (level - 3); // 레벨 3에서 1px이 약 1m, 한 단계마다 2배
  const cells = new Map();

  for (const station of stations) {
    const row = Math.floor((station.lat * METERS_PER_LAT) / cellMeters);
    const col = Math.floor((station.lng * METERS_PER_LNG) / cellMeters);
    const key = `${level}:${row}:${col}`;
    if (!cells.has(key)) cells.set(key, { key, latSum: 0, lngSum: 0, items: [] });
    const cell = cells.get(key);
    cell.latSum += station.lat;
    cell.lngSum += station.lng;
    cell.items.push(station);
  }

  return [...cells.values()].map(({ key, latSum, lngSum, items }) => ({
    key,
    lat: latSum / items.length,
    lng: lngSum / items.length,
    items,
  }));
}
