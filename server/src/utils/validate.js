/** 간단한 입력 형식 검증 헬퍼 (이메일, 비밀번호, 닉네임) */

export function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// 8자 이상 (영문+숫자 권장이지만 조합은 강제하지 않는다)
export function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8;
}

export function isValidNickname(nickname) {
  if (typeof nickname !== "string") return false;
  const length = nickname.trim().length;
  return length >= 2 && length <= 20;
}
