/** 모바일 전용 지도 바텀 시트. 지도 영역과 분리된 패널이라 지도 스크롤·드래그를 방해하지 않는다 (10.2, 10.3). */
import { AnimatePresence } from "framer-motion";
import { useMapStore } from "../../stores/useMapStore.js";
import DetailSheet from "./DetailSheet.jsx";

export default function BottomSheet() {
  const selected = useMapStore((s) => s.selected);
  const clear = useMapStore((s) => s.clear);

  return (
    <AnimatePresence>
      {selected && <DetailSheet key={selected.type} selected={selected} onClose={clear} />}
    </AnimatePresence>
  );
}
