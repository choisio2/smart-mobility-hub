/** 한국 시간(Asia/Seoul) 기준 날짜·슬롯 처리 유틸. 서버는 UTC로 돈다고 가정하고 항상 KST로 변환한다. */
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

export const KST = "Asia/Seoul";
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 22;
export const RESERVATION_MAX_DAYS_AHEAD = 7; // 오늘 ~ 7일 뒤까지만 예약 가능 (9.1)

// ── 현재 시각 ──
export function nowKst() {
  return dayjs().tz(KST);
}

// 오늘 날짜 (YYYY-MM-DD, KST 기준). 시드·예약 기본값 계산에 쓴다.
export function todayKst() {
  return nowKst().format("YYYY-MM-DD");
}


// ── 형식 검증 ──
// date: YYYY-MM-DD, timeSlot: HH:00 (09:00~22:00 운영시간 내)
export function isValidDateString(date) {
  // 2026-02-31처럼 없는 날짜는 dayjs가 다음 달로 넘기므로, 다시 문자열로 바꿔 같은지 본다
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && dayjs(date).format("YYYY-MM-DD") === String(date);
}

// 형식만 본다 (HH:00). 운영시간 안인지는 isValidTimeSlot에서 따로 본다 — 에러 코드를 다르게 주기 위해서다.
export function isTimeSlotFormat(timeSlot) {
  return /^\d{2}:00$/.test(timeSlot);
}

export function isValidTimeSlot(timeSlot) {
  if (!isTimeSlotFormat(timeSlot)) return false;
  const hour = Number(timeSlot.slice(0, 2));
  return hour >= OPEN_HOUR && hour < CLOSE_HOUR;
}


// ── 지난 시간 판단 ──
// date·timeSlot이 가리키는 시각이 "지금(KST)"보다 과거면 true
export function isPastSlot(date, timeSlot) {
  const slotStart = dayjs.tz(`${date} ${timeSlot}`, "YYYY-MM-DD HH:mm", KST);
  return slotStart.isBefore(nowKst());
}

// 운영시간 전체 슬롯 목록 ("09:00" ~ "21:00")
export function allSlots(openHour = OPEN_HOUR, closeHour = CLOSE_HOUR) {
  const slots = [];
  for (let hour = openHour; hour < closeHour; hour += 1) {
    slots.push(`${String(hour).padStart(2, "0")}:00`);
  }
  return slots;
}

// 오늘부터 n일 뒤 날짜 (YYYY-MM-DD, KST 기준). 예약 가능 범위(7일) 계산용
export function addDaysKst(days) {
  return nowKst().add(days, "day").format("YYYY-MM-DD");
}

// date가 "오늘 ~ 오늘+maxDaysAhead" 범위 안인지. YYYY-MM-DD는 문자열 비교로도 날짜 순서가 맞는다.
export function isWithinReservationRange(date, maxDaysAhead = RESERVATION_MAX_DAYS_AHEAD) {
  const today = todayKst();
  const maxDate = addDaysKst(maxDaysAhead);
  return date >= today && date <= maxDate;
}
