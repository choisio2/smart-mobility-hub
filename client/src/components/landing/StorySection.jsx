/** 스크롤 섹션 하나: 짧은 제목 한 줄 + 설명 두 줄. 나타날 때 살짝 위로 떠오른다. */
import { motion } from "framer-motion";

// units: 화면 높이의 몇 배인지. 1보다 크면 그동안 글이 화면에 머문다
export default function StorySection({ units = 1, title, lines, compact, reduceMotion, children }) {
  const offset = reduceMotion ? 0 : 28;

  return (
    <section style={{ height: `calc(var(--stage) * ${units})` }}>
      <div className="sticky top-14 flex h-[--stage] flex-col min-[769px]:justify-center">
        <motion.div
          className="px-6 pt-12 text-left min-[769px]:w-[42%] min-[769px]:pl-[5vw] min-[769px]:pr-0 min-[769px]:pt-0"
          initial={{ opacity: 0, y: offset }}
          whileInView={{ opacity: 1, y: 0 }}
          // 모바일은 글이 3D 위를 지나는 동안 숨기고 화면 위쪽에 왔을 때만 보여준다
          viewport={{ margin: compact ? "0px 0px -50% 0px" : "0px 0px -15% 0px" }}
          transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
        >
          <h2 className="whitespace-nowrap font-heading text-[min(5.4vw,2.25rem)] font-bold tracking-[-0.03em] text-primary min-[769px]:text-[2.2vw]">
            {title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-secondary min-[769px]:mt-5 min-[769px]:text-[clamp(1rem,1.15vw,1.375rem)]">
            {lines[0]}
            <br />
            {lines[1]}
          </p>
          {children}
        </motion.div>
      </div>
    </section>
  );
}
