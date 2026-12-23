/** 묶음 마커: 그 구역의 장소 수를 카카오맵 기본 클러스터 모양으로 보여주고, 누르면 그 위치로 확대한다 (10.2) */
import { CustomOverlayMap } from "react-kakao-maps-sdk";

const IMAGE_URL = "https://t1.kakaocdn.net/mapjsapi/images/services/mapclusterer/cluster.png";

// 카카오맵 기본 클러스터와 같은 값: 개수가 많을수록 크고 진한 원. offsetY는 이미지 안에서 각 원의 위치
const STEPS = [
  { below: 10, size: 52, fontSize: 14, offsetY: 0 },
  { below: 100, size: 56, fontSize: 16, offsetY: -90 },
  { below: 1000, size: 66, fontSize: 18, offsetY: -180 },
  { below: 10000, size: 78, fontSize: 20, offsetY: -270 },
  { below: Infinity, size: 90, fontSize: 22, offsetY: -360 },
];

export default function ClusterMarker({ cluster, onClick }) {
  const count = cluster.items.length;
  const { size, fontSize, offsetY } = STEPS.find((step) => count < step.below);

  return (
    <CustomOverlayMap position={{ lat: cluster.lat, lng: cluster.lng }} xAnchor={0.5} yAnchor={0.5} clickable>
      <button
        type="button"
        onClick={onClick}
        aria-label={`${count}곳 확대해서 보기`}
        className="block text-center font-bold text-black"
        style={{ width: size, height: size, fontSize, background: `url("${IMAGE_URL}") 0 ${offsetY}px` }}
      >
        {count}
      </button>
    </CustomOverlayMap>
  );
}
