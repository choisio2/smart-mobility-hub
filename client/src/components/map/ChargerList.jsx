/** 충전기 목록: 번호·타입·kW·상태. 4대가 넘으면 접어 두고 "전체 보기"로 펼친다 (10.2) */
import { useState } from "react";
import { chargerStatus, chargerTypeLabel } from "../../utils/evStatus.js";

const PREVIEW_COUNT = 4;

const STATUS_COLORS = {
  available: "text-status-ok-text",
  charging: "text-status-warn-text",
  off: "text-secondary",
};

export default function ChargerList({ chargers }) {
  const [showAll, setShowAll] = useState(false);
  const sorted = [...chargers].sort((a, b) => a.chgerId.localeCompare(b.chgerId));
  const visible = showAll ? sorted : sorted.slice(0, PREVIEW_COUNT);

  return (
    <section>
      <h3 className="text-sm font-semibold">충전기 {chargers.length}대</h3>
      <ul className="divide-y divide-line">
        {visible.map((charger) => {
          const status = chargerStatus(charger.stat);
          return (
            <li key={charger.chgerId} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="text-secondary">
                <span className="text-primary">{charger.chgerId}</span> · {chargerTypeLabel(charger.chgerType)}
                {Number(charger.output) > 0 && ` ${charger.output}kW`}
              </span>
              <span className={`shrink-0 ${STATUS_COLORS[status.kind]}`}>● {status.label}</span>
            </li>
          );
        })}
      </ul>
      {chargers.length > PREVIEW_COUNT && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          aria-expanded={showAll}
          className="text-link py-1 text-sm"
        >
          {showAll ? "접기 ▴" : "전체 보기 ▾"}
        </button>
      )}
    </section>
  );
}
