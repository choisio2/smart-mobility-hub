/** 따릉이 대여소 마커: 잔여 0대(빨강) / 1~3대(주황) / 4대 이상(초록) (10.2) */
import { MapMarker } from "react-kakao-maps-sdk";
import { circleMarkerImage } from "../../utils/markerIcon.js";

function colorFor(station) {
  if (station.available <= 0) return "red";
  if (station.available <= 3) return "orange";
  return "green";
}

export default function BikeMarker({ station, onClick }) {
  const image = {
    src: circleMarkerImage(colorFor(station)),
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
