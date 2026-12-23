/** 지도 본체: 카카오맵 + 레이어별 마커 + 클러스터러 + bounds 재조회 (10.2, 10.3) */
import { useCallback, useEffect, useState } from "react";
import { Map, MarkerClusterer, useKakaoLoader } from "react-kakao-maps-sdk";
import { useMapStore } from "../../stores/useMapStore.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { listEv, listBikes } from "../../api/mobilityApi.js";
import SourceBadge from "../common/SourceBadge.jsx";
import EvMarker from "./EvMarker.jsx";
import BikeMarker from "./BikeMarker.jsx";

const SEOUL_CITY_HALL = { lat: 37.5665, lng: 126.978 };

export default function MobilityMap() {
  const [loading, error] = useKakaoLoader({
    appkey: import.meta.env.VITE_KAKAO_JS_KEY,
    libraries: ["clusterer"],
  });

  const layer = useMapStore((s) => s.layer);
  const select = useMapStore((s) => s.select);
  const setBounds = useMapStore((s) => s.setBounds);

  const [evStations, setEvStations] = useState([]);
  const [evMeta, setEvMeta] = useState({ source: null, updatedAt: null });
  const [bikeStations, setBikeStations] = useState([]);
  const [bikeMeta, setBikeMeta] = useState({ source: null, updatedAt: null });
  const [rawBounds, setRawBounds] = useState(null);

  // 지도 이동이 끝날 때(onIdle)마다 bounds가 바뀌지만, 공공 API는 300ms 안에 움직임이 멈췄을 때만 부른다.
  const bounds = useDebounce(rawBounds, 300);

  const handleIdle = useCallback((map) => {
    const b = map.getBounds();
    setRawBounds({
      swLat: b.getSouthWest().getLat(),
      swLng: b.getSouthWest().getLng(),
      neLat: b.getNorthEast().getLat(),
      neLng: b.getNorthEast().getLng(),
    });
  }, []);

  useEffect(() => {
    if (!bounds) return;
    setBounds(bounds);

    if (layer === "ALL" || layer === "EV") {
      listEv(bounds).then((data) => {
        setEvStations(data.stations);
        setEvMeta({ source: data.source, updatedAt: data.updatedAt });
      });
    }
    if (layer === "ALL" || layer === "BIKE") {
      listBikes(bounds).then((data) => {
        setBikeStations(data.stations);
        setBikeMeta({ source: data.source, updatedAt: data.updatedAt });
      });
    }
  }, [bounds, layer, setBounds]);

  if (loading) {
    return <div className="flex items-center justify-center h-full text-gray-400">지도를 불러오는 중...</div>;
  }
  if (error) {
    return <div className="flex items-center justify-center h-full text-red-500">지도를 불러오지 못했습니다.</div>;
  }

  return (
    <>
      <Map
        center={SEOUL_CITY_HALL}
        level={6}
        style={{ width: "100%", height: "100%" }}
        onCreate={handleIdle}
        onIdle={handleIdle}
      >
        {(layer === "ALL" || layer === "EV") && (
          <MarkerClusterer averageCenter minLevel={6}>
            {evStations.map((station) => (
              <EvMarker
                key={station.statId}
                station={station}
                onClick={() => select({ type: "EV", id: station.statId, station, ...evMeta })}
              />
            ))}
          </MarkerClusterer>
        )}

        {(layer === "ALL" || layer === "BIKE") && (
          <MarkerClusterer averageCenter minLevel={6}>
            {bikeStations.map((station) => (
              <BikeMarker
                key={station.stationId}
                station={station}
                onClick={() => select({ type: "BIKE", id: station.stationId, station, ...bikeMeta })}
              />
            ))}
          </MarkerClusterer>
        )}
      </Map>

      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1 items-end pointer-events-none">
        {(layer === "ALL" || layer === "EV") && <SourceBadge label="전기차" {...evMeta} />}
        {(layer === "ALL" || layer === "BIKE") && <SourceBadge label="따릉이" {...bikeMeta} />}
      </div>
    </>
  );
}
