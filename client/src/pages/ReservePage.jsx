/** 예약 페이지 (자리만 — 7단계에서 날짜 탭·슬롯 그리드로 교체) */
import { useParams } from "react-router-dom";

export default function ReservePage() {
  const { statId } = useParams();
  return (
    <div className="flex items-center justify-center h-[calc(100vh-7rem)] text-gray-400">
      {statId} 예약 화면은 7단계에서 구현합니다.
    </div>
  );
}
