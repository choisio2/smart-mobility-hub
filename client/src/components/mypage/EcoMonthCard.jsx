/** 이번 달 친환경 이동 요약 (21.4) */
export default function EcoMonthCard({ thisMonth }) {
  const items = [
    { label: "따릉이", value: `${thisMonth.bikeKm}km` },
    { label: "도보", value: `${thisMonth.walkKm}km` },
    { label: "충전", value: `${thisMonth.evCharges}회` },
    { label: "예약 이용", value: `${thisMonth.reservations}건` },
  ];

  return (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-sm text-secondary">이번 달</h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-xs text-secondary">{item.label}</dt>
            <dd className="text-lg font-semibold">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
