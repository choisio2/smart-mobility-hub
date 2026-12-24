/** 메인 도로의 곡선 데이터. 도로 면·점선·주행 곡선(drivePath.js)이 모두 이 곡선을 기준으로 한다. */
import { createRoundedPath } from "../../three/roadGeometry.js";

// ── 경로 데이터 ──
export const ROAD_WIDTH = 2.3;
const CORNER_RADIUS = 2.8;

// 화면 왼쪽 아래에서 시작해 오른쪽 끝으로 나가는 꺾인 점들 [x, z]
const ROAD_POINTS = [
  [-8, 30],
  [-8, 8],
  [-1, 8],
  [-1, -8.5],
  [12, -8.5],
  [12, -30],
];


// ── 곡선 ──
export const roadCurve = createRoundedPath(ROAD_POINTS, CORNER_RADIUS);
