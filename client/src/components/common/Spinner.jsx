/** 로딩 표시 */
export default function Spinner({ label = "불러오는 중..." }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
      <span className="h-5 w-5 rounded-full border-2 border-gray-300 border-t-green-600 animate-spin" />
      {label}
    </div>
  );
}
