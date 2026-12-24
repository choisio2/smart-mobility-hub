/** tester의 찜·예약을 채우고 에코 기록을 다시 넣는 스크립트. 기존 찜·예약과 다른 사용자의 데이터는 지우지 않는다. */
import mongoose from "mongoose";
import { connectDb } from "../src/config/db.js";
import { seedEcoActivities } from "../src/data/ecoSeed.js";
import { seedTesterFavorites, seedTesterReservations } from "../src/data/testerSeed.js";
import User from "../src/models/User.js";

await connectDb();
const tester = await User.findOne({ email: "tester@demo.com" });
if (tester) {
  const favorites = await seedTesterFavorites(tester._id);
  const reservations = await seedTesterReservations(tester._id);
  const eco = await seedEcoActivities(tester._id); // 예약 수를 세므로 예약 다음에 넣는다
  console.log(`[addTesterSeed] 찜 ${favorites}건·예약 ${reservations}건 추가, 에코 기록 ${eco.count}건 ${eco.points}점 (예약 포인트 제외)`);
} else {
  console.error("[addTesterSeed] tester 계정이 없습니다. seed.js를 먼저 실행하세요.");
}
await mongoose.disconnect();
