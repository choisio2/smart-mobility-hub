/** 지도 상단 레이어 토글: 전기차 / 따릉이 중 하나만 본다 (10.2) */
import { useMapStore } from "../../stores/useMapStore.js";

const OPTIONS = [
  { value: "EV", label: "⚡ 전기차" },
  { value: "BIKE", label: "🚲 따릉이" },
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
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex gap-1 bg-white rounded-full shadow px-1 py-1">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => handleChange(opt.value)}
          className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${
            layer === opt.value ? "bg-green-600 text-white" : "text-gray-600"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
