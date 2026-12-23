/** 지도 페이지: PC는 좌측 패널 + 지도, 모바일은 지도 + 하단 바텀시트 (10.1, 10.2) */
import MobilityMap from "../components/map/MobilityMap.jsx";
import LayerToggle from "../components/map/LayerToggle.jsx";
import DetailPanel from "../components/map/DetailPanel.jsx";
import BottomSheet from "../components/map/BottomSheet.jsx";

export default function MapPage() {
  return (
    <div className="relative h-[calc(100vh-7rem)] md:h-[calc(100vh-3.5rem)]">
      <MobilityMap />
      <LayerToggle />
      <DetailPanel />
      <BottomSheet />
    </div>
  );
}
