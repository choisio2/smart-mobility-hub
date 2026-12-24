/** 메인 차의 주행 곡선. 도로를 따라가다가 충전 칸에 들렀다 돌아오며, 스크롤 위치를 차의 자세로 바꾼다. */
import { CubicBezierCurve3, CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3 } from "three";
import { STORY_END } from "../storyTimeline.js";
import { CHARGE_BAY, MAIN_CAR } from "./cityLayout.js";
import { roadCurve } from "./roadPath.js";

// ── 주행 곡선 ──
const at = (x, z) => new Vector3(x, 0, z);
const [bayX, bayZ] = CHARGE_BAY.position;

const start = roadCurve.getPointAt(MAIN_CAR.t);
const turn = at(-1, 3.6);
const bayEntry = at(bayX + 0.9, bayZ);
const bayStop = at(bayX, bayZ);
const backOnRoad = at(-7.1, 8.1);

const toBikes = new LineCurve3(start, turn);
const intoBay = new QuadraticBezierCurve3(turn, at(-1, bayZ), bayEntry);
const alongBay = new LineCurve3(bayEntry, bayStop);
const outOfBay = new CubicBezierCurve3(bayStop, at(bayX - 1.3, bayZ), at(-6.5, 7), backOnRoad);
const toPin = new CubicBezierCurve3(backOnRoad, at(-7.4, 8.65), at(-7.6, 9.1), at(-7.7, 9.6));

const drivePath = new CurvePath();
[toBikes, intoBay, alongBay, outOfBay, toPin].forEach((curve) => drivePath.add(curve));

const totalLength = drivePath.getLength();
const bikesAt = toBikes.getLength();
const bayAt = bikesAt + intoBay.getLength() + alongBay.getLength();


// ── 스크롤 → 이동 거리 ──
const linear = (t) => t;
const easeIn = (t) => t * t;
const easeOut = (t) => t * (2 - t);

// story: 스크롤 위치, distance: 그때까지 달린 거리, ease: 직전 지점부터 여기까지의 속도 변화
const KEYFRAMES = [
  { story: 0.08, distance: 0 },
  { story: 1, distance: bikesAt * 0.45, ease: easeIn },
  { story: 2, distance: bikesAt, ease: linear },
  { story: 2.95, distance: bayAt, ease: easeOut },
  { story: 3.85, distance: bayAt, ease: linear },
  { story: 4.8, distance: bayAt + (totalLength - bayAt) * 0.45, ease: easeIn },
  { story: STORY_END, distance: totalLength, ease: easeOut },
];

function distanceAt(story) {
  if (story <= KEYFRAMES[0].story) return 0;
  const index = KEYFRAMES.findIndex((frame) => story <= frame.story);
  if (index === -1) return totalLength;
  const from = KEYFRAMES[index - 1];
  const to = KEYFRAMES[index];
  const t = to.ease((story - from.story) / (to.story - from.story));
  return from.distance + (to.distance - from.distance) * t;
}

// 위치, 진행 방향, 달린 거리(바퀴 회전에 사용)
export function getDrivePose(story) {
  const distance = distanceAt(story);
  const t = Math.min(1, distance / totalLength);
  const tangent = drivePath.getTangentAt(t);
  return { position: drivePath.getPointAt(t), rotationY: Math.atan2(tangent.x, tangent.z), distance };
}
