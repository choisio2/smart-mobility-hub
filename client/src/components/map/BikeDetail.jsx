/** 따릉이 대여소 상세 내용 (패널·바텀시트 공용). */
import { useEffect, useState } from "react";
import { findNearbyBikes } from "../../utils/nearbyBike.js";
import FavoriteButton from "../common/FavoriteButton.jsx";
import CellBar from "./CellBar.jsx";
import DetailLayout from "./DetailLayout.jsx";
import UpdatedLabel from "./UpdatedLabel.jsx";

const NEARBY_COUNT = 3;
const FEW_MAX = 3; // 지도 마커 색과 같은 기준: 0 / 1~3 / 4 이상

const THEMES = {
  none: { text: "대여할 자전거 없음", card: "bg-red-100", color: "text-red-800" },
  few: { text: "얼마 안 남았어요", card: "bg-yellow-100", color: "text-yellow-800" },
  enough: { text: "여유 있음", card: "bg-green-100", color: "text-green-800" },
};

// ── 도우미 ──
function levelOf(count) {
  if (count <= 0) return "none";
  return count <= FEW_MAX ? "few" : "enough";
}

// 자전거를 거치대 수보다 많이 세워 둔 곳이 있어 "8개 중 11개 사용 중"이 되지 않게 나눈다
function rackText({ available, total }) {
  if (available > total) return `거치대 ${total}개 · 자전거 ${available}대`;
  return `거치대 ${total}개 중 ${available}개 사용 중`;
}

// 카카오맵 길찾기 주소. 쉼표는 인코딩해도 구분자로 읽혀 목적지가 사라지므로 이름에서 뺀다
function directionsUrl({ name, lat, lng }) {
  return `https://map.kakao.com/link/to/${encodeURIComponent(name.replaceAll(",", " "))},${lat},${lng}`;
}

function BikeStatusCard({ station, source, updatedAt }) {
  const { available, total } = station;
  const theme = THEMES[levelOf(available)];

  return (
    <section className={`rounded-xl p-4 ${theme.card}`}>
      <p className={`text-sm ${theme.color}`}>지금 대여 가능</p>
      <div className={`mb-1 flex items-end justify-between gap-2 ${theme.color}`}>
        <p className="whitespace-nowrap">
          <span className="text-[44px] font-bold leading-tight">{available}</span>
          <span className="ml-0.5 text-lg">대</span>
        </p>
        <p className="pb-2 text-sm font-semibold">{theme.text}</p>
      </div>
      <CellBar
        colors={Array.from({ length: total }, (_, i) => (i < available ? "bg-green-600" : "bg-gray-400"))}
        label={rackText(station)}
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-gray-600">{rackText(station)}</span>
        <UpdatedLabel source={source} updatedAt={updatedAt} />
      </div>
    </section>
  );
}


// ── 본문 ──
export default function BikeDetail({ station, source, updatedAt, onClose, collapsed, onPeekHeight }) {
  const [nearby, setNearby] = useState(null); // null: 찾는 중
  const [failed, setFailed] = useState(false);

  const { stationId, lat, lng } = station;

  useEffect(() => {
    let ignore = false;
    findNearbyBikes({ lat, lng }, { limit: NEARBY_COUNT, excludeId: stationId })
      .then((found) => !ignore && setNearby(found))
      .catch(() => !ignore && setFailed(true));
    return () => {
      ignore = true;
    };
  }, [stationId, lat, lng]);

  const summary = (
    <>
      <div className="flex min-h-8 items-center gap-2 text-xs font-medium">
        <span className="rounded-md bg-green-100 px-2 py-1 text-green-800">🚲 따릉이 대여소</span>
        {station.stationNo && (
          <span className="rounded-md bg-gray-100 px-2 py-1 text-gray-600">No. {station.stationNo}</span>
        )}
        <button type="button" onClick={onClose} aria-label="닫기" className="-mr-2 ml-auto h-8 w-8 text-lg text-gray-500">
          ✕
        </button>
      </div>

      <h2 className="mb-3 mt-1 break-words text-[22px] font-bold leading-snug">{station.name}</h2>

      <BikeStatusCard station={station} source={source} updatedAt={updatedAt} />
    </>
  );

  const footer = (
    <>
      <FavoriteButton target={{ type: "BIKE", targetId: stationId, name: station.name, lat, lng }} />
      <a
        href={directionsUrl(station)}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg bg-green-700 py-3 text-center font-semibold text-white"
      >
        카카오맵으로 길찾기
      </a>
    </>
  );

  return (
    <DetailLayout summary={summary} footer={footer} collapsed={collapsed} onPeekHeight={onPeekHeight}>
      <section>
        <h3 className="text-sm font-semibold">근처 다른 대여소</h3>
        {failed && <p className="py-2 text-sm text-gray-500">근처 대여소를 불러오지 못했습니다.</p>}
        {!failed && !nearby && <p className="py-2 text-sm text-gray-500">찾는 중...</p>}
        {nearby?.length === 0 && <p className="py-2 text-sm text-gray-500">1km 안에 다른 대여소가 없습니다.</p>}
        <ul className="divide-y divide-gray-200">
          {nearby?.map((s) => (
            <li key={s.stationId} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 break-words">
                {s.name} <span className="text-gray-500">· {Math.round(s.distance)}m</span>
              </span>
              <span className={`shrink-0 ${THEMES[levelOf(s.available)].color}`}>{s.available}대</span>
            </li>
          ))}
        </ul>
      </section>
    </DetailLayout>
  );
}
