/** 상세 패널 뼈대 (충전소·대여소 공용): 요약 + 나머지 내용은 스크롤, 버튼은 아래에 고정 */
import { useEffect, useLayoutEffect, useRef } from "react";

// collapsed: 바텀시트가 반만 열린 상태. onPeekHeight: 반만 열 때 필요한 높이(요약 + 버튼)를 알려준다
export default function DetailLayout({ summary, footer, children, collapsed = false, onPeekHeight }) {
  const scrollRef = useRef(null);
  const summaryRef = useRef(null);
  const footerRef = useRef(null);

  // 이름이 두 줄이거나 안내 문구가 나오면 높이가 달라지므로 실제 크기를 잰다
  useLayoutEffect(() => {
    if (!onPeekHeight) return undefined;
    const measure = () => onPeekHeight(summaryRef.current.offsetHeight + footerRef.current.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(summaryRef.current);
    observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, [onPeekHeight]);

  useEffect(() => {
    if (collapsed) scrollRef.current.scrollTop = 0;
  }, [collapsed]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scrollRef} className={`min-h-0 flex-1 ${collapsed ? "overflow-hidden" : "overflow-y-auto"}`}>
        <div ref={summaryRef} className="px-4 pb-4 pt-3">
          {summary}
        </div>
        {/* 반만 열렸을 때 가려진 내용으로 키보드 포커스가 가지 않게 한다 */}
        <div inert={collapsed ? "" : undefined} className="flex flex-col gap-4 px-4 pb-4">
          {children}
        </div>
      </div>
      <div ref={footerRef} className="flex shrink-0 flex-col gap-2 border-t bg-white px-4 py-3">
        {footer}
      </div>
    </div>
  );
}
