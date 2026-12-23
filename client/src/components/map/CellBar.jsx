/** 1대(1자리)당 1칸인 상태 막대 (충전소·대여소 공용). colors: 칸마다 배경색 클래스 */
const CELLS_PER_ROW = 20; // 최대 100대인 곳도 있어 20칸마다 줄을 바꾼다

export default function CellBar({ colors, label }) {
  const columns = Math.min(Math.max(colors.length, 1), CELLS_PER_ROW);

  return (
    <div
      role="img"
      aria-label={label}
      className={`grid ${colors.length > 10 ? "gap-0.5" : "gap-1"}`}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {colors.map((color, i) => (
        <span key={i} className={`h-2 rounded-full ${color}`} />
      ))}
    </div>
  );
}
