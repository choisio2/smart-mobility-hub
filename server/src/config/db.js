/** MongoDB Atlas 연결 */
import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDb() {
  try {
    await mongoose.connect(env.mongodbUri, { dbName: "smart-mobility" });
    console.log("[db] MongoDB 연결 성공");
  } catch (err) {
    console.error("[db] MongoDB 연결 실패:", err.message);
    process.exit(1);
  }
}
