/** 에코 기록 추가·수정 창. activity를 넘기면 수정이고, 이때 종류는 바꿀 수 없다 (21.4, 21.6) */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { addDays, todayKst } from "../../utils/date.js";
import { ECO_TYPES } from "../../utils/ecoLabel.js";

const MAX_DAYS_BACK = 30; // 달력에서 고를 수 있는 범위. 실제 검증은 서버가 한다

export default function EcoActivityModal({ activity, onSubmit, onClose }) {
  const today = todayKst();
  const oldest = addDays(today, -MAX_DAYS_BACK);
  const [type, setType] = useState(activity?.type ?? "BIKE");
  const [date, setDate] = useState(activity?.date ?? today);
  const [amount, setAmount] = useState(String(activity?.distanceKm ?? activity?.energyKwh ?? ""));
  const [memo, setMemo] = useState(activity?.memo ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const title = activity ? "기록 수정" : "이동 기록하기";
  const isCharge = type === "EV_CHARGE";

  // 요청 중에는 닫히지 않게 막는다
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [busy, onClose]);

  function handleTypeChange(value) {
    setType(value);
    setAmount(""); // km와 kWh가 섞이지 않게 비운다
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const value = amount === "" ? null : Number(amount);
    setBusy(true);
    setError("");
    try {
      await onSubmit({ type, date, memo, ...(isCharge ? { energyKwh: value } : { distanceKm: value }) });
    } catch (err) {
      setError(err.response?.data?.error?.message || "기록을 저장하지 못했습니다.");
      setBusy(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-primary/40 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={handleSubmit}
        className="m-auto w-full max-w-sm rounded-2xl bg-white p-6 shadow-card"
      >
        <h2 className="text-lg font-bold">{title}</h2>

        <div role="group" aria-label="기록 종류" className="mt-4 flex gap-2">
          {ECO_TYPES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => handleTypeChange(item.value)}
              disabled={Boolean(activity)}
              aria-pressed={type === item.value}
              className={`flex-1 rounded-full border py-2 text-sm transition-colors ${
                type === item.value ? "border-primary bg-primary font-semibold text-white" : "text-secondary disabled:opacity-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-sm">
          날짜
          <input
            type="date"
            value={date}
            min={date < oldest ? date : oldest}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            required
            className="field mt-1 w-full"
          />
        </label>

        <label className="mt-3 block text-sm">
          {isCharge ? "충전량 (kWh, 선택)" : "거리 (km)"}
          <input
            type="number"
            inputMode="decimal"
            value={amount}
            min={isCharge ? 0 : 0.1}
            max={isCharge ? 200 : 100}
            step="0.1"
            onChange={(e) => setAmount(e.target.value)}
            required={!isCharge}
            className="field mt-1 w-full"
          />
        </label>

        <label className="mt-3 block text-sm">
          메모 (선택)
          <input
            type="text"
            value={memo}
            maxLength={100}
            onChange={(e) => setMemo(e.target.value)}
            className="field mt-1 w-full"
          />
        </label>

        {error && (
          <p role="alert" className="mt-3 text-sm text-status-danger">
            {error}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="btn-secondary flex-1 py-2.5">
            닫기
          </button>
          <button type="submit" disabled={busy} className="btn-primary flex-1 py-2.5">
            {busy ? "저장 중..." : "저장"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
