/** 레이어 하나(전기차 또는 따릉이)를 그린다. 가까이서 보면 낱개 마커, 멀리서 보면 묶음 마커. */
import { useMemo } from "react";
import { useMap } from "react-kakao-maps-sdk";
import { CLUSTER_MIN_LEVEL, clusterByGrid, filterByBounds } from "../../utils/gridCluster.js";
import EvMarker from "./EvMarker.jsx";
import BikeMarker from "./BikeMarker.jsx";
import ClusterMarker from "./ClusterMarker.jsx";

export default function StationLayer({ type, stations, view, onSelect }) {
  const map = useMap();
  const Marker = type === "EV" ? EvMarker : BikeMarker;

  const clusters = useMemo(() => {
    if (!view) return [];
    const visible = filterByBounds(stations, view.bounds);
    if (view.level >= CLUSTER_MIN_LEVEL) return clusterByGrid(visible, view.level);
    return visible.map((s) => ({ key: s.statId ?? s.stationId, items: [s] }));
  }, [stations, view]);

  function zoomTo(cluster) {
    const position = new window.kakao.maps.LatLng(cluster.lat, cluster.lng);
    map.setLevel(Math.max(view.level - 2, 1), { anchor: position });
    map.setCenter(position);
  }

  return clusters.map((cluster) =>
    cluster.items.length === 1 ? (
      <Marker key={cluster.key} station={cluster.items[0]} onClick={() => onSelect(cluster.items[0])} />
    ) : (
      <ClusterMarker key={cluster.key} cluster={cluster} onClick={() => zoomTo(cluster)} />
    ),
  );
}
