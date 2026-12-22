/** 회원가입·로그인·내 정보 조회 */
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { AppError } from "../middlewares/errorHandler.js";
import { isValidEmail, isValidPassword, isValidNickname } from "../utils/validate.js";

const TOKEN_EXPIRES_IN = "7d"; // 시연 중 만료되지 않도록 길게 둔다

// ── 유틸 ──
function signToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email }, env.jwtSecret, {
    expiresIn: TOKEN_EXPIRES_IN,
  });
}

// passwordHash는 절대 응답에 포함하지 않는다.
function toSafeUser(user) {
  return { id: user._id, email: user.email, nickname: user.nickname };
}


// ── 회원가입 ──
export async function signup(req, res, next) {
  try {
    const { email, password, nickname } = req.body;

    if (!isValidEmail(email)) {
      throw new AppError(400, "INVALID_EMAIL", "올바른 이메일 형식이 아닙니다.");
    }
    if (!isValidPassword(password)) {
      throw new AppError(400, "INVALID_PASSWORD", "비밀번호는 8자 이상이어야 합니다.");
    }
    if (!isValidNickname(nickname)) {
      throw new AppError(400, "INVALID_NICKNAME", "닉네임은 2~20자여야 합니다.");
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      throw new AppError(409, "EMAIL_TAKEN", "이미 가입된 이메일입니다.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let user;
    try {
      user = await User.create({ email, passwordHash, nickname });
    } catch (err) {
      // findOne 확인과 create 사이에 동시 가입 요청이 끼어드는 경쟁 상태 대비
      if (err.code === 11000) {
        throw new AppError(409, "EMAIL_TAKEN", "이미 가입된 이메일입니다.");
      }
      throw err;
    }

    const token = signToken(user);
    res.status(201).json({ success: true, data: { token, user: toSafeUser(user) } });
  } catch (err) {
    next(err);
  }
}


// ── 로그인 ──
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() });
    const passwordOk = user && (await bcrypt.compare(password ?? "", user.passwordHash));

    if (!passwordOk) {
      throw new AppError(401, "INVALID_CREDENTIALS", "이메일 또는 비밀번호가 올바르지 않습니다.");
    }

    const token = signToken(user);
    res.json({ success: true, data: { token, user: toSafeUser(user) } });
  } catch (err) {
    next(err);
  }
}


// ── 내 정보 조회 (새로고침 시 로그인 유지 확인용) ──
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "사용자를 찾을 수 없습니다.");
    }
    res.json({ success: true, data: { user: toSafeUser(user) } });
  } catch (err) {
    next(err);
  }
}
