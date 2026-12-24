/** 도시 배치 데이터. 위치는 모두 [x, z]이고, 화면에서 +x는 오른쪽 아래, +z는 왼쪽 아래 방향이다. */

// 물체가 놓이는 바닥 높이 (블록 윗면)
export const GROUND_Y = 0.12;

// ── 바닥 ──
// rect: [x시작, x끝, z시작, z끝]. 블록 사이의 빈 틈이 흰 보도로 보인다
export const BLOCKS = [
  { rect: [-28, -13, -8.5, -1.5] },
  { rect: [-28, -13, -1.5, 8] },
  { rect: [-28, -8, 8, 30] },
  { rect: [-13, -8, -19, -8.5] },
  { rect: [-13, -8, -8.5, -1.5] },
  { rect: [-13, -8, -1.5, 8] },
  { rect: [-8, -1, -19, -8.5] },
  { rect: [-8, -1, -8.5, -1.5] },
  { rect: [-8, -1, -1.5, 8] },
  { rect: [-8, -1, 8, 17] },
  { rect: [-1, 5.5, -19, -16.2] },
  { rect: [-1, 5.5, -16.2, -8.5], type: "grass" },
  { rect: [-1, 5.5, -8.5, -1.5], type: "grass" },
  { rect: [-1, 5.5, -1.5, 8], type: "grass" },
  { rect: [-1, 5.5, 8, 17] },
  { rect: [-1, 5.5, 17, 25], type: "grass" },
  { rect: [5.5, 12, -19, -8.5] },
  { rect: [5.5, 12, -8.5, -1.5], type: "grass" },
  { rect: [5.5, 12, -1.5, 8] },
  { rect: [5.5, 12, 8, 17], type: "grass" },
  { rect: [12, 20, -19, -8.5], type: "grass" },
  { rect: [12, 20, -8.5, -1.5], type: "grass" },
  { rect: [12, 20, -1.5, 8] },
  { rect: [12, 20, 8, 17] },
];

export const POND = { rect: [-6.1, -1.9, 10, 16] };


// ── 건물 ──
// windows: grid(사각 창) | vertical(세로 줄) | horizontal(가로 줄) | 없음
export const BUILDINGS = [
  { position: [-16.2, 3.2], size: [2, 2.2, 4.4], windows: "grid" },
  { position: [-14.7, -0.3], size: [1, 3, 1] },
  { position: [-10.4, 0.4], size: [2.2, 2.6, 2.2], windows: "grid", tone: "ivory" },
  { position: [-10.5, 3.4], size: [1.9, 2.3, 1.9], windows: "grid" },
  { position: [-10.6, 6.2], size: [1.5, 1.4, 1.5] },
  { position: [-12, 5.4], size: [0.7, 0.7, 0.7] },
  { position: [-11, -5.7], size: [2.6, 2, 2.4], windows: "grid", awning: true },
  { position: [-4.2, 0.4], size: [2.4, 2.3, 2.2], windows: "grid", awning: true },
  { position: [-6.8, 5], size: [0.95, 2.7, 0.95] },
  { position: [-5.6, -5.4], size: [1.6, 1.9, 1.6], windows: "grid" },
  { position: [-5.4, -3.4], size: [1.5, 0.7, 1.2] },
  { position: [-6.2, -11.6], size: [2.2, 3.9, 2.2], windows: "horizontal" },
  { position: [-3.4, -11.3], size: [2.2, 2.9, 2.2], windows: "vertical" },
  { position: [-3.2, -15], size: [2.1, 5.4, 2.1], windows: "vertical", crown: true },
  { position: [8.6, -12.2], size: [3, 2.2, 2.4], windows: "grid", awning: true },
  { position: [2.3, -5.7], size: [1.6, 1.8, 1.6], windows: "grid", tone: "ivory" },
  { position: [4.1, -4.4], size: [1.6, 1.6, 1.6], windows: "horizontal" },
  { position: [7.4, -5.6], size: [0.95, 3, 0.95] },
  { position: [8.8, -4.6], size: [0.95, 2.7, 0.95] },
  { position: [7.2, -3.6], size: [0.9, 0.9, 0.9] },
  { position: [2.5, 1.2], size: [1.5, 1.6, 1.5], windows: "grid" },
  { position: [4.1, 0], size: [1.5, 1.7, 1.5], windows: "grid" },
  { position: [14.6, 0.6], size: [2.2, 1.9, 2.2], windows: "grid" },
  { position: [14.4, 4.2], size: [1.9, 1.2, 1.5] },
  { position: [15, -5], size: [1.9, 1.4, 1.9], greenRoof: true },
];

// 지도 핀을 띄울 건물 위 [x, y, z]
export const MAP_PIN = [-10.6, 1.4 + GROUND_Y, 6.2];


// ── 나무 ──
export const TREES = [
  { position: [-6.2, 2.2], scale: 1.05 },
  { position: [-2.9, 3], scale: 0.95 },
  { position: [2.6, -11.2], scale: 1.1 },
  { position: [4, -12.9], scale: 0.85 },
  { position: [3.7, 3.8], scale: 1 },
  { position: [10.4, -5.8], scale: 0.95 },
  { position: [0.9, 14.2], scale: 1.25 },
];

export const BUSHES = [
  { position: [2.6, 6.2], scale: 0.55 },
  { position: [3.5, 5.8], scale: 0.5 },
  { position: [2.4, 14.1], scale: 0.6 },
];


// ── 자동차 ──
// t: 히어로에서 서 있는 도로 위 지점(0~1). 여기서부터의 움직임은 drivePath.js가 정한다
export const MAIN_CAR = { t: 0.515 };

// 모바일에서는 앞에서부터 2대만 쓴다
export const PARKED_CARS = [
  { position: [9.7, 2], rotationY: Math.PI / 2, scale: 0.92 },
  { position: [-9.1, -4], rotationY: 0, scale: 0.7 },
  { position: [2.4, -17.6], rotationY: 0, scale: 0.6 },
];


// ── 대여소와 충전소 ──
export const BIKE_STATION = { position: [2.1, 11.4] };
export const EV_STATION = { position: [6.9, 3.2] };

// 메인 차가 들르는 도로 옆 충전 칸. size: [가로, 세로]
export const CHARGE_BAY = { position: [-4.4, 6], size: [4.4, 1.9], charger: [-4.4, 4.4] };
