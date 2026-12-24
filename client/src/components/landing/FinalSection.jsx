/** 06 마무리: 지도로 가는 큰 버튼 */
import { Link } from "react-router-dom";
import StorySection from "./StorySection.jsx";

export default function FinalSection(props) {
  return (
    <StorySection
      {...props}
      title="가까운 곳부터 찾아보세요"
      lines={["지금 이용할 수 있는 충전기와 따릉이를", "지도에서 바로 확인할 수 있습니다."]}
    >
      <Link
        to="/map"
        className="mt-6 inline-flex items-center gap-4 rounded-full bg-primary px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-road focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary min-[769px]:mt-[4vh] min-[769px]:px-[2.6vw] min-[769px]:py-[1.3vw] min-[769px]:text-[clamp(1.125rem,1.5vw,1.75rem)]"
      >
        지도에서 시작하기
        <span aria-hidden="true">→</span>
      </Link>
    </StorySection>
  );
}

export function SourceFooter() {
  return (
    <footer className="relative z-10 border-t border-line bg-white px-6 py-8 text-sm leading-relaxed text-secondary min-[769px]:px-[5vw]">
      <p className="font-bold text-primary">데이터 출처</p>
      <p className="mt-2">환경부·한국환경공단 전기차 충전소 정보</p>
      <p>서울 열린데이터광장 따릉이 대여정보</p>
    </footer>
  );
}
