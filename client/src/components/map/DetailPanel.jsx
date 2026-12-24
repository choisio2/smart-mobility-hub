/** PC 전용 지도 상세 패널 (w-96, 좌측 고정). 선택된 마커가 없으면 숨긴다. (10.2, 10.3) */
import { useMapStore } from "../../stores/useMapStore.js";
import EvDetail from "./EvDetail.jsx";
import BikeDetail from "./BikeDetail.jsx";

export default function DetailPanel() {
  const selected = useMapStore((s) => s.selected);
  const clear = useMapStore((s) => s.clear);

  if (!selected) return null;

  const { type, id, station, source, updatedAt } = selected;
  const Detail = type === "EV" ? EvDetail : BikeDetail;

  return (
    <div className="absolute top-0 left-0 bottom-0 w-96 border-r bg-white shadow-card z-20">
      <Detail key={id} station={station} source={source} updatedAt={updatedAt} onClose={clear} />
    </div>
  );
}
