/** 에코 도시 배치 데이터. 레벨마다 생기는 요소의 자리를 고정해 새로고침해도 모양이 같다 (21.3). 위치는 [x, z] */
import { createRoundedPath } from "../three/roadGeometry.js";

// ── 땅과 도로 ──
export const PLOT_HALF = 9;
export const ROAD_WIDTH = 2.1;
const ROAD_LINE = 6.6; // 땅 가운데에서 도로 중심선까지의 거리

export const LOOP_LEVEL = 9; // 이 레벨부터 한 줄 도로가 순환 도로가 되고 차가 달린다

export const STRAIGHT_ROAD = createRoundedPath([[-PLOT_HALF, ROAD_LINE], [PLOT_HALF, ROAD_LINE]], 0);
export const LOOP_ROAD = createRoundedPath(
  [
    [0, ROAD_LINE],
    [ROAD_LINE, ROAD_LINE],
    [ROAD_LINE, -ROAD_LINE],
    [-ROAD_LINE, -ROAD_LINE],
    [-ROAD_LINE, ROAD_LINE],
    [0, ROAD_LINE],
  ],
  2.2,
);

// 도로 바깥쪽 가로등. 팔이 도로 쪽을 향하도록 돌린다
const LAMP_LINE = 8.45;
export const STRAIGHT_LAMPS = [-6, 0, 6].map((x) => ({ position: [x, LAMP_LINE], rotationY: Math.PI }));
export const LOOP_LAMPS = [-3.6, 3.6].flatMap((offset) => [
  { position: [offset, LAMP_LINE], rotationY: Math.PI },
  { position: [offset, -LAMP_LINE], rotationY: 0 },
  { position: [LAMP_LINE, offset], rotationY: -Math.PI / 2 },
  { position: [-LAMP_LINE, offset], rotationY: Math.PI / 2 },
]);


// ── 레벨별 요소 ──
export const CITY_SLOTS = [
  { level: 2, type: "tree", position: [-4.3, -1], scale: 0.9 },
  { level: 2, type: "tree", position: [-1.2, -0.9], scale: 0.75 },
  { level: 2, type: "tree", position: [-4.3, 4.2], scale: 0.8 },

  { level: 3, type: "slab", rect: [-5.1, -0.4, -1.9, 5.1], height: 0.13, radius: 0.6, tone: "grass" },
  { level: 3, type: "bush", position: [-2.8, -1.1], scale: 0.42 },
  { level: 3, type: "bush", position: [-1.1, 4.3], scale: 0.5 },
  { level: 3, type: "bush", position: [-1.9, 4.5], scale: 0.34 },

  { level: 4, type: "bikeStation", position: [2.5, -0.5] },
  { level: 5, type: "chargeStation", position: [0.8, 3.1] },
  { level: 6, type: "slab", rect: [-4.2, -1.2, 0.5, 3.3], height: 0.15, radius: 0.9, tone: "water" },

  { level: 7, type: "building", position: [-0.8, -3.9], size: [2, 2.2, 1.9], windows: "grid", tone: "ivory" },
  { level: 7, type: "building", position: [1.7, -3.9], size: [1.9, 1.6, 1.9], windows: "horizontal" },
  { level: 7, type: "building", position: [4.1, -3.9], size: [1.7, 2.7, 1.7], windows: "grid" },

  { level: 8, type: "building", position: [-3.6, -3.7], size: [2.1, 5.2, 2.1], windows: "vertical", crown: true },
  { level: 8, type: "tree", position: [-8, -8], scale: 0.8 },
  { level: 8, type: "tree", position: [8, -8], scale: 0.7 },
  { level: 8, type: "tree", position: [-8.5, 0], scale: 0.5 },
  { level: 8, type: "tree", position: [8.5, -1.5], scale: 0.5 },

  { level: 10, type: "ferrisWheel", position: [-2.7, 1.9] },
  { level: 10, type: "balloon", position: [6, 0.6], altitude: 7, scale: 1.15 },
  { level: 10, type: "balloon", position: [-6.6, -1.6], altitude: 9, scale: 0.85 },
];
