/** 전기차 충전소 상세 내용 (패널·바텀시트 공용). */
import { Link } from "react-router-dom";
import FavoriteButton from "../common/FavoriteButton.jsx";
import SourceBadge from "../common/SourceBadge.jsx";

export default function EvDetail({ station, source, updatedAt }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <h2 className="text-lg font-bold">{station.name}</h2>
        {station.isPartner && (
          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">제휴 충전소</span>
        )}
        <SourceBadge source={source} updatedAt={updatedAt} />
      </div>

      {station.address && <p className="text-sm text-gray-500">{station.address}</p>}

      <p className="text-sm">
        사용 가능 <span className="font-semibold">{station.available}</span> / 전체 {station.total}
      </p>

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
        <Link to={`/reserve/${station.statId}`} className="text-center bg-green-600 text-white rounded py-2">
          예약하기
        </Link>
      ) : (
        <p className="text-xs text-gray-400">제휴 충전소만 예약할 수 있습니다.</p>
      )}
    </div>
  );
}
