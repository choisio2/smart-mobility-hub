/** 찜 추가·해제 버튼 (충전소·대여소 공용). target: { type, targetId, name, address?, lat, lng } */
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/useAuthStore.js";
import { favoriteKey, useFavoriteStore } from "../../stores/useFavoriteStore.js";
import { mapLink } from "../../utils/mapLink.js";
import { HeartIcon } from "./Icons.jsx";
import Toast from "./Toast.jsx";

export default function FavoriteButton({ target }) {
  const user = useAuthStore((s) => s.user);
  const status = useFavoriteStore((s) => s.status);
  const isFavorite = useFavoriteStore((s) => s.keys.has(favoriteKey(target.type, target.targetId)));
  const fetchFavorites = useFavoriteStore((s) => s.fetch);
  const add = useFavoriteStore((s) => s.add);
  const remove = useFavoriteStore((s) => s.remove);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && status === "idle") fetchFavorites();
  }, [user, status, fetchFavorites]);

  async function handleClick() {
    if (!user) {
      // 로그인하고 나면 보던 충전소·대여소로 돌아온다
      navigate(`/login?redirect=${encodeURIComponent(mapLink(target))}`);
      return;
    }

    setBusy(true);
    try {
      if (isFavorite) await remove(target.type, target.targetId);
      else await add(target);
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.error?.message || "찜을 변경하지 못했습니다." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy || (Boolean(user) && status === "loading")}
        aria-pressed={isFavorite}
        className={`btn-secondary flex items-center justify-center gap-1.5 py-2.5 text-sm ${
          isFavorite ? "border-primary font-semibold" : ""
        }`}
      >
        <HeartIcon filled={isFavorite} />
        {isFavorite ? "찜 해제" : "찜하기"}
      </button>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
