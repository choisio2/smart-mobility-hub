/** 마이페이지 탭: 내 예약 / 찜한 충전소 / 찜한 따릉이 / 나의 에코 도시 (10.1, 21.4) */
export const MY_TABS = [
  { value: "reservations", label: "내 예약" },
  { value: "ev", label: "찜한 충전소" },
  { value: "bike", label: "찜한 따릉이" },
  { value: "eco", label: "나의 에코 도시" },
];

export default function MyTabs({ value, onChange }) {
  return (
    <div className="flex border-b">
      {MY_TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          aria-pressed={value === tab.value}
          className={`flex-auto whitespace-nowrap px-1 py-3 text-[13px] sm:text-sm border-b-2 ${
            value === tab.value ? "border-primary font-semibold text-primary" : "border-transparent text-secondary"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
