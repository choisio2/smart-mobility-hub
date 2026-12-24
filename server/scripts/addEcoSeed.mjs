/** tester의 에코 기록만 다시 넣는 스크립트. 예약·찜·다른 사용자의 데이터는 건드리지 않는다. */
import mongoose from "mongoose";
import { connectDb } from "../src/config/db.js";
import { seedEcoActivities } from "../src/data/ecoSeed.js";
import User from "../src/models/User.js";

await connectDb();
const tester = await User.findOne({ email: "tester@demo.com" });
if (tester) {
  const { count, points } = await seedEcoActivities(tester._id);
  console.log(`[addEcoSeed] 기록 ${count}건, ${points}점 (예약 포인트 제외)`);
} else {
  console.error("[addEcoSeed] tester 계정이 없습니다. seed.js를 먼저 실행하세요.");
}
await mongoose.disconnect();
