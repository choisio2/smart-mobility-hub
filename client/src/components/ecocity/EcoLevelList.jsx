/** 레벨 1~10 목록: 필요 포인트, 새로 생기는 것, 내 달성 상태. 누르면 미리보기 도시가 그 레벨로 바뀐다 */
function StatusLabel({ item, myLevel, myPoints }) {
  if (item.level === myLevel) {
    return <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-white">현재 레벨</span>;
  }
  if (item.level < myLevel) return <span className="text-xs text-secondary">달성</span>;
  return <span className="text-xs text-secondary">{(item.points - myPoints).toLocaleString()}pt 남음</span>;
}

export default function EcoLevelList({ levels, selected, myLevel, myPoints, onSelect }) {
  return (
    <ol className="flex flex-col gap-2">
      {levels.map((item) => (
        <li key={item.level}>
          <button
            type="button"
            onClick={() => onSelect(item.level)}
            aria-pressed={item.level === selected}
            className={`flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left transition-colors hover:border-primary ${
              item.level === selected ? "border-primary bg-surface" : "bg-white"
            }`}
          >
            <span className="w-7 shrink-0 text-center font-heading text-xl font-bold">{item.level}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{item.name}</span>
              <span className="block text-sm text-secondary">{item.unlock}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm font-semibold">{item.points.toLocaleString()}pt</span>
              <StatusLabel item={item} myLevel={myLevel} myPoints={myPoints} />
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
