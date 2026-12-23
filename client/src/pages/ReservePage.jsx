/** 예약 페이지: 날짜 탭 + 슬롯 그리드 (10.2). ?change=예약ID가 붙으면 같은 화면을 시간 변경 모드로 쓴다. */
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import { getEvDetail } from "../api/mobilityApi.js";
import { createReservation, getSlots, listMyReservations, updateReservation } from "../api/reservationApi.js";
import { datesFromToday, formatDate } from "../utils/date.js";
import DateTabs from "../components/reserve/DateTabs.jsx";
import SlotGrid from "../components/reserve/SlotGrid.jsx";
import ReserveConfirmModal from "../components/reserve/ReserveConfirmModal.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Spinner from "../components/common/Spinner.jsx";
import Toast from "../components/common/Toast.jsx";

const DATE_COUNT = 8; // 오늘 ~ 7일 뒤

export default function ReservePage() {
  const { statId } = useParams();
  const [searchParams] = useSearchParams();
  const changeId = searchParams.get("change");
  const navigate = useNavigate();

  const [dates] = useState(() => datesFromToday(DATE_COUNT));
  const [date, setDate] = useState(dates[0]);
  const [station, setStation] = useState(null);
  const [reservation, setReservation] = useState(null); // 변경 모드에서 바꿀 예약
  const [pageError, setPageError] = useState("");

  const [slots, setSlots] = useState(null); // null이면 불러오는 중
  const [slotError, setSlotError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selected, setSelected] = useState(null);

  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);
  const closeModal = useCallback(() => setConfirming(false), []);

  // ── 충전소 정보 (변경 모드면 예약에 저장된 이름·주소를 쓴다) ──
  useEffect(() => {
    let ignore = false;
    setStation(null);
    setReservation(null);
    setPageError("");

    async function load() {
      try {
        if (changeId) {
          const { reservations } = await listMyReservations("upcoming");
          if (ignore) return;
          const target = reservations.find((r) => r._id === changeId && r.statId === statId);
          if (!target) {
            setPageError("변경할 수 있는 예약을 찾을 수 없습니다.");
            return;
          }
          setReservation(target);
          setDate(target.date);
          setStation({ name: target.stationName, address: target.address });
          return;
        }

        const data = await getEvDetail(statId);
        if (ignore) return;
        if (data.station.isPartner) setStation(data.station);
        else setPageError("제휴 충전소만 예약할 수 있습니다.");
      } catch (err) {
        if (!ignore) setPageError(err.response?.data?.error?.message || "충전소 정보를 불러오지 못했습니다.");
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [statId, changeId]);


  // ── 슬롯 조회 (날짜를 빠르게 바꿔도 늦게 온 이전 날짜 응답은 버린다) ──
  useEffect(() => {
    let ignore = false;
    setSlots(null);
    setSlotError("");
    setSelected(null);

    getSlots(statId, date)
      .then((data) => {
        if (!ignore) setSlots(data.slots);
      })
      .catch((err) => {
        if (!ignore) setSlotError(err.response?.data?.error?.message || "예약 시간을 불러오지 못했습니다.");
      });

    return () => {
      ignore = true;
    };
  }, [statId, date, refreshKey]);

  function refreshSlots() {
    setRefreshKey((key) => key + 1);
  }


  // ── 예약·변경 실행 ──
  async function handleConfirm() {
    setBusy(true);
    try {
      if (reservation) {
        const data = await updateReservation(reservation._id, { date, timeSlot: selected });
        setReservation(data.reservation);
      } else {
        await createReservation({ statId, date, timeSlot: selected });
      }
      setToast({
        message: reservation ? "예약 시간을 변경했습니다." : "예약이 완료되었습니다.",
        action: { label: "마이페이지로 이동", onClick: () => navigate("/mypage") },
      });
    } catch (err) {
      // 화면에는 비어 보였어도 최종 판단은 서버(DB 유니크 인덱스)가 한다. 409면 그 사이 마감된 것이다.
      const error = err.response?.data?.error;
      setToast({
        type: "error",
        message:
          error?.code === "SLOT_TAKEN"
            ? "방금 다른 사용자가 예약했습니다. 다른 시간을 선택해 주세요."
            : error?.message || "요청에 실패했습니다. 예약 내역을 확인해 주세요.",
      });
    } finally {
      setBusy(false);
      setConfirming(false);
      refreshSlots(); // 성공이든 실패든 최신 슬롯 상태로 맞춘다
    }
  }


  // ── 화면 ──
  if (pageError) {
    return (
      <EmptyState message={pageError}>
        <Link to={changeId ? "/mypage" : "/map"} className="text-green-700 underline">
          {changeId ? "마이페이지로 돌아가기" : "지도로 돌아가기"}
        </Link>
      </EmptyState>
    );
  }
  if (!station) return <Spinner />;

  const actionLabel = reservation ? "시간 변경하기" : "예약하기";

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-28">
      <div className="flex items-center gap-2 flex-wrap">
        <h1 className="text-xl font-bold">{station.name}</h1>
        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">제휴 충전소</span>
      </div>
      {station.address && <p className="mt-1 text-sm text-gray-500">{station.address}</p>}
      {reservation && (
        <p className="mt-3 rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          현재 예약: {formatDate(reservation.date)} {reservation.timeSlot}
        </p>
      )}

      <div className="mt-6">
        <DateTabs dates={dates} value={date} onChange={setDate} />
      </div>

      <h2 className="mt-4 mb-3 font-semibold">{formatDate(date)}</h2>
      {slotError ? (
        <EmptyState message={slotError}>
          <button type="button" onClick={refreshSlots} className="text-green-700 underline">
            다시 시도
          </button>
        </EmptyState>
      ) : slots ? (
        <SlotGrid slots={slots} selected={selected} onSelect={setSelected} />
      ) : (
        <Spinner />
      )}

      <div className="fixed inset-x-0 bottom-14 md:bottom-0 z-40 border-t bg-white p-3">
        <button
          type="button"
          disabled={!selected}
          onClick={() => setConfirming(true)}
          className="mx-auto block w-full max-w-2xl rounded-lg bg-green-600 py-3 font-semibold text-white disabled:bg-gray-300"
        >
          {selected ? `${selected} ${actionLabel}` : "시간을 선택해 주세요"}
        </button>
      </div>

      {confirming && selected && (
        <ReserveConfirmModal
          title={reservation ? "이 시간으로 변경할까요?" : "이 시간에 예약할까요?"}
          stationName={station.name}
          date={date}
          timeSlot={selected}
          confirmLabel={actionLabel}
          busy={busy}
          onConfirm={handleConfirm}
          onClose={closeModal}
        />
      )}
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
