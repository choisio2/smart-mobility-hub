/** MongoDB Atlas 연결 */
import mongoose from "mongoose";
import { env } from "./env.js";
import dns from "node:dns";


// 공용 와이파이 DNS가 SRV 조회를 못 하는 경우 대비
if (process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

export async function connectDb() {
  try {
    await mongoose.connect(env.mongodbUri, { dbName: "smart-mobility" });
    console.log("[db] MongoDB 연결 성공");
  } catch (err) {
    console.error("[db] MongoDB 연결 실패:", err.message);
    process.exit(1);
  }
}
