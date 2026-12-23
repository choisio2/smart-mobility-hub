/** 특정 충전소·대여소의 상세 패널이 바로 열리는 지도 주소를 만든다 (10.1) */
export function mapLink({ type, targetId, lat, lng }) {
  return `/map?${new URLSearchParams({ type, id: targetId, lat, lng })}`;
}
