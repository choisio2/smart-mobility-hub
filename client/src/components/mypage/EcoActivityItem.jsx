/** 에코 기록 한 줄. 예약에서 자동으로 센 항목(auto)은 수정·삭제할 수 없다 (21.4) */
import { formatDate } from "../../utils/date.js";
import { activityTitle } from "../../utils/ecoLabel.js";

export default function EcoActivityItem({ activity, onEdit, onDelete }) {
  const { date, points, auto, memo, stationName, timeSlot } = activity;
  const title = activityTitle(activity);
  const detail = auto ? `${stationName} ${timeSlot}` : memo;

  return (
    <li className="flex items-center gap-3 border-b py-4 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-secondary">{formatDate(date)}</p>
        <p className="mt-0.5 font-medium">
          {title}
          {auto && <span className="ml-2 rounded-full border px-2 py-0.5 text-xs font-normal text-secondary">자동</span>}
        </p>
        {detail && <p className="mt-0.5 break-words text-sm text-secondary">{detail}</p>}
      </div>
      <div className="shrink-0 text-right">
        <p className={`font-semibold ${points === 0 ? "text-secondary" : ""}`}>+{points}pt</p>
        {!auto && (
          <div className="mt-1 flex gap-3 text-sm">
            <button type="button" onClick={() => onEdit(activity)} aria-label={`${title} 수정`} className="text-link">
              수정
            </button>
            <button
              type="button"
              onClick={() => onDelete(activity)}
              aria-label={`${title} 삭제`}
              className="text-link text-status-danger"
            >
              삭제
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
