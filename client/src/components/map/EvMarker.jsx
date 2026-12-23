/** 전기차 충전소 마커: 사용 가능(초록) / 사용 중(노랑) / 이용 불가·확인 불가(회색), 제휴는 별 표시 (10.2) */
import { MapMarker } from "react-kakao-maps-sdk";
import { circleMarkerImage } from "../../utils/markerIcon.js";

function colorFor(station) {
  if (station.available > 0) return "green";
  // 충전 중인 곳이 하나도 없으면 기다려도 쓸 수 없는 곳(통신 이상·점검·중지)이다. 목업에는 charging이 없다.
  if (station.total === 0 || station.charging === 0) return "gray";
  return "yellow";
}

export default function EvMarker({ station, onClick }) {
  const image = {
    src: circleMarkerImage(colorFor(station), { withStar: station.isPartner }),
    size: { width: 32, height: 32 },
  };

  return (
    <MapMarker
      position={{ lat: station.lat, lng: station.lng }}
      image={image}
      title={station.name}
      onClick={onClick}
    />
  );
}
