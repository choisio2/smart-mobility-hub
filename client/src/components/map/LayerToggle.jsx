/** 지도 상단 레이어 토글: 전기차 / 따릉이 중 하나만 본다 (10.2) */
import { BikeIcon, BoltIcon } from "../common/Icons.jsx";
import { useMapStore } from "../../stores/useMapStore.js";

const OPTIONS = [
  { value: "EV", label: "전기차", Icon: BoltIcon },
  { value: "BIKE", label: "따릉이", Icon: BikeIcon },
];

export default function LayerToggle() {
  const layer = useMapStore((s) => s.layer);
  const setLayer = useMapStore((s) => s.setLayer);
  const clear = useMapStore((s) => s.clear);

  function handleChange(value) {
    if (value === layer) return;
    clear(); // 숨겨진 종류의 상세 패널이 남아 있지 않게 한다
    setLayer(value);
  }

  return (
    <div className="absolute top-3 left-1/2 w-max -translate-x-1/2 z-10 flex gap-1 bg-white rounded-full border shadow-card px-1 py-1">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => handleChange(value)}
          aria-pressed={layer === value}
          className={`flex items-center gap-2 rounded-full px-6 py-3 text-base font-semibold whitespace-nowrap ${
            layer === value ? "bg-primary text-white" : "text-secondary hover:text-primary"
          }`}
        >
          <Icon className="h-5 w-5" />
          {label}
        </button>
      ))}
    </div>
  );
}
