/** 지도 페이지: PC는 좌측 패널 + 지도, 모바일은 지도 + 하단 바텀시트 (10.1, 10.2) */
import MobilityMap from "../components/map/MobilityMap.jsx";
import LayerToggle from "../components/map/LayerToggle.jsx";
import DetailPanel from "../components/map/DetailPanel.jsx";
import BottomSheet from "../components/map/BottomSheet.jsx";
import { useMediaQuery } from "../hooks/useMediaQuery.js";

export default function MapPage() {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <div className="relative h-[calc(100vh-7rem)] md:h-[calc(100vh-3.5rem)]">
      <MobilityMap />
      <LayerToggle />
      {/* 둘 다 그리고 CSS로 숨기면 상세 API가 두 번 호출되므로 하나만 그린다 */}
      {isDesktop ? <DetailPanel /> : <BottomSheet />}
    </div>
  );
}
