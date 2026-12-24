/** 로딩 표시 */
export default function Spinner({ label = "불러오는 중..." }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-secondary">
      <span className="h-5 w-5 rounded-full border-2 border-line border-t-primary animate-spin" />
      {label}
    </div>
  );
}
