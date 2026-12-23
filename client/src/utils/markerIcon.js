/** 색상별 원 모양 마커 아이콘을 SVG data URI로 만든다. 카카오맵 MapMarker의 image 옵션에 쓴다. */
const COLORS = {
  green: "#16a34a",
  orange: "#ea580c",
  red: "#dc2626",
  gray: "#6b7280",
};

// 제휴 충전소는 우측 상단에 작은 별 배지를 붙여 구분한다 (10.2).
export function circleMarkerImage(color, { withStar = false } = {}) {
  const fill = COLORS[color] ?? COLORS.gray;
  const star = withStar
    ? `<g transform="translate(19,1) scale(0.55)"><path d="M12 2l2.9 6 6.6.6-5 4.5 1.5 6.5L12 16.2 6 19.6l1.5-6.5-5-4.5 6.6-.6z" fill="#facc15" stroke="#ca8a04" stroke-width="1"/></g>`
    : "";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <circle cx="14" cy="16" r="10" fill="${fill}" stroke="white" stroke-width="2"/>
      ${star}
    </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
