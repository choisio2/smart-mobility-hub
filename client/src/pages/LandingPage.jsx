/** 랜딩 페이지 (자리만 — 3D 히어로는 9단계에서 Hero3D로 교체) */
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[calc(100vh-7rem)] gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold">서울 전기차·따릉이 통합 모빌리티</h1>
      <p className="text-gray-500">지도에서 충전소와 따릉이를 한눈에 보고, 제휴 충전기를 예약하세요.</p>
      <div className="flex gap-3">
        <Link to="/map" className="px-4 py-2 rounded bg-green-600 text-white">
          지도 바로 보기
        </Link>
      </div>
    </section>
  );
}
