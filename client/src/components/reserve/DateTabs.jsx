/** 예약 날짜 탭: 오늘 ~ 7일 뒤, 가로 스크롤 (10.2) */
import { weekdayOf } from "../../utils/date.js";

export default function DateTabs({ dates, value, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {dates.map((date, index) => {
        const active = date === value;
        return (
          <button
            key={date}
            type="button"
            onClick={() => onChange(date)}
            aria-pressed={active}
            className={`shrink-0 w-16 rounded-lg border py-2 text-center ${
              active ? "border-green-600 bg-green-600 text-white" : "border-gray-200 bg-white text-gray-700"
            }`}
          >
            <span className="block text-xs">{index === 0 ? "오늘" : weekdayOf(date)}</span>
            <span className="block font-semibold">{Number(date.slice(8))}일</span>
          </button>
        );
      })}
    </div>
  );
}
