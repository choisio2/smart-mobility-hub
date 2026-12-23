/** 모바일 전용 지도 바텀 시트. 지도 영역과 분리된 패널이라 지도 스크롤·드래그를 방해하지 않는다 (10.2, 10.3). */
import { AnimatePresence, motion } from "framer-motion";
import { useMapStore } from "../../stores/useMapStore.js";
import EvDetail from "./EvDetail.jsx";
import BikeDetail from "./BikeDetail.jsx";

export default function BottomSheet() {
  const selected = useMapStore((s) => s.selected);
  const clear = useMapStore((s) => s.clear);

  return (
    <AnimatePresence>
      {selected && (
        <motion.div
          className="md:hidden fixed inset-x-0 bottom-14 z-20 bg-white rounded-t-2xl shadow-lg p-4 max-h-[60vh] overflow-y-auto"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "tween", duration: 0.25 }}
        >
          <div className="w-10 h-1.5 bg-gray-300 rounded-full mx-auto mb-3" />
          <button type="button" onClick={clear} className="text-sm text-gray-400 mb-2">
            닫기 ✕
          </button>
          {selected.type === "EV" ? (
            <EvDetail station={selected.station} source={selected.source} updatedAt={selected.updatedAt} />
          ) : (
            <BikeDetail station={selected.station} source={selected.source} updatedAt={selected.updatedAt} />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
