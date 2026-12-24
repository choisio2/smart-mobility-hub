/** 에코 기록 CRUD, 레벨 요약 (21.6) */
import mongoose from "mongoose";
import EcoActivity from "../models/EcoActivity.js";
import User from "../models/User.js";
import { AppError } from "../middlewares/errorHandler.js";
import {
  getMonthStats,
  getTotalPoints,
  listMonthActivities,
  recalculateDay,
} from "../services/ecoService.js";
import {
  ACTIVITY_RULES,
  ACTIVITY_TYPES,
  LEVELS,
  MAX_DAYS_BACK,
  RESERVATION_POINTS,
  levelInfo,
  levelOf,
  rawPoints,
} from "../utils/ecoRules.js";
import { addDaysKst, isValidDateString, todayKst } from "../utils/time.js";

const MEMO_MAX_LENGTH = 100;

// ── 입력 검증 ──
function validateDate(date) {
  if (typeof date !== "string" || !isValidDateString(date)) {
    throw new AppError(400, "INVALID_INPUT", "날짜 형식이 올바르지 않습니다 (YYYY-MM-DD).");
  }
  if (date > todayKst()) {
    throw new AppError(400, "FUTURE_DATE", "미래 날짜는 기록할 수 없습니다.");
  }
  if (date < addDaysKst(-MAX_DAYS_BACK)) {
    throw new AppError(400, "OUT_OF_RANGE", `최근 ${MAX_DAYS_BACK}일까지만 기록할 수 있습니다.`);
  }
  return date;
}

function validateNumber(value, min, max, label) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
    throw new AppError(400, "INVALID_INPUT", `${label} ${min}~${max} 사이의 숫자로 입력해 주세요.`);
  }
  return Math.round(value * 10) / 10; // 소수 첫째 자리까지만 쓴다
}

function validateMemo(memo) {
  if (memo == null) return "";
  if (typeof memo !== "string" || memo.trim().length > MEMO_MAX_LENGTH) {
    throw new AppError(400, "INVALID_INPUT", `메모는 ${MEMO_MAX_LENGTH}자까지 쓸 수 있습니다.`);
  }
  return memo.trim();
}

// 종류에 맞는 값만 골라 담는다. points처럼 정해지지 않은 값은 보내도 무시된다
function pickAmount(type, body) {
  if (type === "EV_CHARGE") {
    if (body.energyKwh == null) return {};
    return { energyKwh: validateNumber(body.energyKwh, 0, 200, "충전량(kWh)은") };
  }
  return { distanceKm: validateNumber(body.distanceKm, 0.1, 100, "거리(km)는") };
}


// ── 공통 ──
// 본인 기록만 찾는다. 없으면 남의 기록인지(403) 아예 없는지(404) 구분해 알린다
async function findOwnActivity(id, userId) {
  if (mongoose.isValidObjectId(id)) {
    const activity = await EcoActivity.findOne({ _id: id, userId }).lean();
    if (activity) return activity;
    if (await EcoActivity.exists({ _id: id })) {
      throw new AppError(403, "NOT_OWNER", "본인 기록만 수정하거나 삭제할 수 있습니다.");
    }
  }
  throw new AppError(404, "NOT_FOUND", "기록을 찾을 수 없습니다.");
}

// 상한에 걸려 덜 받았으면 안내 문구, 아니면 null
function capNotice(activity) {
  if (activity.points >= rawPoints(activity)) return null;
  const day = activity.date === todayKst() ? "오늘" : "이날";
  return `${day} ${ACTIVITY_RULES[activity.type].label} 포인트 상한에 도달했어요.`;
}


// ── 요약 ──
export async function getSummary(req, res, next) {
  try {
    const userId = req.user.id;
    const [points, thisMonth, user] = await Promise.all([
      getTotalPoints(userId),
      getMonthStats(userId, todayKst().slice(0, 7)),
      User.findById(userId, "cityLastSeenLevel"),
    ]);
    if (!user) throw new AppError(404, "NOT_FOUND", "사용자를 찾을 수 없습니다.");

    res.json({
      success: true,
      data: { points, ...levelInfo(points), lastSeenLevel: user.cityLastSeenLevel, thisMonth },
    });
  } catch (err) {
    next(err);
  }
}

