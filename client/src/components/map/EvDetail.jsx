/** 전기차 충전소 상세 내용 (패널·바텀시트 공용). */
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvDetail } from "../../api/mobilityApi.js";
import { countChargers, parkingLabel, speedTags, openHoursLabel } from "../../utils/evStatus.js";
import { findNearbyBikes } from "../../utils/nearbyBike.js";
import FavoriteButton from "../common/FavoriteButton.jsx";
import { BoltIcon, CloseIcon } from "../common/Icons.jsx";
import Toast from "../common/Toast.jsx";
import ChargerList from "./ChargerList.jsx";
import DetailLayout from "./DetailLayout.jsx";
import EvStatusCard from "./EvStatusCard.jsx";

// ── 도우미 ──
// 휴대폰에서 http 주소로 접속하면 navigator.clipboard가 없어 예전 방식으로 복사한다
async function copyText(text) {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const input = document.createElement("textarea");
  input.value = text;
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  const copied = document.execCommand("copy");
  input.remove();
  if (!copied) throw new Error("복사 실패");
}

// undefined: 찾는 중, null: 1km 안에 없음
function bikeLabel(bike) {
  if (bike === undefined) return "찾는 중...";
  if (bike === null) return "1km 안에 없음";
  if (bike.error) return "확인 불가";
  return `${Math.round(bike.distance)}m · ${bike.available}대${bike.isMock ? " (예시)" : ""}`;
}

function InfoCell({ label, value }) {
  return (
    <div className="min-w-0 rounded-xl border bg-surface px-3 py-2">
      <dt className="text-xs text-secondary">{label}</dt>
      <dd className="break-words text-sm">{value}</dd>
    </div>
  );
}


// ── 본문 ──
export default function EvDetail({ station, source, updatedAt, onClose, collapsed, onPeekHeight }) {
  const [detail, setDetail] = useState(null); // { station, source, updatedAt }
  const [failed, setFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [bike, setBike] = useState(undefined);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  const { statId, lat, lng } = station;

  // 충전기 목록·주차료 등은 지도 목록 응답에 없어서 패널을 열 때 따로 받는다
  useEffect(() => {
    let ignore = false;
    setFailed(false);
    getEvDetail(statId)
      .then((data) => !ignore && setDetail(data))
      .catch(() => !ignore && setFailed(true));
    return () => {
      ignore = true;
    };
  }, [statId, retryKey]);

  useEffect(() => {
    let ignore = false;
    findNearbyBikes({ lat, lng }, { limit: 1 })
      .then(([nearest]) => !ignore && setBike(nearest ?? null))
      .catch(() => !ignore && setBike({ error: true }));
    return () => {
      ignore = true;
    };
  }, [lat, lng]);

  async function handleCopy() {
    try {
      await copyText(station.address);
      setToast({ type: "success", message: "주소를 복사했습니다." });
    } catch {
      setToast({ type: "error", message: "주소를 복사하지 못했습니다." });
    }
  }

  const chargers = detail?.station.chargers;
  const info = detail?.station;

  const summary = (
    <>
      <div className="flex min-h-8 items-center gap-2 text-xs font-medium">
        {speedTags(chargers).map((tag) => (
          <span key={tag} className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-primary">
            {tag === "급속" && <BoltIcon className="h-3.5 w-3.5" />}
            {tag}
          </span>
        ))}
        {station.isPartner && <span className="rounded-full bg-primary px-2.5 py-1 text-white">제휴</span>}
        <button type="button" onClick={onClose} aria-label="닫기" className="-mr-2 ml-auto flex h-8 w-8 items-center justify-center text-secondary hover:text-primary">
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <h2 className="mt-1 break-words text-[22px] font-bold leading-snug">{station.name}</h2>
      {station.address && (
        <p className="mb-3 mt-1 text-xs text-secondary">
          {station.address}
          <button type="button" onClick={handleCopy} aria-label="주소 복사" className="text-link ml-1 px-1">
            복사
          </button>
        </p>
      )}

      <EvStatusCard
        counts={countChargers(station, chargers)}
        source={detail?.source ?? source}
        updatedAt={detail?.updatedAt ?? updatedAt}
      />
    </>
  );

  const footer = (
    <>
      <FavoriteButton
        target={{
          type: "EV",
          targetId: station.statId,
          name: station.name,
          address: station.address,
          lat: station.lat,
          lng: station.lng,
        }}
      />
      {station.isPartner ? (
        <Link
          to={`/reserve/${station.statId}`}
          className="btn-primary py-3"
        >
          이 충전소 예약하기
        </Link>
      ) : (
        <p className="py-1 text-center text-xs text-secondary">제휴 충전소만 예약할 수 있습니다.</p>
      )}
    </>
  );

  return (
    <>
      <DetailLayout summary={summary} footer={footer} collapsed={collapsed} onPeekHeight={onPeekHeight}>
        {failed && (
          <p className="text-sm text-secondary">
            충전기 정보를 불러오지 못했습니다.
            <button type="button" onClick={() => setRetryKey((key) => key + 1)} className="text-link ml-1">
              다시 시도
            </button>
          </p>
        )}
        {!failed && !detail && <p className="text-sm text-secondary">충전기 정보를 불러오는 중...</p>}
        {chargers?.length > 0 && <ChargerList chargers={chargers} />}
        {chargers?.length === 0 && <p className="text-sm text-secondary">충전기별 정보가 없습니다.</p>}

        <dl className="grid grid-cols-2 gap-2">
          <InfoCell label="이용 시간" value={info ? openHoursLabel(info.useTime) : "-"} />
          <InfoCell label="주차료" value={info ? parkingLabel(info.parkingFree) : "-"} />
          <InfoCell label="운영 기관" value={info ? info.busiNm || "정보 없음" : "-"} />
          <InfoCell label="근처 따릉이" value={bikeLabel(bike)} />
        </dl>
      </DetailLayout>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
