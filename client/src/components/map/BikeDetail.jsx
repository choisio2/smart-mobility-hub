/** 따릉이 대여소 상세 내용 (패널·바텀시트 공용). */
import { useEffect, useState } from "react";
import { findNearbyBikes } from "../../utils/nearbyBike.js";
import FavoriteButton from "../common/FavoriteButton.jsx";
import { BikeIcon, CloseIcon } from "../common/Icons.jsx";
import CellBar from "./CellBar.jsx";
import DetailLayout from "./DetailLayout.jsx";
import UpdatedLabel from "./UpdatedLabel.jsx";

const NEARBY_COUNT = 3;
const FEW_MAX = 3; // 지도 마커 색과 같은 기준: 0 / 1~3 / 4 이상

const THEMES = {
  none: { text: "대여할 자전거 없음", card: "bg-status-danger-soft", color: "text-status-danger-text" },
  few: { text: "얼마 안 남았어요", card: "bg-status-warn-soft", color: "text-status-warn-text" },
  enough: { text: "여유 있음", card: "bg-status-ok-soft", color: "text-status-ok-text" },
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
    <section className={`rounded-2xl p-4 ${theme.card}`}>
      <p className={`text-sm ${theme.color}`}>지금 대여 가능</p>
      <div className={`mb-1 flex items-end justify-between gap-2 ${theme.color}`}>
        <p className="whitespace-nowrap">
          <span className="text-[44px] font-bold leading-tight">{available}</span>
          <span className="ml-0.5 text-lg">대</span>
        </p>
        <p className="pb-2 text-sm font-semibold">{theme.text}</p>
      </div>
      <CellBar
        colors={Array.from({ length: total }, (_, i) => (i < available ? "bg-status-ok" : "bg-status-off"))}
        label={rackText(station)}
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-status-off-text">{rackText(station)}</span>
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
        <span className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-primary">
          <BikeIcon className="h-3.5 w-3.5" />
          따릉이 대여소
        </span>
        {station.stationNo && (
          <span className="rounded-full border px-2.5 py-1 text-secondary">No. {station.stationNo}</span>
        )}
        <button type="button" onClick={onClose} aria-label="닫기" className="-mr-2 ml-auto flex h-8 w-8 items-center justify-center text-secondary hover:text-primary">
          <CloseIcon className="h-5 w-5" />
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
        className="btn-primary py-3"
      >
        카카오맵으로 길찾기
      </a>
    </>
  );

  return (
    <DetailLayout summary={summary} footer={footer} collapsed={collapsed} onPeekHeight={onPeekHeight}>
      <section>
        <h3 className="text-sm font-semibold">근처 다른 대여소</h3>
        {failed && <p className="py-2 text-sm text-secondary">근처 대여소를 불러오지 못했습니다.</p>}
        {!failed && !nearby && <p className="py-2 text-sm text-secondary">찾는 중...</p>}
        {nearby?.length === 0 && <p className="py-2 text-sm text-secondary">1km 안에 다른 대여소가 없습니다.</p>}
        <ul className="divide-y divide-line">
          {nearby?.map((s) => (
            <li key={s.stationId} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 break-words">
                {s.name} <span className="text-secondary">· {Math.round(s.distance)}m</span>
              </span>
              <span className={`shrink-0 ${THEMES[levelOf(s.available)].color}`}>{s.available}대</span>
            </li>
          ))}
        </ul>
      </section>
    </DetailLayout>
  );
}
