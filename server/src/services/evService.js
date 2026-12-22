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
// 개발 중에는 마포구만 받는다(6.2). 서울 전체로 넓히려면 ZSCODE를 지우고 ZCODE만 남긴다.
const ZCODE = "11";
const ZSCODE = "11440";

const MASTER_TTL_MS = 6 * 60 * 60 * 1000; // "하루 1회" 원칙 + 개발 편의를 위해 6시간
const STATUS_TTL_MS = 60 * 1000; // 1분
const PARTNER_TTL_MS = 60 * 1000; // 1분

// ── 내부 캐시 상태 ──
let masterCache = null; // Map<statId, { statId, name, address, lat, lng, busiNm, useTime, chargers: [] }>
let masterFetchedAt = 0;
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
  const url = `${BASE_URL}/getChargerInfo?serviceKey=${env.dataGoKrKey}&pageNo=${pageNo}&numOfRows=9999&zcode=${ZCODE}&zscode=${ZSCODE}&dataType=JSON`;
  const text = await fetchTextWithTimeout(url);
  const json = JSON.parse(text); // 키가 잘못됐거나 공공 API가 XML 에러를 주면 여기서 throw → 호출부에서 폴백 처리
  assertNormalService(json, "getChargerInfo");
  return json;
}

async function fetchAllChargerInfo() {
  const first = await fetchChargerInfoPage(1);
  const firstItems = first?.items?.item ?? [];
  const list = Array.isArray(firstItems) ? firstItems : firstItems ? [firstItems] : [];

  const totalCount = Number(first?.totalCount) || list.length;
  const numOfRows = Number(first?.numOfRows) || list.length || 1;
  const totalPages = Math.ceil(totalCount / numOfRows);

  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchChargerInfoPage(page);
    const nextItems = next?.items?.item ?? [];
    list.push(...(Array.isArray(nextItems) ? nextItems : nextItems ? [nextItems] : []));
  }
  return list;
}

async function fetchChargerStatus() {
  const url = `${BASE_URL}/getChargerStatus?serviceKey=${env.dataGoKrKey}&pageNo=1&numOfRows=9999&zcode=${ZCODE}&zscode=${ZSCODE}&period=10&dataType=JSON`;
  const text = await fetchTextWithTimeout(url);
  const json = JSON.parse(text);
  assertNormalService(json, "getChargerStatus");
  const items = json?.items?.item ?? [];
  return Array.isArray(items) ? items : items ? [items] : [];
}


// ── 충전기 행(row, chgerId 단위) → 충전소(statId) 단위 Map으로 묶기 ──
function buildStationMap(rows) {
  const map = new Map();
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
  return map;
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
// 신선하면 캐시 그대로, 아니면 새로 받는다. 동시에 들어온 요청은 inFlight 프로미스 하나를 공유한다.
async function ensureMasterCache() {
  const isFresh = masterCache && Date.now() - masterFetchedAt < MASTER_TTL_MS;
  if (isFresh) return { map: masterCache, source: "cache" };

  if (!masterInFlight) {
    masterInFlight = fetchAllChargerInfo()
      .then((rows) => {
        const map = buildStationMap(rows);
        masterCache = map;
        masterFetchedAt = Date.now();
        statusFetchedAt = Date.now(); // 방금 받은 마스터에는 최신 상태도 포함돼 있다
        return map;
      })
      .finally(() => {
        masterInFlight = null;
      });
  }

  try {
    const map = await masterInFlight;
    return { map, source: "live" };
  } catch (err) {
    if (masterCache) return { map: masterCache, source: "cache" }; // 오래된 캐시라도 있으면 그것
    throw err; // 캐시도 없으면 호출부에서 목업으로 폴백
  }
}

// 상태만 가볍게 갱신 (getChargerStatus). 실패해도 치명적이지 않으므로 조용히 넘어간다.
async function refreshStatusIfStale() {
  if (!masterCache) return;
  const isFresh = Date.now() - statusFetchedAt < STATUS_TTL_MS;
  if (isFresh) return;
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
  return {
    statId: station.statId,
    name: station.name,
    address: station.address,
    lat: station.lat,
    lng: station.lng,
    available,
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

    return { stations, updatedAt: new Date(masterFetchedAt).toISOString(), source };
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
        isPartner: partnerIds.has(station.statId),
        chargers: station.chargers,
      },
      source,
    };
  }

  // 캐시에 없으면(권역 밖이거나 공공 API 실패) 목업에서 한 번 더 찾아본다.
  const mockStation = mockEvStations.find((s) => s.statId === statId);
  if (mockStation) {
    return { station: { ...mockStation, chargers: [] }, source: "mock" };
  }

  return null; // 컨트롤러가 404 NOT_FOUND로 처리
}
