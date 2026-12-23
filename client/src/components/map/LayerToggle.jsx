/** 지도 상단 레이어 토글: 전체 / 전기차 / 따릉이 (10.2) */
import { useMapStore } from "../../stores/useMapStore.js";

const OPTIONS = [
  { value: "ALL", label: "전체" },
  { value: "EV", label: "⚡ 전기차" },
  { value: "BIKE", label: "🚲 따릉이" },
];

export default function LayerToggle() {
  const layer = useMapStore((s) => s.layer);
  const setLayer = useMapStore((s) => s.setLayer);

  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex gap-1 bg-white rounded-full shadow px-1 py-1">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => setLayer(opt.value)}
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
