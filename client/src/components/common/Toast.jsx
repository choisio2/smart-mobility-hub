/** 화면 아래에 잠깐 뜨는 알림. toast: { message, type?: "success"|"error", action?: { label, onClick } } */
import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, toast.action ? 7000 : 3500); // 누를 버튼이 있으면 더 오래 보여준다
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  // 바텀시트의 transform 안에서는 fixed가 어긋나므로 body에 직접 그린다
  return createPortal(
    <div
      role="status"
      className={`fixed bottom-36 md:bottom-24 left-1/2 -translate-x-1/2 z-[70] w-max max-w-[90vw] flex items-center gap-4 rounded-xl px-4 py-3 text-sm text-white shadow-card ring-1 ring-white/50 ${
        toast.type === "error" ? "bg-status-danger" : "bg-primary"
      }`}
    >
      <span>{toast.message}</span>
      {toast.action && (
        <button type="button" onClick={toast.action.onClick} className="shrink-0 font-semibold underline">
          {toast.action.label}
        </button>
      )}
    </div>,
    document.body,
  );
}
