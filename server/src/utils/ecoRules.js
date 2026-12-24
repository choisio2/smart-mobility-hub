/** 에코 포인트 규칙과 레벨 기준표 (21.2, 21.3). 포인트·레벨 계산은 모두 이 파일만 기준으로 한다. */

// ── 포인트 규칙 ──
// dailyCap: 같은 종류로 하루에 받을 수 있는 최대 포인트
export const ACTIVITY_RULES = {
  BIKE: { label: "따릉이", pointsPerKm: 10, dailyCap: 300 },
  WALK: { label: "도보", pointsPerKm: 10, dailyCap: 150 },
  EV_CHARGE: { label: "전기차 충전", pointsPerRecord: 30, dailyCap: 60 },
};
export const ACTIVITY_TYPES = Object.keys(ACTIVITY_RULES);

export const RESERVATION_POINTS = 20; // 지난 예약 중 취소되지 않은 것 1건당
export const MAX_DAYS_BACK = 30; // 최근 30일까지만 기록할 수 있다

// 상한을 적용하기 전 포인트
export function rawPoints({ type, distanceKm }) {
  const rule = ACTIVITY_RULES[type];
  return rule.pointsPerRecord ?? Math.round(distanceKm * rule.pointsPerKm);
}

// 같은 날·같은 종류의 기록에 순서대로 포인트를 나눠 준다. 상한을 넘는 만큼은 0점이다
export function assignDailyPoints(type, activities) {
  let remaining = ACTIVITY_RULES[type].dailyCap;
  return activities.map((activity) => {
    const points = Math.min(rawPoints(activity), remaining);
    remaining -= points;
    return points;
  });
}


// ── 레벨 ──
export const LEVELS = [
  { level: 1, points: 0, name: "빈 부지", unlock: "도로와 내 차" },
  { level: 2, points: 100, name: "새싹 마을", unlock: "나무 3그루" },
  { level: 3, points: 300, name: "잔디 마을", unlock: "공원 잔디와 덤불" },
  { level: 4, points: 600, name: "초록 동네", unlock: "따릉이 대여소" },
  { level: 5, points: 1000, name: "충전 동네", unlock: "전기차 충전소" },
  { level: 6, points: 1500, name: "호수 동네", unlock: "연못" },
  { level: 7, points: 2200, name: "작은 도시", unlock: "낮은 건물 3채" },
  { level: 8, points: 3000, name: "활기찬 도시", unlock: "고층 빌딩과 나무" },
  { level: 9, points: 4000, name: "달리는 도시", unlock: "넓은 도로와 달리는 자동차" },
  { level: 10, points: 5500, name: "에코 시티", unlock: "대관람차와 열기구" },
];

export function levelOf(points) {
  return LEVELS.findLast((item) => points >= item.points).level;
}

// 화면에 필요한 레벨 정보. 최고 레벨이면 다음 레벨 값은 null이다
export function levelInfo(points) {
  const level = levelOf(points);
  const current = LEVELS[level - 1];
  const next = LEVELS[level] ?? null;
  return {
    level,
    levelName: current.name,
    currentLevelPoints: current.points,
    nextLevelPoints: next?.points ?? null,
    nextUnlock: next?.unlock ?? null,
    unlockedLevels: LEVELS.slice(0, level).map((item) => item.level),
  };
}
