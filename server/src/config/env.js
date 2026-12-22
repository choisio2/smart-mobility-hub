/** 환경변수 로드와 필수 값 검증. 누락되면 설정 실수를 바로 드러내도록 서버 시작을 막는다. */
import "dotenv/config";

const REQUIRED_KEYS = ["MONGODB_URI", "JWT_SECRET"];

for (const key of REQUIRED_KEYS) {
  if (!process.env[key]) {
    console.error(`[env] 필수 환경변수 ${key}가 없습니다. server/.env를 확인하세요.`);
    process.exit(1);
  }
}

// 공공 API 키는 3단계(모빌리티 프록시)부터 필요하다. 지금은 없어도 서버는 뜨게 한다.
if (!process.env.DATA_GO_KR_KEY || !process.env.SEOUL_API_KEY) {
  console.warn(
    "[env] DATA_GO_KR_KEY 또는 SEOUL_API_KEY가 없습니다. 모빌리티 프록시(3단계)는 아직 동작하지 않습니다.",
  );
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  dataGoKrKey: process.env.DATA_GO_KR_KEY,
  seoulApiKey: process.env.SEOUL_API_KEY,
};
