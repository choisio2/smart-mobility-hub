/** 찜 카드: 누르면 지도에서 해당 위치의 패널이 열리고, 하트 버튼으로 해제한다 (10.2) */
import { Link } from "react-router-dom";
import { HeartIcon } from "../common/Icons.jsx";
import { mapLink } from "../../utils/mapLink.js";

export default function FavoriteCard({ favorite, busy, onRemove }) {
  return (
    <li className="flex items-center rounded-2xl border bg-white transition-colors hover:border-primary">
      <Link to={mapLink(favorite)} className="min-w-0 flex-1 p-4">
        <h3 className="font-semibold">{favorite.name}</h3>
        {favorite.address && <p className="mt-1 text-sm text-secondary">{favorite.address}</p>}
        <p className="mt-2 text-xs font-medium text-primary underline underline-offset-4">지도에서 보기</p>
      </Link>
      <button
        type="button"
        onClick={() => onRemove(favorite)}
        disabled={busy}
        aria-label={`${favorite.name} 찜 해제`}
        className="p-4 text-primary disabled:opacity-50"
      >
        <HeartIcon filled className="h-6 w-6" />
      </button>
    </li>
  );
}
