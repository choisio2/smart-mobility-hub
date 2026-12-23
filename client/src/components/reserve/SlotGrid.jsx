/** 시간대 슬롯 그리드: 서버가 준 배열만 그린다 (9.3, 10.2). PC 4열, 모바일 3열. */
const STATUS_STYLE = {
  AVAILABLE: { label: "예약 가능", className: "border-gray-300 bg-white text-gray-800 hover:border-green-600" },
  BOOKED: { label: "마감", className: "border-gray-200 bg-gray-200 text-gray-500 cursor-not-allowed" },
  MINE: { label: "내 예약", className: "border-2 border-green-600 bg-green-50 text-green-800 cursor-not-allowed" },
  PAST: { label: "지난 시간", className: "border-gray-100 bg-white text-gray-400 opacity-60 cursor-not-allowed" },
};

export default function SlotGrid({ slots, selected, onSelect }) {
  return (
    <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
      {slots.map(({ time, status }) => {
        const active = time === selected;
        const style = STATUS_STYLE[status];
        return (
          <button
            key={time}
            type="button"
            disabled={status !== "AVAILABLE"}
            onClick={() => onSelect(time)}
            aria-pressed={active}
            className={`rounded-lg border py-3 text-center ${
              active ? "border-green-600 bg-green-600 text-white" : style.className
            }`}
          >
            <span className="block font-semibold">{time}</span>
            <span className="block text-xs">{active ? "선택됨" : style.label}</span>
          </button>
        );
      })}
    </div>
  );
}
