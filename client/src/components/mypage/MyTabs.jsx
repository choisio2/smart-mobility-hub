/** 마이페이지 탭: 내 예약 / 찜한 충전소 / 찜한 따릉이 (10.1) */
export const MY_TABS = [
  { value: "reservations", label: "내 예약" },
  { value: "ev", label: "찜한 충전소" },
  { value: "bike", label: "찜한 따릉이" },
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
          className={`flex-1 py-3 text-sm border-b-2 ${
            value === tab.value ? "border-green-600 font-semibold text-green-700" : "border-transparent text-gray-500"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
