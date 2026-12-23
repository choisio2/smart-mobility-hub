/** 따릉이 대여소 상세 내용 (패널·바텀시트 공용). */
import FavoriteButton from "../common/FavoriteButton.jsx";
import SourceBadge from "../common/SourceBadge.jsx";

export default function BikeDetail({ station, source, updatedAt }) {
  const empty = Math.max(station.total - station.available, 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <h2 className="text-lg font-bold">{station.name}</h2>
        <SourceBadge source={source} updatedAt={updatedAt} />
      </div>

      <p className="text-sm">
        대여 가능 <span className="font-semibold">{station.available}</span>대 · 빈 거치대 {empty}개 (전체{" "}
        {station.total})
      </p>

      <FavoriteButton
        target={{ type: "BIKE", targetId: station.stationId, name: station.name, lat: station.lat, lng: station.lng }}
      />
    </div>
  );
}