// 레벨 안내 페이지용 기준표. 규칙을 화면에 따로 적지 않도록 상수를 그대로 내려준다
export function getLevels(req, res) {
  res.json({
    success: true,
    data: {
      levels: LEVELS,
      rules: ACTIVITY_TYPES.map((type) => ({ type, ...ACTIVITY_RULES[type] })),
      reservationPoints: RESERVATION_POINTS,
      maxDaysBack: MAX_DAYS_BACK,
    },
  });
}

// 레벨은 서버가 계산한 현재 값으로 저장한다. 클라이언트가 보낸 값은 쓰지 않는다
export async function updateSeenLevel(req, res, next) {
  try {
    const lastSeenLevel = levelOf(await getTotalPoints(req.user.id));
    await User.updateOne({ _id: req.user.id }, { $set: { cityLastSeenLevel: lastSeenLevel } });
    res.json({ success: true, data: { lastSeenLevel } });
  } catch (err) {
    next(err);
  }
}


// ── 기록 CRUD ──
export async function listActivities(req, res, next) {
  try {
    const month = req.query.month ?? todayKst().slice(0, 7);
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      throw new AppError(400, "INVALID_INPUT", "month 형식이 올바르지 않습니다 (YYYY-MM).");
    }
    const activities = await listMonthActivities(req.user.id, month);
    res.json({ success: true, data: { month, activities } });
  } catch (err) {
    next(err);
  }
}

export async function createActivity(req, res, next) {
  try {
    const userId = req.user.id;
    const { type, date, memo } = req.body;
    if (!ACTIVITY_TYPES.includes(type)) {
      throw new AppError(400, "INVALID_INPUT", "기록 종류가 올바르지 않습니다.");
    }
    const values = { type, date: validateDate(date), memo: validateMemo(memo), ...pickAmount(type, req.body) };

    const levelBefore = levelOf(await getTotalPoints(userId));
    const { _id } = await EcoActivity.create({ ...values, userId });
    await recalculateDay(userId, type, values.date);

    const [activity, pointsAfter] = await Promise.all([
      EcoActivity.findOne({ _id, userId }).lean(),
      getTotalPoints(userId),
    ]);
    const levelAfter = levelOf(pointsAfter);
    res.status(201).json({
      success: true,
      data: {
        activity,
        earnedPoints: activity.points,
        levelUp: levelAfter > levelBefore ? { from: levelBefore, to: levelAfter } : null,
        notice: capNotice(activity),
      },
    });
  } catch (err) {
    next(err);
  }
}

// 종류는 바꿀 수 없다. 보내지 않은 값은 그대로 둔다
export async function updateActivity(req, res, next) {
  try {
    const userId = req.user.id;
    const before = await findOwnActivity(req.params.id, userId);
    const { body } = req;
    if (body.type !== undefined && body.type !== before.type) {
      throw new AppError(400, "INVALID_INPUT", "기록 종류는 바꿀 수 없습니다. 지우고 다시 기록해 주세요.");
    }

    // 날짜를 그대로 두면 30일이 지난 기록도 거리나 메모를 고칠 수 있다
    const date = body.date === undefined || body.date === before.date ? before.date : validateDate(body.date);
    const update = { $set: { date } };
    if (body.memo !== undefined) update.$set.memo = validateMemo(body.memo);
    if (before.type === "EV_CHARGE" && body.energyKwh === null) update.$unset = { energyKwh: 1 };
    else Object.assign(update.$set, pickAmount(before.type, { ...before, ...body }));

    await EcoActivity.updateOne({ _id: before._id, userId }, update);
    await recalculateDay(userId, before.type, date);
    if (date !== before.date) await recalculateDay(userId, before.type, before.date);

    const activity = await EcoActivity.findOne({ _id: before._id, userId }).lean();
    res.json({ success: true, data: { activity, notice: capNotice(activity) } });
  } catch (err) {
    next(err);
  }
}

export async function deleteActivity(req, res, next) {
  try {
    const userId = req.user.id;
    const activity = await findOwnActivity(req.params.id, userId);
    await EcoActivity.deleteOne({ _id: activity._id, userId });
    await recalculateDay(userId, activity.type, activity.date);
    res.json({ success: true, data: { id: activity._id } });
  } catch (err) {
    next(err);
  }
}
