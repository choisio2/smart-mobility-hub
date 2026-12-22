/** 공통 에러 처리: 응답 형식을 설계서 8.1 { success:false, error:{ code, message } }로 통일한다. */

// 라우트·컨트롤러에서 throw new AppError(409, "SLOT_TAKEN", "이미 예약된 시간입니다.") 형태로 사용
export class AppError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "요청한 경로를 찾을 수 없습니다." },
  });
}

// eslint 스타일의 (err, req, res, next) 4개 인자여야 Express가 에러 핸들러로 인식한다.
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message },
    });
  }

  // Mongoose 스키마 검증 실패
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: err.message },
    });
  }

  // 예상 못한 에러는 서버 로그에만 자세히 남기고, 응답은 일반 메시지로 가린다.
  console.error("[error]", err);
  res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "서버 오류가 발생했습니다." },
  });
}
