/** PC 전용 지도 상세 패널 (w-96, 좌측 고정). 선택된 마커가 없으면 숨긴다. (10.2, 10.3) */
import { useMapStore } from "../../stores/useMapStore.js";
import EvDetail from "./EvDetail.jsx";
import BikeDetail from "./BikeDetail.jsx";

export default function DetailPanel() {
  const selected = useMapStore((s) => s.selected);
  const clear = useMapStore((s) => s.clear);

  if (!selected) return null;

  return (
    <div className="hidden md:block absolute top-0 left-0 bottom-0 w-96 bg-white shadow-lg z-20 overflow-y-auto p-4">
      <button type="button" onClick={clear} className="text-sm text-gray-400 mb-2">
        닫기 ✕
      </button>
      {selected.type === "EV" ? (
        <EvDetail station={selected.station} source={selected.source} updatedAt={selected.updatedAt} />
      ) : (
        <BikeDetail station={selected.station} source={selected.source} updatedAt={selected.updatedAt} />
      )}
    </div>
  );
}
