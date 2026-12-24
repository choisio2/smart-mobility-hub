/** 예약할 수 있는 제휴 충전소만 보기 버튼. 전기차 레이어에서만 쓴다 (10.2) */
import { useMapStore } from "../../stores/useMapStore.js";
import { StarIcon } from "../common/Icons.jsx";

export default function PartnerFilter() {
  const partnerOnly = useMapStore((s) => s.partnerOnly);
  const setPartnerOnly = useMapStore((s) => s.setPartnerOnly);
  const selected = useMapStore((s) => s.selected);
  const clear = useMapStore((s) => s.clear);

  function handleClick() {
    // 켜면 지도에서 사라지는 비제휴 충전소의 패널은 닫는다
    if (!partnerOnly && selected && !selected.station.isPartner) clear();
    setPartnerOnly(!partnerOnly);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={partnerOnly}
      className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium shadow-card ${
        partnerOnly ? "border-primary bg-primary text-white" : "bg-white text-primary"
      }`}
    >
      <StarIcon />
      예약 가능 제휴만
    </button>
  );
}
