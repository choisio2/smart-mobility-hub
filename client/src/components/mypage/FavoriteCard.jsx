/** 찜 카드: 누르면 지도에서 해당 위치의 패널이 열리고, ♥ 버튼으로 해제한다 (10.2) */
import { Link } from "react-router-dom";
import { mapLink } from "../../utils/mapLink.js";

export default function FavoriteCard({ favorite, busy, onRemove }) {
  return (
    <li className="flex items-center rounded-lg border bg-white">
      <Link to={mapLink(favorite)} className="min-w-0 flex-1 p-4">
        <h3 className="font-semibold">{favorite.name}</h3>
        {favorite.address && <p className="mt-1 text-sm text-gray-500">{favorite.address}</p>}
        <p className="mt-1 text-xs text-green-700">지도에서 보기</p>
      </Link>
      <button
        type="button"
        onClick={() => onRemove(favorite)}
        disabled={busy}
        aria-label={`${favorite.name} 찜 해제`}
        className="p-4 text-2xl text-red-500 disabled:opacity-50"
      >
        ♥
      </button>
    </li>
  );
}
