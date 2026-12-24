/** 갱신 시각 글씨: 방금 갱신 / N분 전 갱신 / 예시 데이터 (충전소·대여소 공용) */
import { useEffect, useState } from "react";

function updatedText(source, updatedAt) {
  if (source === "mock") return "예시 데이터";
  const minutes = Math.round((Date.now() - new Date(updatedAt).getTime()) / 60000);
  if (Number.isNaN(minutes)) return "";
  if (minutes < 1) return "방금 갱신";
  if (minutes < 60) return `${minutes}분 전 갱신`;
  return `${Math.floor(minutes / 60)}시간 전 갱신`;
}

export default function UpdatedLabel({ source, updatedAt }) {
  const [, setTick] = useState(0);

  // 패널을 열어 둔 동안에도 "N분 전"이 맞도록 30초마다 다시 그린다
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  return <span className="whitespace-nowrap text-[11px] text-status-off-text">{updatedText(source, updatedAt)}</span>;
}
