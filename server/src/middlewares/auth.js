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
