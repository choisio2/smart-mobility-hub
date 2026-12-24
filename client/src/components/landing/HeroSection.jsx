/** 01 히어로 글: 큰 제목, 부제, 지도 버튼, 스크롤 안내 */
import { Link } from "react-router-dom";
import ScrollHint from "./ScrollHint.jsx";

export default function HeroSection(hintProps) {
  return (
    <section className="relative flex h-[--stage] flex-col min-[769px]:justify-center">
      <div className="px-6 pt-12 min-[769px]:w-2/5 min-[769px]:pl-[5vw] min-[769px]:pr-0 min-[769px]:pt-0">
        <h1 className="font-heading text-[clamp(3rem,16vw,6rem)] font-bold leading-[1.02] tracking-[-0.04em] text-primary min-[769px]:text-[min(7.8vw,19vh)]">
          SMART
          <br />
          MOBILITY
        </h1>
        <p className="mt-4 text-base text-secondary min-[769px]:mt-[2.5vh] min-[769px]:whitespace-nowrap min-[769px]:text-[clamp(1rem,1.5vw,1.75rem)]">
          서울시 전기차 · 따릉이 통합 모빌리티
        </p>
        <Link
          to="/map"
          className="mt-6 inline-flex items-center gap-3 rounded-full bg-primary px-7 py-3.5 font-heading text-base font-medium text-white transition-colors hover:bg-road focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary min-[769px]:mt-[4vh] min-[769px]:text-[clamp(1rem,1.2vw,1.35rem)]"
        >
          Explore Map
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ScrollHint {...hintProps} />
    </section>
  );
}
