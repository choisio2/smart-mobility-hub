/** 목록이 비었거나 불러오지 못했을 때의 안내. children에 버튼·링크를 넣을 수 있다. */
export default function EmptyState({ message, children }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center text-sm text-secondary">
      <p>{message}</p>
      {children}
    </div>
  );
}
