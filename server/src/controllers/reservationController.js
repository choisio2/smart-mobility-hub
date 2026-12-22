/** 충전기 예약 CRUD + 중복 방지 + 시간 검증 (8.5, 9.1~9.3) */
import Reservation from "../models/Reservation.js";
import PartnerStation from "../models/PartnerStation.js";
import { AppError } from "../middlewares/errorHandler.js";
import {
  isValidDateString,
  isTimeSlotFormat,
  isValidTimeSlot,
  isPastSlot,
  isWithinReservationRange,
  allSlots,
  OPEN_HOUR,
  CLOSE_HOUR,
} from "../utils/time.js";

// ── 공통 검증 (9.1 2~4번: 지난 슬롯, 예약 가능 범위, 제휴 충전소 여부) ──
// date 형식과 timeSlot 형식이 아예 잘못된 경우는 더 기본적인 INVALID_INPUT으로 먼저 걸러낸다.
async function validateReservationInput({ statId, date, timeSlot }) {
  if (!isValidDateString(date)) {
    throw new AppError(400, "INVALID_INPUT", "날짜 형식이 올바르지 않습니다 (YYYY-MM-DD).");
  }
  if (!isTimeSlotFormat(timeSlot)) {
    throw new AppError(400, "INVALID_INPUT", "시간 형식이 올바르지 않습니다 (HH:00).");
  }
  if (!isValidTimeSlot(timeSlot)) {
    throw new AppError(400, "OUT_OF_RANGE", `운영시간(${OPEN_HOUR}:00~${CLOSE_HOUR}:00) 밖입니다.`);
  }
  if (isPastSlot(date, timeSlot)) {
    throw new AppError(400, "PAST_SLOT", "이미 지난 시간입니다.");
  }
  if (!isWithinReservationRange(date)) {
    throw new AppError(400, "OUT_OF_RANGE", "예약은 오늘부터 7일 이내만 가능합니다.");
  }

  const partner = await PartnerStation.findOne({ statId }).lean();
  if (!partner) {
    throw new AppError(400, "NOT_PARTNER", "제휴 충전소만 예약할 수 있습니다.");
  }
  return partner;
}


// ── 슬롯 조회 (9.3) ──
export async function getSlots(req, res, next) {
  try {
    const { statId, date } = req.query;
    if (!statId || !isValidDateString(date)) {
      throw new AppError(400, "INVALID_INPUT", "statId와 date(YYYY-MM-DD)가 필요합니다.");
    }

    const reservations = await Reservation.find({ statId, date, status: "CONFIRMED" }).lean();
    const byTimeSlot = new Map(reservations.map((r) => [r.timeSlot, r]));

    const slots = allSlots().map((time) => {
      if (isPastSlot(date, time)) return { time, status: "PAST" };

      const reservation = byTimeSlot.get(time);
      if (!reservation) return { time, status: "AVAILABLE" };

      const isMine = Boolean(req.user) && String(reservation.userId) === req.user.id;
      return { time, status: isMine ? "MINE" : "BOOKED" };
    });

    res.json({ success: true, data: { date, slots } });
  } catch (err) {
    next(err);
  }
}


// ── 예약 생성 (9.1 — 핵심: 부분 유니크 인덱스로 동시 예약 방지) ──
export async function createReservation(req, res, next) {
  try {
    const { statId, date, timeSlot } = req.body;
    if (!statId) {
      throw new AppError(400, "INVALID_INPUT", "statId는 필수입니다.");
    }

    const partner = await validateReservationInput({ statId, date, timeSlot });

    let reservation;
    try {
      reservation = await Reservation.create({
        userId: req.user.id,
        statId,
        stationName: partner.name,
        address: partner.address,
        lat: partner.lat,
        lng: partner.lng,
        date,
        timeSlot,
      });
    } catch (err) {
      // 두 요청이 동시에 들어와도 DB 유니크 인덱스가 하나만 통과시킨다 ("조회 후 저장"의 경쟁 상태를 막는다).
      if (err.code === 11000) {
        throw new AppError(409, "SLOT_TAKEN", "이미 예약된 시간입니다.");
      }
      throw err;
    }

    res.status(201).json({ success: true, data: { reservation } });
  } catch (err) {
    next(err);
  }
}


// ── 내 예약 목록 ──
export async function listMyReservations(req, res, next) {
  try {
    const { scope } = req.query; // upcoming | past
    const reservations = await Reservation.find({ userId: req.user.id }).sort({ date: -1, timeSlot: -1 });

    let filtered = reservations;
    if (scope === "upcoming") {
      filtered = reservations.filter((r) => r.status === "CONFIRMED" && !isPastSlot(r.date, r.timeSlot));
    } else if (scope === "past") {
      filtered = reservations.filter((r) => r.status === "CANCELLED" || isPastSlot(r.date, r.timeSlot));
    }

    res.json({ success: true, data: { reservations: filtered } });
  } catch (err) {
    next(err);
  }
}


// ── 예약 시간 변경 (9.2 — 새 예약 생성이 아니라 같은 문서의 값만 바꾼다) ──
export async function updateReservation(req, res, next) {
  try {
    const { date, timeSlot } = req.body;

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      throw new AppError(404, "NOT_FOUND", "예약을 찾을 수 없습니다.");
    }
    if (String(reservation.userId) !== req.user.id) {
      throw new AppError(403, "NOT_OWNER", "본인 예약만 수정할 수 있습니다.");
    }
    if (reservation.status === "CANCELLED") {
      throw new AppError(400, "ALREADY_CANCELLED", "이미 취소된 예약입니다.");
    }
    if (isPastSlot(reservation.date, reservation.timeSlot)) {
      throw new AppError(400, "PAST_SLOT", "이미 지난 예약은 변경할 수 없습니다.");
    }

    await validateReservationInput({ statId: reservation.statId, date, timeSlot });

    reservation.date = date;
    reservation.timeSlot = timeSlot;

    try {
      await reservation.save();
    } catch (err) {
      // 실패해도 이 문서는 그대로 저장 전 상태라 기존 예약이 사라지지 않는다.
      if (err.code === 11000) {
        throw new AppError(409, "SLOT_TAKEN", "이미 예약된 시간입니다.");
      }
      throw err;
    }

    res.json({ success: true, data: { reservation } });
  } catch (err) {
    next(err);
  }
}


// ── 예약 취소 (소프트 삭제: status만 CANCELLED로) ──
export async function cancelReservation(req, res, next) {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      throw new AppError(404, "NOT_FOUND", "예약을 찾을 수 없습니다.");
    }
    if (String(reservation.userId) !== req.user.id) {
      throw new AppError(403, "NOT_OWNER", "본인 예약만 취소할 수 있습니다.");
    }

    if (reservation.status !== "CANCELLED") {
      reservation.status = "CANCELLED";
      reservation.cancelledAt = new Date();
      await reservation.save();
    }

    res.json({ success: true, data: { reservation } });
  } catch (err) {
    next(err);
  }
}
