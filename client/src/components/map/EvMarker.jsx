/** 전기차 충전소 마커: 사용 가능(초록) / 사용 중(주황) / 확인 불가(회색), 제휴는 별 표시 (10.2) */
import { MapMarker } from "react-kakao-maps-sdk";
import { circleMarkerImage } from "../../utils/markerIcon.js";

function colorFor(station) {
  if (station.total === 0) return "gray";
  return station.available > 0 ? "green" : "orange";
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
