/** 0단계: 공공 API 2종(전기차 충전소, 따릉이)을 실제로 호출해 응답 구조를 확인하고 docs/api-samples/에 저장한다. */
import "dotenv/config";
import { XMLParser } from "fast-xml-parser";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "../../docs/api-samples");
const TIMEOUT_MS = 8000;

// ── 공통 유틸 ──
async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const text = await res.text();
    return { status: res.status, text };
  } finally {
    clearTimeout(timer);
  }
}

function tryParseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const xmlParser = new XMLParser();

function tryParseXml(text) {
  try {
    return xmlParser.parse(text);
  } catch {
    return null;
  }
}

async function saveSample(filename, data) {
  await mkdir(OUT_DIR, { recursive: true });
  const filePath = path.join(OUT_DIR, filename);
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  return path.relative(process.cwd(), filePath);
}


// ── 6.2 전기차 충전소 (한국환경공단 EvCharger) ──
async function checkEvCharger() {
  const key = process.env.DATA_GO_KR_KEY;
  if (!key) {
    console.log("\n[EV] DATA_GO_KR_KEY가 .env에 없습니다. 건너뜁니다.");
    return;
  }

  // serviceKey는 이미 인코딩된 키일 수 있으므로 URLSearchParams로 이중 인코딩하지 않고 직접 이어붙인다.
  const base = "https://apis.data.go.kr/B552584/EvCharger/getChargerInfo";
  const params = "numOfRows=5&pageNo=1&zcode=11&zscode=11440&dataType=JSON";
  const url = `${base}?serviceKey=${key}&${params}`;

  console.log("\n[EV] getChargerInfo 호출 중... (마포구, 5건)");
  let res;
  try {
    res = await fetchWithTimeout(url);
  } catch (err) {
    console.log(`[EV] 호출 실패: ${err.message}`);
    return;
  }

  const asJson = tryParseJson(res.text);
  const savedPath = await saveSample(
    "ev-chargerInfo.raw.json",
    asJson ?? { note: "JSON 파싱 실패, 원문 저장", raw: res.text },
  );

  if (asJson) {
    console.log(`[EV] dataType=JSON 지원: 예 → ${savedPath}`);
    const header = asJson?.items ? asJson : asJson?.response ?? asJson;
    const resultCode =
      header?.resultCode ?? header?.response?.header?.resultCode ?? header?.header?.resultCode;
    if (resultCode && resultCode !== "00") {
      console.log(`[EV] 응답 코드 이상: ${JSON.stringify(header).slice(0, 300)}`);
    }
    const items =
      asJson?.items?.item ?? asJson?.response?.body?.items?.item ?? asJson?.body?.items?.item;
    if (items) {
      const list = Array.isArray(items) ? items : [items];
      console.log(`[EV] 받은 충전기 행 수: ${list.length}`);
      if (list[0]) {
        console.log(`[EV] 첫 행 필드명: ${Object.keys(list[0]).join(", ")}`);
        console.log(`[EV] 첫 행 stat 값: ${list[0].stat}`);
      }
    } else {
      console.log("[EV] items.item 경로를 못 찾음 → 실제 저장된 JSON 구조를 직접 확인하세요.");
    }
  } else {
    console.log(`[EV] dataType=JSON 지원: 아니오 (XML 응답) → 원문 저장: ${savedPath}`);
    const asXml = tryParseXml(res.text);
    if (asXml) {
      await saveSample("ev-chargerInfo.parsedXml.json", asXml);
      const header = asXml?.response?.header;
      console.log(`[EV] XML 응답 헤더: ${JSON.stringify(header)}`);
    }
  }
}


// ── 6.3 따릉이 (서울 열린데이터광장 bikeList) ──
async function checkBikeList() {
  const key = process.env.SEOUL_API_KEY;
  if (!key) {
    console.log("\n[BIKE] SEOUL_API_KEY가 .env에 없습니다. 건너뜁니다.");
    return;
  }

  const url = `http://openapi.seoul.go.kr:8088/${key}/json/bikeList/1/5/`;
  console.log("\n[BIKE] bikeList 호출 중... (1~5건)");

  let res;
  try {
    res = await fetchWithTimeout(url);
  } catch (err) {
    console.log(`[BIKE] http 호출 실패: ${err.message}`);
    return;
  }

  const asJson = tryParseJson(res.text);
  const savedPath = await saveSample(
    "bike-list.raw.json",
    asJson ?? { note: "JSON 파싱 실패, 원문 저장", raw: res.text },
  );

  if (!asJson) {
    console.log(`[BIKE] JSON 파싱 실패 → 원문 저장: ${savedPath}`);
    return;
  }

  console.log(`[BIKE] 응답 저장: ${savedPath}`);
  const result = asJson?.rentBikeStatus;
  if (!result) {
    console.log(`[BIKE] rentBikeStatus 키를 못 찾음 → 응답 최상위 키: ${Object.keys(asJson).join(", ")}`);
    return;
  }

  console.log(`[BIKE] RESULT: ${JSON.stringify(result.RESULT)}`);
  console.log(`[BIKE] list_total_count (전체 대여소 수): ${result.list_total_count}`);
  const rows = result.row;
  if (rows?.[0]) {
    console.log(`[BIKE] 첫 행 필드명: ${Object.keys(rows[0]).join(", ")}`);
    console.log(`[BIKE] 첫 행 stationName: "${rows[0].stationName}"`);
  }

  // https 지원 여부 확인
  const httpsUrl = url.replace("http://", "https://");
  try {
    const httpsRes = await fetchWithTimeout(httpsUrl);
    console.log(`[BIKE] https 호출: 성공 (status ${httpsRes.status})`);
  } catch (err) {
    console.log(`[BIKE] https 호출: 실패 (${err.message}) → http만 사용`);
  }
}


// ── 실행 ──
async function main() {
  console.log("공공 API 응답 확인 시작...");
  await checkEvCharger();
  await checkBikeList();
  console.log(`\n완료. 저장 위치: ${path.relative(process.cwd(), OUT_DIR)}`);
}

main();
