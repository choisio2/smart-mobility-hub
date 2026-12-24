/** 나의 3D 에코 도시: 지연 로딩, 마우스 드래그 회전, 밤 모드, 이미지로 저장 (21.4, 21.7) */
import { Suspense, lazy, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { useMediaQuery } from "../../hooks/useMediaQuery.js";
import EmptyState from "../common/EmptyState.jsx";
import Spinner from "../common/Spinner.jsx";
import ThreeBoundary from "../three/ThreeBoundary.jsx";

const EcoCity3D = lazy(() => import("./EcoCity3D.jsx"));
const NIGHT_LEVEL = 10; // 밤 조명 모드가 열리는 레벨 (21.3)
const MAX_BIKES = 6;
const DRAG_SPEED = 0.01; // 마우스 1px당 도는 각도(라디안)

export default function EcoCity({ summary, onSeen, showToast }) {
  const { level, levelName, lastSeenLevel, thisMonth } = summary;
  const [nightOn, setNightOn] = useState(false);
  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const angleRef = useRef(0);
  const draggingRef = useRef(false);
  const redrawRef = useRef(null);
  const active = useInView(frameRef);
  const still = Boolean(useReducedMotion());
  const compact = useMediaQuery("(max-width: 768px)");

  const night = nightOn && level >= NIGHT_LEVEL;
  // 이번 달 따릉이 기록 1건에 자전거 1대. 기록이 없어도 대여소가 비어 보이지 않게 1대는 둔다
  const bikeCount = Math.min(MAX_BIKES, Math.max(1, thisMonth.bikeRecords));

  // ── 드래그 회전 ──
  // 마우스만 받는다. 터치까지 받으면 모바일에서 도시 위를 밀 때 페이지가 스크롤되지 않는다
  function handlePointerDown(e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
  }

  function handlePointerMove(e) {
    if (!draggingRef.current) return;
    angleRef.current += e.movementX * DRAG_SPEED;
    redrawRef.current?.(); // 동작 줄이기에서는 계속 그리지 않으므로 직접 다시 그리게 한다
  }

  function handlePointerEnd() {
    draggingRef.current = false;
  }


  // ── 이미지로 저장 ──
  function handleSave() {
    if (!canvasRef.current) {
      showToast({ type: "error", message: "도시를 아직 불러오지 못했습니다." });
      return;
    }
    canvasRef.current.toBlob((blob) => {
      if (!blob) {
        showToast({ type: "error", message: "이미지를 저장하지 못했습니다." });
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `eco-city-lv${level}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  return (
    <section>
      <div
        ref={frameRef}
        role="img"
        aria-label={`나의 에코 도시, 레벨 ${level} ${levelName}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="aspect-square cursor-grab select-none overflow-hidden rounded-2xl border bg-surface active:cursor-grabbing"
      >
        <ThreeBoundary fallback={<EmptyState message="이 기기에서는 3D 도시를 볼 수 없습니다." />}>
          <Suspense fallback={<Spinner label="도시를 불러오는 중..." />}>
            <EcoCity3D
              ref={canvasRef}
              level={level}
              lastSeenLevel={lastSeenLevel}
              bikeCount={bikeCount}
              night={night}
              active={active}
              still={still}
              compact={compact}
              angleRef={angleRef}
              draggingRef={draggingRef}
              redrawRef={redrawRef}
              onSeen={onSeen}
            />
          </Suspense>
        </ThreeBoundary>
      </div>

      <div className="mt-3 flex gap-2 text-sm">
        <button type="button" onClick={handleSave} className="btn-secondary px-4 py-2">
          이미지로 저장
        </button>
        {level >= NIGHT_LEVEL && (
          <button
            type="button"
            onClick={() => setNightOn(!nightOn)}
            aria-pressed={nightOn}
            className="btn-secondary px-4 py-2"
          >
            {nightOn ? "낮으로 보기" : "밤으로 보기"}
          </button>
        )}
      </div>
    </section>
  );
}
