/** 5초 타임아웃이 걸린 공통 fetch. 공공 API 호출에 쓴다 (9.5 캐시+폴백 전략의 "타임아웃 5초"). */
const DEFAULT_TIMEOUT_MS = 5000;

export async function fetchTextWithTimeout(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}
