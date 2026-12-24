/** 에코 기록의 종류 이름과 제목 문구 */
export const ECO_TYPES = [
  { value: "BIKE", label: "따릉이" },
  { value: "WALK", label: "도보" },
  { value: "EV_CHARGE", label: "전기차 충전" },
];

// 예: "따릉이 3.2km", "전기차 충전 40kWh", "충전기 예약 이용"
export function activityTitle({ type, distanceKm, energyKwh }) {
  if (type === "RESERVATION") return "충전기 예약 이용";
  const { label } = ECO_TYPES.find((item) => item.value === type);
  if (type === "EV_CHARGE") return energyKwh == null ? label : `${label} ${energyKwh}kWh`;
  return `${label} ${distanceKm}km`;
}
