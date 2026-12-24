/** 첫 화면 아래의 스크롤 안내. 스크롤을 시작하면 사라지고, 누르면 다음 섹션으로 내려간다. */
import { motion, useTransform } from "framer-motion";
import { ChevronDownIcon } from "../common/Icons.jsx";

const FADE_END = 160; // 이만큼(px) 내리면 완전히 사라진다

export default function ScrollHint({ scrollY, stageRef, reduceMotion }) {
  const opacity = useTransform(scrollY, [0, FADE_END], [1, 0]);
  const visibility = useTransform(scrollY, (y) => (y >= FADE_END ? "hidden" : "visible"));

  function handleClick() {
    window.scrollTo({ top: stageRef.current.offsetHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <motion.div style={{ opacity, visibility }} className="absolute inset-x-0 bottom-5 flex justify-center">
      <button
        type="button"
        onClick={handleClick}
        className="flex items-center gap-2 rounded-full border bg-white/90 px-5 py-2.5 text-sm font-medium text-primary shadow-card"
      >
        스크롤해서 서비스 소개 보기
        <motion.span
          animate={reduceMotion ? undefined : { y: [-2, 4, -2] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDownIcon />
        </motion.span>
      </button>
    </motion.div>
  );
}
