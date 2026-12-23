/** 따릉이 서비스: 페이지네이션 캐시 + bounds 필터 + 캐시/목업 폴백 (6.3, 9.5) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { env } from "../config/env.js";
import { fetchTextWithTimeout } from "../utils/httpFetch.js";
import { withinBounds } from "../utils/bounds.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mockBikes = JSON.parse(readFileSync(path.join(__dirname, "../mocks/mockBikes.json"), "utf-8"));

const PAGE_SIZE = 1000;
const MAX_PAGES = 3; // 2026-11 기준 전체 대여소 약 2,741곳 → 3페이지(최대 3,000건)면 충분 (6.3)
const CACHE_TTL_MS = 90 * 1000; // 60~120초 권장 범위의 중간값

// ── 내부 캐시 상태 ──
let cache = null; // 정규화된 대여소 배열
let cachedAt = 0;
let inFlight = null; // 동시 요청이 몰려도 공공 API는 한 번만 부른다


// ── 앞번호 제거: "102. 망원역 1번출구 앞" → "망원역 1번출구 앞" ──
function stripStationNamePrefix(name) {
  return (name ?? "").replace(/^\d+\.\s*/, "");
}

// "102. 망원역 1번출구 앞" → "102". 번호가 없으면 null
function parseStationNo(name) {
  return (name ?? "").match(/^(\d+)\./)?.[1] ?? null;
}

// 공공 API 필드명 → 우리 서비스 공통 형식으로 정규화 (9.5)
function normalizeRow(row) {
  const lat = Number(row.stationLatitude);
  const lng = Number(row.stationLongitude);
  const total = Number(row.rackTotCnt);
  const available = Number(row.parkingBikeTotCnt);
  if (!row.stationId || !lat || !lng) return null; // 좌표 없는 데이터는 제외
  return {
    stationId: row.stationId,
    stationNo: parseStationNo(row.stationName),
    name: stripStationNamePrefix(row.stationName),
    lat,
    lng,
    available,
    total,
  };
}

async function fetchPage(start, end) {
  const url = `http://openapi.seoul.go.kr:8088/${env.seoulApiKey}/json/bikeList/${start}/${end}/`;
  const text = await fetchTextWithTimeout(url);
  const json = JSON.parse(text);
  return json?.rentBikeStatus?.row ?? [];
}

// list_total_count는 "요청 범위 안 건수"일 뿐 전체 개수가 아니다(6.3 확인됨).
// 받은 행 수가 PAGE_SIZE보다 작아지는 페이지가 나오면 그 이후는 더 호출하지 않는다.
async function fetchAllBikes() {
  const stations = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const start = page * PAGE_SIZE + 1;
    const end = start + PAGE_SIZE - 1;
    const rows = await fetchPage(start, end);
    stations.push(...rows.map(normalizeRow).filter(Boolean));
    if (rows.length < PAGE_SIZE) break;
  }
  return stations;
}


// ── 캐시 보장 ──
async function ensureCache() {
  const isFresh = cache && Date.now() - cachedAt < CACHE_TTL_MS;
  if (isFresh) return { stations: cache, source: "cache" };

  if (!inFlight) {
    inFlight = fetchAllBikes()
      .then((stations) => {
        cache = stations;
        cachedAt = Date.now();
        return stations;
      })
      .finally(() => {
        inFlight = null;
      });
  }

  try {
    const stations = await inFlight;
    return { stations, source: "live" };
  } catch (err) {
    if (cache) return { stations: cache, source: "cache" }; // 오래된 캐시라도 있으면 그것
    throw err; // 캐시도 없으면 호출부에서 목업으로 폴백
  }
}


// ── 외부에 노출하는 함수 ──

// GET /mobility/bikes
export async function listBikeStations(bounds) {
  try {
    const { stations, source } = await ensureCache();
    return {
      stations: stations.filter((s) => withinBounds(s.lat, s.lng, bounds)),
      updatedAt: new Date(cachedAt).toISOString(),
      source,
    };
  } catch (err) {
    console.error("[bikeService] 공공 API 실패, 목업 사용:", err.message);
    return {
      stations: mockBikes.filter((s) => withinBounds(s.lat, s.lng, bounds)),
      updatedAt: new Date().toISOString(),
      source: "mock",
    };
  }
}
