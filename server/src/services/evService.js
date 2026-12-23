/** 전기차 충전소 서비스: 마스터 캐시 + 상태 증분 갱신 + bounds 필터 + 캐시/목업 폴백 (6.2, 9.5) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { env } from "../config/env.js";
import PartnerStation from "../models/PartnerStation.js";
import { fetchTextWithTimeout } from "../utils/httpFetch.js";
import { withinBounds } from "../utils/bounds.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mockEvStations = JSON.parse(
  readFileSync(path.join(__dirname, "../mocks/mockEvStations.json"), "utf-8"),
);

const BASE_URL = "https://apis.data.go.kr/B552584/EvCharger";
const ZCODE = "11"; // 서울 전체 (6.2)
const INFO_TIMEOUT_MS = 20 * 1000; // 서울 전체는 한 페이지가 약 6MB라 기본 5초로는 부족하다
const PAGE_CONCURRENCY = 3; // 동시에 받을 페이지 수. 너무 늘리면 서버 메모리가 부족해진다
const RETRY_DELAY_MS = 60 * 1000; // 실패 직후에는 재시도하지 않고 바로 폴백한다

const MASTER_TTL_MS = 6 * 60 * 60 * 1000; // "하루 1회" 원칙 + 개발 편의를 위해 6시간
const STATUS_TTL_MS = 60 * 1000; // 1분
const STATUS_GAP_MS = 9 * 60 * 1000; // 상태 API는 최근 10분 변경분만 준다. 이보다 오래 비면 전체를 다시 받는다(여유 1분)
const PARTNER_TTL_MS = 60 * 1000; // 1분

// ── 내부 캐시 상태 ──
let masterCache = null; // Map<statId, { statId, name, address, lat, lng, busiNm, useTime, parkingFree, chargers: [] }>
let masterFetchedAt = 0;
let masterFailedAt = 0;
let statusFetchedAt = 0;
let masterInFlight = null; // 동시 요청이 몰려도 공공 API는 한 번만 부른다

let partnerIdSet = null;
let partnerFetchedAt = 0;


// ── 공공 API 호출 ──
// 데이터포털은 키가 틀려도 HTTP 200 + 정상적인 JSON(목록만 비어있음)을 주는 경우가 있다.
// resultCode를 직접 확인해야 진짜 실패를 잡아낼 수 있다(그냥 비어있는 응답으로 착각하면 안 된다).
function assertNormalService(json, label) {
  // 서비스키 미등록 등 공통 에러는 OpenAPI_ServiceResponse.cmmMsgHeader 형태로 온다(resultCode와 다른 모양).
  const cmmErr = json?.OpenAPI_ServiceResponse?.cmmMsgHeader;
  if (cmmErr) {
    throw new Error(`${label} 실패: ${cmmErr.returnReasonCode} ${cmmErr.errMsg || cmmErr.returnAuthMsg}`);
  }

  const resultCode = json?.resultCode ?? json?.response?.header?.resultCode;
  if (resultCode && resultCode !== "00") {
    const resultMsg = json?.resultMsg ?? json?.response?.header?.resultMsg ?? "";
    throw new Error(`${label} 실패: ${resultCode} ${resultMsg}`);
  }
}

async function fetchChargerInfoPage(pageNo) {
  const url = `${BASE_URL}/getChargerInfo?serviceKey=${env.dataGoKrKey}&pageNo=${pageNo}&numOfRows=9999&zcode=${ZCODE}&dataType=JSON`;
  const text = await fetchTextWithTimeout(url, INFO_TIMEOUT_MS);
  const json = JSON.parse(text); // 키가 잘못됐거나 공공 API가 XML 에러를 주면 여기서 throw → 호출부에서 폴백 처리
  assertNormalService(json, "getChargerInfo");
  return json;
}

function toRows(json) {
  const items = json?.items?.item ?? [];
  return Array.isArray(items) ? items : [items];
}

// 전체 페이지를 받아 충전소 Map을 만든다. 페이지를 받는 즉시 필요한 필드만 옮겨 원본(약 50MB)을 쌓아두지 않는다.
async function fetchStationMap() {
  const map = new Map();
  const first = await fetchChargerInfoPage(1);
  const firstRows = toRows(first);
  addRowsToMap(map, firstRows);

  const totalCount = Number(first?.totalCount) || firstRows.length;
  const numOfRows = Number(first?.numOfRows) || firstRows.length || 1;
  const totalPages = Math.ceil(totalCount / numOfRows);

  let nextPage = 2;
  async function worker() {
    while (nextPage <= totalPages) {
      const page = nextPage;
      nextPage += 1;
      addRowsToMap(map, toRows(await fetchChargerInfoPage(page)));
    }
  }
  await Promise.all(Array.from({ length: PAGE_CONCURRENCY }, worker));
  return map;
}

async function fetchChargerStatus() {
  const url = `${BASE_URL}/getChargerStatus?serviceKey=${env.dataGoKrKey}&pageNo=1&numOfRows=9999&zcode=${ZCODE}&period=10&dataType=JSON`;
  const text = await fetchTextWithTimeout(url);
  const json = JSON.parse(text);
  assertNormalService(json, "getChargerStatus");
  const items = json?.items?.item ?? [];
  return Array.isArray(items) ? items : items ? [items] : [];
}


// ── 충전기 행(row, chgerId 단위) → 충전소(statId) 단위 Map으로 묶기 ──
function addRowsToMap(map, rows) {
  for (const row of rows) {
    const lat = Number(row.lat);
    const lng = Number(row.lng);
    if (!row.statId || !lat || !lng) continue; // 좌표 없는 데이터는 제외 (9.5)

    if (!map.has(row.statId)) {
      map.set(row.statId, {
        statId: row.statId,
        name: row.statNm,
        address: row.addr,
        lat,
        lng,
        busiNm: row.busiNm,
        useTime: row.useTime,
        parkingFree: row.parkingFree, // Y 무료, N 유료, 빈 값은 현장 확인
        chargers: [],
      });
    }
    map.get(row.statId).chargers.push({
      chgerId: row.chgerId,
      chgerType: row.chgerType,
      output: row.output,
      stat: row.stat,
      statUpdDt: row.statUpdDt,
    });
  }
}

// getChargerStatus로 받은 변경분만 기존 캐시에 덮어쓴다.
function applyStatusPatch(map, statusRows) {
  for (const row of statusRows) {
    const station = map.get(row.statId);
    if (!station) continue;
    const charger = station.chargers.find((c) => c.chgerId === row.chgerId);
    if (charger) {
      charger.stat = row.stat;
      charger.statUpdDt = row.statUpdDt;
    }
  }
}


// ── 캐시 보장 ──
// 전체 목록을 새로 받는다. 동시에 들어온 요청은 inFlight 프로미스 하나를 공유한다.
function loadMaster() {
  if (!masterInFlight) {
    masterInFlight = fetchStationMap()
      .then((map) => {
        masterCache = map;
        masterFetchedAt = Date.now();
        statusFetchedAt = Date.now(); // 방금 받은 마스터에는 최신 상태도 포함돼 있다
        return map;
      })
      .catch((err) => {
        masterFailedAt = Date.now();
        throw err;
      })
      .finally(() => {
        masterInFlight = null;
      });
  }
  return masterInFlight;
}

// 신선하면 캐시 그대로. 오래됐으면 일단 있는 캐시로 응답하고 뒤에서 새로 받는다(전체 수신에 10초 안팎이 걸린다).
async function ensureMasterCache() {
  const canRetry = Date.now() - masterFailedAt >= RETRY_DELAY_MS;

  if (masterCache) {
    const isStale = Date.now() - masterFetchedAt >= MASTER_TTL_MS;
    if (isStale && canRetry) {
      loadMaster().catch((err) => console.error("[evService] 백그라운드 갱신 실패:", err.message));
    }
    return { map: masterCache, source: "cache" };
  }

  // 캐시도 없고 방금 실패했다면 호출부에서 바로 목업으로 폴백한다
  if (!canRetry) throw new Error("최근 호출 실패로 재시도 대기 중");
  return { map: await loadMaster(), source: "live" };
}

// 서버가 켜질 때 미리 받아둬 첫 사용자가 기다리는 시간을 줄인다
export function warmUpEvCache() {
  return loadMaster()
    .then((map) => console.log(`[evService] 충전소 ${map.size}곳 준비 완료`))
    .catch((err) => console.error("[evService] 미리 받기 실패:", err.message));
}

// 상태만 가볍게 갱신 (getChargerStatus). 실패해도 치명적이지 않으므로 조용히 넘어간다.
async function refreshStatusIfStale() {
  if (!masterCache) return;
  const isFresh = Date.now() - statusFetchedAt < STATUS_TTL_MS;
  if (isFresh) return;

  // 한동안 요청이 없었으면 그 사이 변경분을 놓쳤으므로 전체를 뒤에서 다시 받는다.
  // 받는 동안에는 기존 캐시와 기존 갱신 시각을 그대로 내보내 "방금 갱신"으로 보이지 않게 한다.
  if (Date.now() - statusFetchedAt >= STATUS_GAP_MS) {
    if (Date.now() - masterFailedAt >= RETRY_DELAY_MS) {
      loadMaster().catch((err) => console.error("[evService] 상태 누락 복구 실패:", err.message));
    }
    return;
  }

  try {
    const rows = await fetchChargerStatus();
    applyStatusPatch(masterCache, rows);
    statusFetchedAt = Date.now();
  } catch {
    // 기존 stat을 그대로 쓴다.
  }
}

// 제휴 충전소 statId 집합 (찜·예약 가능 여부 판단용)
async function getPartnerIdSet() {
  const isFresh = partnerIdSet && Date.now() - partnerFetchedAt < PARTNER_TTL_MS;
  if (isFresh) return partnerIdSet;

  const docs = await PartnerStation.find({}, "statId").lean();
  partnerIdSet = new Set(docs.map((d) => d.statId));
  partnerFetchedAt = Date.now();
  return partnerIdSet;
}


// ── 정규화: 충전소 → 목록용 요약 (8.3 응답 예시 그대로) ──
function toSummary(station, partnerIds) {
  const available = station.chargers.filter((c) => c.stat === "2").length;
  const charging = station.chargers.filter((c) => c.stat === "3").length; // 0이면 "모두 사용 중"이 아니라 고장·점검 등으로 못 쓰는 곳
  return {
    statId: station.statId,
    name: station.name,
    address: station.address,
    lat: station.lat,
    lng: station.lng,
    available,
    charging,
    total: station.chargers.length,
    isPartner: partnerIds.has(station.statId),
  };
}


// ── 외부에 노출하는 함수 ──

// GET /mobility/ev
export async function listEvStations(bounds) {
  try {
    const { map, source } = await ensureMasterCache();
    if (source !== "mock") await refreshStatusIfStale();

    const partnerIds = await getPartnerIdSet().catch(() => new Set());
    const stations = [...map.values()]
      .filter((s) => withinBounds(s.lat, s.lng, bounds))
      .map((s) => toSummary(s, partnerIds));

    return { stations, updatedAt: new Date(statusFetchedAt).toISOString(), source };
  } catch (err) {
    console.error("[evService] 공공 API 실패, 목업 사용:", err.message);
    const stations = mockEvStations.filter((s) => withinBounds(s.lat, s.lng, bounds));
    return { stations, updatedAt: new Date().toISOString(), source: "mock" };
  }
}

// GET /mobility/ev/:statId
export async function getEvStationDetail(statId) {
  let map = null;
  let source = "mock";

  try {
    const result = await ensureMasterCache();
    map = result.map;
    source = result.source;
    if (source !== "mock") await refreshStatusIfStale();
  } catch (err) {
    console.error("[evService] 공공 API 실패:", err.message);
  }

  if (map?.has(statId)) {
    const station = map.get(statId);
    const partnerIds = await getPartnerIdSet().catch(() => new Set());
    return {
      station: {
        statId: station.statId,
        name: station.name,
        address: station.address,
        lat: station.lat,
        lng: station.lng,
        busiNm: station.busiNm,
        useTime: station.useTime,
        parkingFree: station.parkingFree,
        isPartner: partnerIds.has(station.statId),
        chargers: station.chargers,
      },
      updatedAt: new Date(statusFetchedAt).toISOString(),
      source,
    };
  }

  // 캐시에 없으면(권역 밖이거나 공공 API 실패) 목업에서 한 번 더 찾아본다.
  const mockStation = mockEvStations.find((s) => s.statId === statId);
  if (mockStation) {
    return { station: { ...mockStation, chargers: [] }, updatedAt: new Date().toISOString(), source: "mock" };
  }

  return null; // 컨트롤러가 404 NOT_FOUND로 처리
}
