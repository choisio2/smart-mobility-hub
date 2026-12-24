/** 묶음 마커: 그 구역의 장소 수를 검은 원으로 보여주고, 누르면 그 위치로 확대한다 (10.2) */
import { CustomOverlayMap } from "react-kakao-maps-sdk";

// 개수가 많을수록 큰 원
const STEPS = [
  { below: 10, size: 36, fontSize: 13 },
  { below: 100, size: 42, fontSize: 14 },
  { below: 1000, size: 50, fontSize: 15 },
  { below: 10000, size: 60, fontSize: 16 },
  { below: Infinity, size: 70, fontSize: 17 },
];

export default function ClusterMarker({ cluster, onClick }) {
  const count = cluster.items.length;
  const { size, fontSize } = STEPS.find((step) => count < step.below);

  return (
    <CustomOverlayMap position={{ lat: cluster.lat, lng: cluster.lng }} xAnchor={0.5} yAnchor={0.5} clickable>
      <button
        type="button"
        onClick={onClick}
        aria-label={`${count}곳 확대해서 보기`}
        className="flex items-center justify-center rounded-full border-2 border-white bg-primary/90 font-heading font-bold text-white shadow-card"
        style={{ width: size, height: size, fontSize }}
      >
        {count}
      </button>
    </CustomOverlayMap>
  );
}
