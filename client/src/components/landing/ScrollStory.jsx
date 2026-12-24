/** 랜딩 스크롤 이야기: 3D 캔버스는 화면에 고정하고, 그 위로 6개 섹션의 글이 지나간다. */
import { Suspense, lazy, useRef } from "react";
import { useReducedMotion, useScroll } from "framer-motion";
import { useMediaQuery } from "../../hooks/useMediaQuery.js";
import FinalSection, { SourceFooter } from "./FinalSection.jsx";
import Hero3DBoundary from "./Hero3DBoundary.jsx";
import HeroSection from "./HeroSection.jsx";
import StorySection from "./StorySection.jsx";
import SummaryCard from "./SummaryCard.jsx";
import { SECTION_UNITS } from "./storyTimeline.js";

// three.js는 용량이 커서 랜딩에서만, 화면이 뜬 뒤에 따로 받는다
const Hero3D = lazy(() => import("./Hero3D.jsx"));

const STORIES = [
  {
    title: "지금 서울은",
    lines: ["서울 곳곳의 충전기와 따릉이 현황을", "한눈에 확인해 보세요."],
  },
  {
    title: "전기차 충전소와 따릉이를 한 지도에서",
    lines: ["버튼 하나로 충전소와 대여소를 바꿔 보고,", "남은 충전기와 자전거 수를 바로 확인하세요."],
  },
  {
    title: "제휴 충전기 시간대 예약",
    lines: ["원하는 날짜와 시간을 골라 미리 예약하고,", "기다리지 않고 충전을 시작하세요."],
  },
  {
    title: "찜과 마이페이지로 자주 가는 곳 관리",
    lines: ["자주 가는 충전소와 대여소를 찜해 두고,", "예약 내역까지 한곳에서 관리하세요."],
  },
];

export default function ScrollStory() {
  const compact = useMediaQuery("(max-width: 768px)");
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const shared = { compact, reduceMotion };

  return (
    <div className="story-stage bg-surface">
      <div className="relative">
        {/* 고정 무대. 가장자리는 hero-fade 마스크로 배경에 스며들게 한다 */}
        <div ref={stageRef} className="pointer-events-none sticky top-14 h-[--stage] overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 top-[max(42%,300px)] min-[769px]:left-[36%] min-[769px]:top-0">
            <div className="hero-fade absolute inset-0">
              <Hero3DBoundary>
                <Suspense fallback={null}>
                  <Hero3D {...shared} scrollY={scrollY} stageRef={stageRef} cardRef={cardRef} />
                </Suspense>
              </Hero3DBoundary>
            </div>
            <SummaryCard cardRef={cardRef} />
          </div>
        </div>

        {/* 무대와 같은 자리에서 시작해 그 위를 지나가는 글 */}
        <div className="relative z-10 mt-[calc(var(--stage)*-1)]">
          <HeroSection scrollY={scrollY} stageRef={stageRef} reduceMotion={reduceMotion} />
          {STORIES.map((story, i) => (
            <StorySection key={story.title} {...shared} {...story} units={SECTION_UNITS[i + 1]} />
          ))}
          <FinalSection {...shared} />
        </div>
      </div>
      <SourceFooter />
    </div>
  );
}
