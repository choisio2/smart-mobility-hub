/** 마이페이지: 내 예약 / 찜한 충전소 / 찜한 따릉이 / 나의 에코 도시 탭 (10.2, 21.4). 선택한 탭은 주소(?tab=)에 남겨 뒤로 가기에도 유지한다. */
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { cancelReservation, listMyReservations } from "../api/reservationApi.js";
import { useAuthStore } from "../stores/useAuthStore.js";
import { useFavoriteStore } from "../stores/useFavoriteStore.js";
import MyTabs, { MY_TABS } from "../components/mypage/MyTabs.jsx";
import ReservationCard from "../components/mypage/ReservationCard.jsx";
import EcoTab from "../components/mypage/EcoTab.jsx";
import FavoriteCard from "../components/mypage/FavoriteCard.jsx";
import ReserveConfirmModal from "../components/reserve/ReserveConfirmModal.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Spinner from "../components/common/Spinner.jsx";
import Toast from "../components/common/Toast.jsx";

// ── 내 예약 탭 ──
function ReservationsTab({ showToast }) {
  const [data, setData] = useState(null); // { upcoming, past }
  const [failed, setFailed] = useState(false);
  const [canceling, setCanceling] = useState(null); // 취소 확인 중인 예약
  const [busy, setBusy] = useState(false);
  const closeModal = useCallback(() => setCanceling(null), []);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [upcoming, past] = await Promise.all([listMyReservations("upcoming"), listMyReservations("past")]);
      // 서버는 최신순으로 준다. 다가오는 예약은 가까운 시간이 위로 오게 뒤집는다.
      setData({ upcoming: [...upcoming.reservations].reverse(), past: past.reservations });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCancel() {
    setBusy(true);
    try {
      await cancelReservation(canceling._id);
      showToast({ message: "예약을 취소했습니다." });
    } catch (err) {
      showToast({ type: "error", message: err.response?.data?.error?.message || "예약을 취소하지 못했습니다." });
    } finally {
      setBusy(false);
      setCanceling(null);
      load();
    }
  }

  if (failed) {
    return (
      <EmptyState message="예약을 불러오지 못했습니다.">
        <button type="button" onClick={load} className="text-link">
          다시 시도
        </button>
      </EmptyState>
    );
  }
  if (!data) return <Spinner />;

  return (
    <>
      <h2 className="mb-3 font-semibold">다가오는 예약</h2>
      {data.upcoming.length === 0 ? (
        <EmptyState message="다가오는 예약이 없습니다.">
          <Link to="/map" className="text-link">
            지도에서 충전소 찾기
          </Link>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.upcoming.map((r) => (
            <ReservationCard key={r._id} reservation={r} onCancel={setCanceling} />
          ))}
        </ul>
      )}

      {data.past.length > 0 && (
        <>
          <h2 className="mt-8 mb-3 font-semibold">지난 예약 · 취소 내역</h2>
          <ul className="flex flex-col gap-3">
            {data.past.map((r) => (
              <ReservationCard key={r._id} reservation={r} />
            ))}
          </ul>
        </>
      )}

      {canceling && (
        <ReserveConfirmModal
          title="예약을 취소할까요?"
          stationName={canceling.stationName}
          date={canceling.date}
          timeSlot={canceling.timeSlot}
          confirmLabel="예약 취소"
          danger
          busy={busy}
          onConfirm={handleCancel}
          onClose={closeModal}
        />
      )}
    </>
  );
}


// ── 찜 탭 (충전소·따릉이 공용) ──
function FavoritesTab({ type, showToast }) {
  const favorites = useFavoriteStore((s) => s.favorites);
  const status = useFavoriteStore((s) => s.status);
  const fetchFavorites = useFavoriteStore((s) => s.fetch);
  const remove = useFavoriteStore((s) => s.remove);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (status === "idle") fetchFavorites();
  }, [status, fetchFavorites]);

  async function handleRemove(favorite) {
    setBusyId(favorite.targetId);
    try {
      await remove(favorite.type, favorite.targetId);
      showToast({ message: "찜을 해제했습니다." });
    } catch (err) {
      showToast({ type: "error", message: err.response?.data?.error?.message || "찜을 해제하지 못했습니다." });
    } finally {
      setBusyId(null);
    }
  }

  if (status === "error") {
    return (
      <EmptyState message="찜 목록을 불러오지 못했습니다.">
        <button type="button" onClick={fetchFavorites} className="text-link">
          다시 시도
        </button>
      </EmptyState>
    );
  }
  if (status !== "ready") return <Spinner />;

  const items = favorites.filter((f) => f.type === type);
  if (items.length === 0) {
    return (
      <EmptyState message={type === "EV" ? "찜한 충전소가 없습니다." : "찜한 따릉이 대여소가 없습니다."}>
        <Link to="/map" className="text-link">
          지도에서 찾아보기
        </Link>
      </EmptyState>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((f) => (
        <FavoriteCard key={f._id} favorite={f} busy={busyId === f.targetId} onRemove={handleRemove} />
      ))}
    </ul>
  );
}


// ── 페이지 ──
export default function MyPage() {
  const user = useAuthStore((s) => s.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  const requested = searchParams.get("tab");
  const tab = MY_TABS.some((t) => t.value === requested) ? requested : "reservations";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">{user?.nickname}님의 마이페이지</h1>
      <p className="mb-4 text-sm text-secondary">{user?.email}</p>

      <MyTabs value={tab} onChange={(value) => setSearchParams({ tab: value }, { replace: true })} />

      <div className="mt-5">
        {tab === "reservations" && <ReservationsTab showToast={setToast} />}
        {tab === "ev" && <FavoritesTab type="EV" showToast={setToast} />}
        {tab === "bike" && <FavoritesTab type="BIKE" showToast={setToast} />}
        {tab === "eco" && <EcoTab showToast={setToast} />}
      </div>

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
