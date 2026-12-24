/** 메인 도로의 곡선 데이터. 도로 면·점선·주행 곡선(drivePath.js)이 모두 이 곡선을 기준으로 한다. */
import { BufferGeometry, CurvePath, Float32BufferAttribute, LineCurve3, QuadraticBezierCurve3, Vector3 } from "three";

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
// 꺾인 점마다 모서리를 둥글게 깎아 직선과 곡선을 이어 붙인다
function createRoadCurve() {
  const points = ROAD_POINTS.map(([x, z]) => new Vector3(x, 0, z));
  const path = new CurvePath();
  let start = points[0];

  for (let i = 1; i < points.length - 1; i += 1) {
    const corner = points[i];
    const before = corner.clone().add(points[i - 1].clone().sub(corner).setLength(CORNER_RADIUS));
    const after = corner.clone().add(points[i + 1].clone().sub(corner).setLength(CORNER_RADIUS));
    path.add(new LineCurve3(start, before));
    path.add(new QuadraticBezierCurve3(before, corner, after));
    start = after;
  }
  path.add(new LineCurve3(start, points[points.length - 1]));
  return path;
}

export const roadCurve = createRoadCurve();
export const roadLength = roadCurve.getLength();


// ── 도로 면 ──
// 곡선의 from~to 구간을 따라가는 납작한 띠를 만든다
export function createRibbon(width, from = 0, to = 1, segments = 300) {
  const positions = [];
  const normals = [];
  const indices = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = from + ((to - from) * i) / segments;
    const point = roadCurve.getPointAt(t);
    const tangent = roadCurve.getTangentAt(t);
    const sideX = (-tangent.z * width) / 2;
    const sideZ = (tangent.x * width) / 2;
    positions.push(point.x + sideX, 0, point.z + sideZ, point.x - sideX, 0, point.z - sideZ);
    normals.push(0, 1, 0, 0, 1, 0);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}
