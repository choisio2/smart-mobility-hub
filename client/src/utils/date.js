/** 한국 시간(Asia/Seoul) 기준 날짜 계산·표시. 브라우저 시간대가 달라도 항상 한국 날짜를 쓴다. */
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const kstFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// YYYY-MM-DD를 UTC 자정으로 바꾼다. 날짜끼리만 계산하므로 브라우저 시간대의 영향을 받지 않는다.
function toUtcDate(date) {
  return new Date(`${date}T00:00:00Z`);
}

// ── 날짜 계산 ──
export function todayKst() {
  const parts = Object.fromEntries(kstFormatter.formatToParts(new Date()).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// 오늘부터 count일치 날짜 배열
export function datesFromToday(count) {
  const start = toUtcDate(todayKst()).getTime();
  return Array.from({ length: count }, (_, i) => new Date(start + i * DAY_MS).toISOString().slice(0, 10));
}

export function addDays(date, days) {
  return new Date(toUtcDate(date).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

// "2026-01", -1 → "2025-12"
export function addMonths(month, count) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + count, 1)).toISOString().slice(0, 7);
}


// ── 표시용 ──
export function weekdayOf(date) {
  return WEEKDAYS[toUtcDate(date).getUTCDay()];
}

// "2026-12-24" → "12월 24일 (목)"
export function formatDate(date) {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일 (${weekdayOf(date)})`;
}
