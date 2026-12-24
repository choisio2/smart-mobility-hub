/** Express 앱 진입점: 미들웨어 연결, 헬스체크, 라우트, 에러 핸들러 등록 */
import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import authRouter from "./routes/auth.js";
import mobilityRouter from "./routes/mobility.js";
import favoritesRouter from "./routes/favorites.js";
import reservationsRouter from "./routes/reservations.js";
import ecoRouter from "./routes/eco.js";
import { warmUpEvCache } from "./services/evService.js";

const app = express();

// ── 공통 미들웨어 ──
app.use(cors({ origin: [env.clientOrigin, "http://localhost:5173"] }));
app.use(express.json());


// ── 헬스체크 (13.2 Render 깨우기 안내용으로도 쓴다) ──
app.get("/api/health", (req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});


// ── 라우트 ──
app.use("/api/auth", authRouter);
app.use("/api/mobility", mobilityRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/reservations", reservationsRouter);
app.use("/api/eco", ecoRouter);


// ── 에러 처리 ──
app.use(notFoundHandler);
app.use(errorHandler);


// ── 서버 시작 ──
connectDb().then(() => {
  app.listen(env.port, () => {
    console.log(`[app] 서버 실행 중: http://localhost:${env.port}`);
  });
  warmUpEvCache();
});

export default app;
