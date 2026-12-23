/** 충전소 상태 카드: 사용 가능 수, 충전기 1대당 1칸 막대, 혼잡도, 갱신 시각 (10.2) */
import { congestionOf } from "../../utils/evStatus.js";
import CellBar from "./CellBar.jsx";
import UpdatedLabel from "./UpdatedLabel.jsx";

const THEMES = {
  relaxed: { text: "여유 있음", card: "bg-green-100", color: "text-green-800" },
  almostFull: { text: "곧 만석", card: "bg-orange-100", color: "text-orange-800" },
  full: { text: "만석", card: "bg-red-100", color: "text-red-800" },
  unknown: { text: "상태 확인 불가", card: "bg-gray-100", color: "text-gray-600" },
};

function cellColor(index, { available, charging }) {
  if (index < available) return "bg-green-600";
  if (index < available + charging) return "bg-orange-400";
  return "bg-gray-400";
}

export default function EvStatusCard({ counts, source, updatedAt }) {
  const { available, charging, total } = counts;
  const theme = THEMES[congestionOf(counts)];

  return (
    <section className={`rounded-xl p-4 ${theme.card}`}>
      <p className={`text-sm ${theme.color}`}>지금 충전 가능</p>
      <div className={`mb-1 flex items-end justify-between gap-2 ${theme.color}`}>
        <p className="whitespace-nowrap">
          <span className="text-[44px] font-bold leading-tight">{available}</span>
          <span className="text-lg"> / 전체 {total}대</span>
        </p>
        <p className="pb-2 text-sm font-semibold">{theme.text}</p>
      </div>
      <CellBar
        colors={Array.from({ length: total }, (_, i) => cellColor(i, counts))}
        label={`사용 가능 ${available}대, 충전 중 ${charging}대, 이용 불가 ${total - available - charging}대`}
      />
      <p className="mt-2 text-right leading-none">
        <UpdatedLabel source={source} updatedAt={updatedAt} />
      </p>
    </section>
  );
}
