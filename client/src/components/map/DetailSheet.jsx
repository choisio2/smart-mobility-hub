/** 상세 2단 바텀 시트 (충전소·대여소 공용): 처음엔 요약과 버튼만 보이게 반만 열고, 위로 끌면 전체를 보여준다 (10.2) */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import EvDetail from "./EvDetail.jsx";
import BikeDetail from "./BikeDetail.jsx";

const HANDLE_HEIGHT = 24;
const RESERVED_HEIGHT = 128; // 상단바 56 + 하단 탭바 56 + 여백 16
const DRAG_DISTANCE = 60; // 이만큼 끌거나
const DRAG_VELOCITY = 500; // 이 속도로 튕기면 다음 단계로 넘어간다
const SLIDE = { type: "tween", duration: 0.25 };

function maxSheetHeight() {
  return window.innerHeight - RESERVED_HEIGHT;
}

export default function DetailSheet({ selected, onClose }) {
  const { type, id, station, source, updatedAt } = selected;
  const Detail = type === "EV" ? EvDetail : BikeDetail;
  const [expanded, setExpanded] = useState(false);
  const [peekHeight, setPeekHeight] = useState(0);
  const [maxHeight, setMaxHeight] = useState(maxSheetHeight);

  const height = useMotionValue(0);
  const handleRef = useRef(null);
  const dragRef = useRef(null); // 끄는 중일 때만 시작 높이를 담는다
  const draggedRef = useRef(false);

  const halfHeight = Math.min(peekHeight + HANDLE_HEIGHT, maxHeight);
  // 화면이 낮아 요약도 다 안 들어가면 접힌 상태에서도 스크롤되게 둔다
  const collapsed = !expanded && halfHeight < maxHeight;

  useEffect(() => {
    const handleResize = () => setMaxHeight(maxSheetHeight());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 다른 마커를 누르면 다시 반만 연 상태로 시작한다
  useEffect(() => {
    setExpanded(false);
  }, [id]);

  useLayoutEffect(() => {
    if (!peekHeight || dragRef.current !== null) return;
    const target = expanded ? maxHeight : halfHeight;
    if (height.get() === 0) height.set(target);
    else animate(height, target, SLIDE);
  }, [peekHeight, expanded, maxHeight, halfHeight, height]);

  // ── 끌기 ──
  function handlePanStart(event) {
    // 전체가 열렸을 때 내용 부분은 스크롤해야 하므로 손잡이로만 끌 수 있다
    if (!collapsed && !handleRef.current.contains(event.target)) return;
    dragRef.current = height.get();
    draggedRef.current = true;
  }

  function handlePan(event, info) {
    if (dragRef.current === null) return;
    height.set(Math.min(Math.max(dragRef.current - info.offset.y, HANDLE_HEIGHT), maxHeight));
  }

  function handlePanEnd(event, info) {
    if (dragRef.current === null) return;
    dragRef.current = null;
    // 손을 뗀 직후의 클릭만 막는다. 계속 막으면 다음에 키보드로 누른 것까지 무시된다
    setTimeout(() => {
      draggedRef.current = false;
    }, 50);

    const up = info.offset.y < -DRAG_DISTANCE || info.velocity.y < -DRAG_VELOCITY;
    const down = info.offset.y > DRAG_DISTANCE || info.velocity.y > DRAG_VELOCITY;
    if (down && !expanded) {
      onClose();
      return;
    }

    const next = up || (expanded && !down);
    setExpanded(next);
    animate(height, next ? maxHeight : halfHeight, SLIDE); // 단계가 그대로여도 제자리로 돌려놓는다
  }


  // ── 끈 뒤 손을 뗀 자리의 버튼이 눌리지 않게 막기 ──
  function handlePointerDown() {
    draggedRef.current = false;
  }

  function handleClickCapture(event) {
    if (!draggedRef.current) return;
    draggedRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }


  return (
    <motion.div
      className={`fixed inset-x-0 bottom-14 z-20 flex flex-col overflow-hidden rounded-t-2xl border-t bg-white shadow-card ${
        collapsed ? "touch-none" : ""
      }`}
      style={{ height }}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={SLIDE}
      onPanStart={handlePanStart}
      onPan={handlePan}
      onPanEnd={handlePanEnd}
      onPointerDownCapture={handlePointerDown}
      onClickCapture={handleClickCapture}
    >
      <button
        ref={handleRef}
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-label={expanded ? "상세 정보 접기" : "상세 정보 펼치기"}
        className="flex w-full shrink-0 touch-none items-center justify-center"
        style={{ height: HANDLE_HEIGHT }}
      >
        <span className="h-1 w-10 rounded-full bg-status-off" />
      </button>
      <div className="min-h-0 flex-1">
        <Detail
          key={id}
          station={station}
          source={source}
          updatedAt={updatedAt}
          onClose={onClose}
          collapsed={collapsed}
          onPeekHeight={setPeekHeight}
        />
      </div>
    </motion.div>
  );
}
