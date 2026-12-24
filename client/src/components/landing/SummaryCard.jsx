/** 차 옆에 떠 있는 요약 카드: 충전 가능 충전기와 대여 가능 따릉이 수. 위치는 Hero3D가 정한다. */
import { useEffect, useState } from "react";
import { getSummary } from "../../api/mobilityApi.js";
import UpdatedLabel from "../map/UpdatedLabel.jsx";

function Count({ label, value, unit }) {
  return (
    <p className="flex items-baseline justify-between gap-5 whitespace-nowrap text-[13px] text-secondary">
      {label}
      <span className="font-heading text-base font-bold text-primary">
        {value.toLocaleString("ko-KR")}
        <span className="ml-0.5 text-[13px] font-medium">{unit}</span>
      </span>
    </p>
  );
}

export default function SummaryCard({ cardRef }) {
  const [summary, setSummary] = useState(null);

  // 실패하면 카드를 띄우지 않고 나머지 화면은 그대로 둔다
  useEffect(() => {
    let ignore = false;
    getSummary()
      .then((data) => !ignore && setSummary(data))
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div ref={cardRef} className="absolute left-0 top-0 opacity-0">
      {summary && (
        <div className="flex flex-col gap-1 rounded-xl border border-line bg-white px-4 py-3 shadow-[0_12px_32px_rgba(17,24,39,0.10)]">
          <Count label="충전 가능 충전기" value={summary.availableChargers} unit="기" />
          <Count label="대여 가능 따릉이" value={summary.availableBikes} unit="대" />
          <UpdatedLabel source={summary.source} updatedAt={summary.updatedAt} />
        </div>
      )}
    </div>
  );
}
