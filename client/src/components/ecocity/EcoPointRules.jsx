/** 포인트 적립 기준 안내. 숫자는 모두 서버의 ecoRules.js에서 온다 (21.2) */
function describeRule({ pointsPerKm, pointsPerRecord, dailyCap }) {
  if (pointsPerKm) {
    return { earn: `1km당 ${pointsPerKm}pt`, limit: `하루 최대 ${dailyCap}pt (${dailyCap / pointsPerKm}km)` };
  }
  return { earn: `1회 ${pointsPerRecord}pt`, limit: `하루 최대 ${dailyCap}pt (${dailyCap / pointsPerRecord}회)` };
}

export default function EcoPointRules({ rules, reservationPoints, maxDaysBack }) {
  const items = [
    ...rules.map((rule) => ({ label: rule.label, ...describeRule(rule) })),
    { label: "충전기 예약 이용", earn: `1건 ${reservationPoints}pt`, limit: "예약 시간이 지나면 자동 적립" },
  ];

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold">포인트 모으는 방법</h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-2xl border bg-white p-4">
            <dt className="text-sm text-secondary">{item.label}</dt>
            <dd className="mt-1 text-lg font-semibold">{item.earn}</dd>
            <dd className="mt-1 text-xs text-secondary">{item.limit}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-secondary">
        <li>이동 기록은 오늘부터 {maxDaysBack}일 전까지 남길 수 있습니다.</li>
        <li>따릉이 대여소의 자전거는 이번 달 따릉이 기록 1건마다 1대씩, 최대 6대까지 늘어납니다.</li>
        <li>기록을 지워 포인트가 줄면 레벨과 도시도 함께 돌아갑니다.</li>
      </ul>
    </section>
  );
}
