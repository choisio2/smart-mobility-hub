/** 데이터 출처 배지: 실시간 / N분 전 데이터 / 예시 데이터 (6장, 16장 채점 시나리오) */
function minutesAgo(updatedAt) {
  const diffMs = Date.now() - new Date(updatedAt).getTime();
  return Math.max(0, Math.round(diffMs / 60000));
}

const STYLES = {
  live: { text: "실시간", className: "bg-green-100 text-green-700" },
  cache: { text: null, className: "bg-yellow-100 text-yellow-700" }, // text는 updatedAt 보고 동적으로 채운다
  mock: { text: "예시 데이터", className: "bg-gray-200 text-gray-600" },
};

export default function SourceBadge({ source, updatedAt, label }) {
  if (!source) return null;

  const style = STYLES[source] ?? STYLES.mock;
  const text = source === "cache" ? `${minutesAgo(updatedAt)}분 전 데이터` : style.text;

  return (
    <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${style.className}`} data-source={source}>
      {label ? `${label} ` : ""}
      {text}
    </span>
  );
}
