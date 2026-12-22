/** JWT 인증 미들웨어: Authorization 헤더의 토큰을 검증해 req.user = { id, email }을 채운다 */
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";

export function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return next(new AppError(401, "NO_TOKEN", "로그인이 필요합니다."));
  }

  try {
    req.user = jwt.verify(token, env.jwtSecret); // { id, email }
    next();
  } catch {
    next(new AppError(401, "INVALID_TOKEN", "토큰이 유효하지 않거나 만료되었습니다."));
  }
}

// 로그인 여부에 따라 응답이 달라지는 공개 API용(예: 슬롯 조회 - 내 예약만 MINE으로 표시).
// 토큰이 없거나 잘못돼도 막지 않고 req.user 없이 그냥 통과시킨다.
export function optionalAuth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return next();

  try {
    req.user = jwt.verify(token, env.jwtSecret);
  } catch {
    // 잘못된 토큰이어도 비로그인 취급. 여기서 막으면 안 된다(공개 API이므로).
  }
  next();
}
