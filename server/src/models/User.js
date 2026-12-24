/** 회원 정보 모델 */
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true }, // bcrypt 해시. 원문 비밀번호는 저장하지 않는다.
    nickname: { type: String, required: true, minlength: 2, maxlength: 20 },
    cityLastSeenLevel: { type: Number, default: 1 }, // 에코 시티에서 마지막으로 본 레벨 (21.3)
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
