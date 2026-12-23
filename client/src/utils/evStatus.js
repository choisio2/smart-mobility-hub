/** 전기차 충전소 표시 규칙: 상태·타입 코드표, 혼잡도 기준, 급속/완속 구분 (6.2, 10.2) */
const CHARGER_TYPES = {
  "01": "DC차데모",
  "02": "AC완속",
  "03": "DC차데모+AC3상",
  "04": "DC콤보",
  "05": "DC차데모+DC콤보",
  "06": "DC차데모+AC3상+DC콤보",
  "07": "AC3상",
  "08": "DC콤보(완속)",
  "09": "NACS",
  "10": "DC콤보+NACS",
  "11": "DC콤보2(버스전용)",
};

const CHARGER_STATUS = {
  1: { label: "통신 이상", kind: "off" },
  2: { label: "사용 가능", kind: "available" },
  3: { label: "충전 중", kind: "charging" },
  4: { label: "운영 중지", kind: "off" },
  5: { label: "점검 중", kind: "off" },
  6: { label: "예약 중", kind: "off" },
};
const UNKNOWN_STATUS = { label: "확인 불가", kind: "off" };

const FAST_MIN_KW = 40; // 친환경자동차법 시행령의 급속충전시설 기준
const RELAXED_MIN_RATIO = 0.3;

// ── 충전기 1대 ──
export function chargerTypeLabel(chgerType) {
  return CHARGER_TYPES[chgerType] ?? "타입 미확인";
}

export function chargerStatus(stat) {
  return CHARGER_STATUS[stat] ?? UNKNOWN_STATUS;
}


// ── 충전소 전체 ──
// 충전기 목록에서 대수를 센다. 아직 못 받았으면 지도 목록에 있던 값을 쓴다
export function countChargers(station, chargers) {
  if (!chargers?.length) {
    return { available: station.available, charging: station.charging ?? 0, total: station.total };
  }
  const kinds = chargers.map((c) => chargerStatus(c.stat).kind);
  return {
    available: kinds.filter((k) => k === "available").length,
    charging: kinds.filter((k) => k === "charging").length,
    total: chargers.length,
  };
}

// 급속·완속이 섞인 충전소는 둘 다 돌려준다
export function speedTags(chargers = []) {
  const outputs = chargers.map((c) => Number(c.output)).filter((kw) => kw > 0);
  const tags = [];
  if (outputs.some((kw) => kw >= FAST_MIN_KW)) tags.push("급속");
  if (outputs.some((kw) => kw < FAST_MIN_KW)) tags.push("완속");
  return tags;
}

// 0대일 때는 충전 중인 곳(만석)과 고장·통신 이상인 곳(확인 불가)을 구분한다
export function congestionOf({ available, charging, total }) {
  if (available > 0) return available / total >= RELAXED_MIN_RATIO ? "relaxed" : "almostFull";
  return charging > 0 ? "full" : "unknown";
}


// ── 안내 문구 ──
export function openHoursLabel(useTime) {
  const text = useTime?.trim();
  return !text || text === "~" ? "정보 없음" : text;
}

export function parkingLabel(parkingFree) {
  if (parkingFree === "Y") return "무료";
  if (parkingFree === "N") return "유료";
  return "현장 확인";
}
