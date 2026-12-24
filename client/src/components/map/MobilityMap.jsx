/** 지도 본체: 카카오맵 + 레이어별 마커 + bounds 재조회 + 다시 찾기 버튼 (10.2, 10.3) */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Map, useKakaoLoader } from "react-kakao-maps-sdk";
import { useMapStore } from "../../stores/useMapStore.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { listEv, listBikes } from "../../api/mobilityApi.js";
import { filterByBounds } from "../../utils/gridCluster.js";
import { RefreshIcon } from "../common/Icons.jsx";
import SourceBadge from "../common/SourceBadge.jsx";
import Toast from "../common/Toast.jsx";
import PartnerFilter from "./PartnerFilter.jsx";
import StationLayer from "./StationLayer.jsx";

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
  });

  const layer = useMapStore((s) => s.layer);
  const select = useMapStore((s) => s.select);
  const setBounds = useMapStore((s) => s.setBounds);
  const setLayer = useMapStore((s) => s.setLayer);
  const clear = useMapStore((s) => s.clear);
  const partnerOnly = useMapStore((s) => s.partnerOnly);
  const setPartnerOnly = useMapStore((s) => s.setPartnerOnly);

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
  const [rawView, setRawView] = useState(null); // { bounds, level }
  const [refreshKey, setRefreshKey] = useState(0); // 다시 찾기 버튼을 누를 때마다 1씩 커진다
  const [searching, setSearching] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);

  // 지도 이동이 끝날 때(onIdle)마다 bounds가 바뀌지만, 공공 API는 300ms 안에 움직임이 멈췄을 때만 부른다.
  const view = useDebounce(rawView, 300);

  const handleIdle = useCallback((map) => {
    const b = map.getBounds();
    setRawView({
      bounds: {
        swLat: b.getSouthWest().getLat(),
        swLng: b.getSouthWest().getLng(),
        neLat: b.getNorthEast().getLat(),
        neLng: b.getNorthEast().getLng(),
      },
      level: map.getLevel(),
    });
  }, []);

  useEffect(() => {
    if (!target) return;
    clear(); // 이전에 보던 패널이 남아 있지 않게 한다
    setLayer(target.type);
    setPartnerOnly(false); // 찜한 곳이 비제휴여도 마커가 보이게 한다
  }, [target, clear, setLayer, setPartnerOnly]);

  // 제휴만 볼 때는 이미 받은 목록에서 걸러내므로 다시 조회하지 않는다
  const shownEvStations = useMemo(
    () => (partnerOnly ? evStations.filter((s) => s.isPartner) : evStations),
    [evStations, partnerOnly],
  );
  const noPartner =
    layer === "EV" && partnerOnly && !isEmpty && filterByBounds(shownEvStations, view?.bounds).length === 0;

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

  // 지도를 움직였을 때, 레이어를 바꿨을 때, 다시 찾기를 눌렀을 때 현재 화면 범위로 조회한다
  useEffect(() => {
    if (!view) return undefined;
    let ignore = false; // 지도를 또 움직이면 늦게 온 이전 범위의 응답은 버린다
    setBounds(view.bounds);
    setSearching(true);

    const request = layer === "EV" ? listEv(view.bounds) : listBikes(view.bounds);
    request
      .then((data) => {
        if (ignore) return;
        const meta = { source: data.source, updatedAt: data.updatedAt };
        if (layer === "EV") {
          setEvStations(data.stations);
          setEvMeta(meta);
        } else {
          setBikeStations(data.stations);
          setBikeMeta(meta);
        }
        setIsEmpty(data.stations.length === 0);
        openPending(layer, data);
      })
      .catch(() => {
        if (ignore) return;
        setIsEmpty(false);
        setToast({ type: "error", message: "정보를 불러오지 못했습니다. 다시 찾기를 눌러 주세요." });
      })
      .finally(() => {
        if (!ignore) setSearching(false);
      });

    return () => {
      ignore = true;
    };
  }, [view, layer, refreshKey, setBounds, openPending]);

  if (loading) {
    return <div className="flex items-center justify-center h-full text-secondary">지도를 불러오는 중...</div>;
  }
  if (error) {
    return <div className="flex items-center justify-center h-full text-status-danger">지도를 불러오지 못했습니다.</div>;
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
        {layer === "EV" && (
          <StationLayer
            type="EV"
            stations={shownEvStations}
            view={view}
            onSelect={(station) => select({ type: "EV", id: station.statId, station, ...evMeta })}
          />
        )}
        {layer === "BIKE" && (
          <StationLayer
            type="BIKE"
            stations={bikeStations}
            view={view}
            onSelect={(station) => select({ type: "BIKE", id: station.stationId, station, ...bikeMeta })}
          />
        )}
      </Map>

      <div className="absolute top-20 left-1/2 w-max max-w-full -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <div className="flex flex-wrap justify-center gap-2">
          {layer === "EV" && <PartnerFilter />}
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            disabled={searching}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-white px-4 py-2 text-sm font-medium text-primary shadow-card disabled:text-secondary"
          >
            <RefreshIcon />
            {searching ? "찾는 중..." : "현재 위치에서 다시 찾기"}
          </button>
        </div>
        {noPartner && !searching && (
          <p className="whitespace-nowrap rounded-full bg-primary/90 px-3 py-1.5 text-xs text-white">
            이 지역에는 제휴 충전소가 없습니다. 지도를 축소해 보세요.
          </p>
        )}
        {isEmpty && !searching && (
          <p className="whitespace-nowrap rounded-full bg-primary/90 px-3 py-1.5 text-xs text-white">
            이 지역에는 표시할 장소가 없습니다. (서울만 지원)
          </p>
        )}
      </div>

      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1 items-end pointer-events-none">
        {layer === "EV" && <SourceBadge label="전기차" {...evMeta} />}
        {layer === "BIKE" && <SourceBadge label="따릉이" {...bikeMeta} />}
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
