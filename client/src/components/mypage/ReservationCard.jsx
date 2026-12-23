/** 예약 카드. onCancel을 넘기면(다가오는 예약) 시간 변경·취소 버튼이 보인다 (10.2) */
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/date.js";

export default function ReservationCard({ reservation, onCancel }) {
  const { _id, statId, stationName, address, date, timeSlot, status } = reservation;

  return (
    <li className={`rounded-lg border p-4 ${onCancel ? "bg-white" : "bg-gray-50 text-gray-500"}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">{stationName}</h3>
        {!onCancel && (
          <span className="shrink-0 text-xs">{status === "CANCELLED" ? "취소됨" : "지난 예약"}</span>
        )}
      </div>
      <p className="mt-1">
        {formatDate(date)} {timeSlot}
      </p>
      {address && <p className="mt-1 text-sm text-gray-500">{address}</p>}

      {onCancel && (
        <div className="mt-3 flex gap-2 text-sm">
          <Link
            to={`/reserve/${statId}?change=${_id}`}
            className="flex-1 rounded border border-green-600 py-2 text-center text-green-700"
          >
            시간 변경
          </Link>
          <button
            type="button"
            onClick={() => onCancel(reservation)}
            className="flex-1 rounded border border-red-300 py-2 text-red-600"
          >
            취소
          </button>
        </div>
      )}
    </li>
  );
}
