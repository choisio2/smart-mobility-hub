/** 지도 본체: 카카오맵 + 레이어별 마커 + 클러스터러 + bounds 재조회 (10.2, 10.3) */
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Map, MarkerClusterer, useKakaoLoader } from "react-kakao-maps-sdk";
import { useMapStore } from "../../stores/useMapStore.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { listEv, listBikes } from "../../api/mobilityApi.js";
import SourceBadge from "../common/SourceBadge.jsx";
import Toast from "../common/Toast.jsx";
import EvMarker from "./EvMarker.jsx";
import BikeMarker from "./BikeMarker.jsx";

const SEOUL_CITY_HALL = { lat: 37.5665, lng: 126.978 };

// /map?type=EV&id=...&lat=...&lng=... 를 읽는다. 값이 빠졌거나 잘못되면 null (10.1)
function parseTarget(params) {
  const type = params.get("type");
  const id = params.get("id");
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  if (!["EV", "BIKE"].includes(type) || !id || !lat || !lng) return null;
  return { type, id, lat, lng };
}

export default function MobilityMap() {
  const [loading, error] = useKakaoLoader({
    appkey: import.meta.env.VITE_KAKAO_JS_KEY,
    libraries: ["clusterer"],
  });

  const layer = useMapStore((s) => s.layer);
  const select = useMapStore((s) => s.select);
  const setBounds = useMapStore((s) => s.setBounds);
  const setLayer = useMapStore((s) => s.setLayer);
  const clear = useMapStore((s) => s.clear);

  // 찜 목록에서 넘어온 대상. 목록 응답에서 찾아 패널을 열고 나면 pendingRef를 비운다.
  const [searchParams] = useSearchParams();
  const [target] = useState(() => parseTarget(searchParams));
  const pendingRef = useRef(target);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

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
    if (!target) return;
    clear(); // 이전에 보던 패널이 남아 있지 않게 한다
    setLayer(target.type);
  }, [target, clear, setLayer]);

  // 목록에서 찾아야 사용 가능 대수·출처까지 마커를 눌렀을 때와 똑같이 보여줄 수 있다
  const openPending = useCallback(
    (type, data) => {
      const pending = pendingRef.current;
      if (pending?.type !== type) return;
      pendingRef.current = null;

      const station = data.stations.find((s) => (type === "EV" ? s.statId : s.stationId) === pending.id);
      if (station) {
        select({ type, id: pending.id, station, source: data.source, updatedAt: data.updatedAt });
      } else {
        setToast({ type: "error", message: "이 장소의 현재 정보를 찾을 수 없습니다." });
      }
    },
    [select],
  );

  useEffect(() => {
    if (!bounds) return;
    setBounds(bounds);

    if (layer === "ALL" || layer === "EV") {
      listEv(bounds).then((data) => {
        setEvStations(data.stations);
        setEvMeta({ source: data.source, updatedAt: data.updatedAt });
        openPending("EV", data);
      });
    }
    if (layer === "ALL" || layer === "BIKE") {
      listBikes(bounds).then((data) => {
        setBikeStations(data.stations);
        setBikeMeta({ source: data.source, updatedAt: data.updatedAt });
        openPending("BIKE", data);
      });
    }
  }, [bounds, layer, setBounds, openPending]);

  if (loading) {
    return <div className="flex items-center justify-center h-full text-gray-400">지도를 불러오는 중...</div>;
  }
  if (error) {
    return <div className="flex items-center justify-center h-full text-red-500">지도를 불러오지 못했습니다.</div>;
  }

  return (
    <>
      <Map
        center={target ?? SEOUL_CITY_HALL}
        level={target ? 3 : 6}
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
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
