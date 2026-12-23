/** 예약·변경·취소를 실행하기 전 마지막으로 확인받는 모달 (10.2) */
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { formatDate } from "../../utils/date.js";

export default function ReserveConfirmModal({
  title,
  stationName,
  date,
  timeSlot,
  confirmLabel,
  danger = false,
  busy,
  onConfirm,
  onClose,
}) {
  // 요청 중에는 닫히지 않게 막는다
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [busy, onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-3 font-medium">{stationName}</p>
        <p className="text-sm text-gray-600">
          {formatDate(date)} {timeSlot}
        </p>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            autoFocus
            className="flex-1 rounded border py-2 disabled:opacity-50"
          >
            닫기
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`flex-1 rounded py-2 text-white disabled:opacity-50 ${danger ? "bg-red-600" : "bg-green-600"}`}
          >
            {busy ? "처리 중..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
