/** 에코 레벨 카드: 레벨 이름, 누적 포인트, 다음 레벨까지의 진행 막대 (21.4) */
import { Link } from "react-router-dom";

export default function EcoLevelCard({ summary }) {
  const { points, level, levelName, currentLevelPoints, nextLevelPoints, nextUnlock } = summary;
  const isMaxLevel = nextLevelPoints === null;
  const percent = isMaxLevel
    ? 100
    : Math.round(((points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100);

  return (
    <section className="rounded-2xl border bg-white p-5">
      <p className="text-sm text-secondary">
        Lv.{level} <span className="ml-1 font-semibold text-primary">{levelName}</span>
      </p>
      <p className="mt-1 text-3xl font-bold tracking-tight">
        {points.toLocaleString()} <span className="text-base font-medium text-secondary">pt</span>
      </p>
      <div
        role="progressbar"
        aria-label="다음 레벨까지 진행도"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-4 h-2 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      {isMaxLevel ? (
        <p className="mt-3 text-sm text-secondary">도시를 모두 완성했습니다.</p>
      ) : (
        <p className="mt-3 text-sm text-secondary">
          다음 레벨까지 {(nextLevelPoints - points).toLocaleString()}pt
          <br />
          다음 해금: <span className="font-medium text-primary">{nextUnlock}</span>
        </p>
      )}
      <Link to="/eco-city/levels" className="text-link mt-3 inline-block text-sm">
        레벨 안내 보기
      </Link>
    </section>
  );
}
