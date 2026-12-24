/** 도로용 도형: 모서리가 둥근 경로, 경로를 따라가는 띠와 중앙 점선. 랜딩과 에코 시티가 함께 쓴다. */
import { BufferGeometry, CurvePath, Float32BufferAttribute, LineCurve3, QuadraticBezierCurve3, Vector3 } from "three";

const DASH_LENGTH = 0.65;
const DASH_GAP = 0.6;

// 꺾인 점([x, z])마다 모서리를 둥글게 깎아 직선과 곡선을 이어 붙인다
export function createRoundedPath(coordinates, cornerRadius) {
  const points = coordinates.map(([x, z]) => new Vector3(x, 0, z));
  const path = new CurvePath();
  let start = points[0];

  for (let i = 1; i < points.length - 1; i += 1) {
    const corner = points[i];
    const before = corner.clone().add(points[i - 1].clone().sub(corner).setLength(cornerRadius));
    const after = corner.clone().add(points[i + 1].clone().sub(corner).setLength(cornerRadius));
    path.add(new LineCurve3(start, before));
    path.add(new QuadraticBezierCurve3(before, corner, after));
    start = after;
  }
  path.add(new LineCurve3(start, points[points.length - 1]));
  return path;
}

// 곡선의 from~to 구간을 따라가는 납작한 띠를 만든다
export function createRibbon(curve, width, from = 0, to = 1, segments = 300) {
  const positions = [];
  const normals = [];
  const indices = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = from + ((to - from) * i) / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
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

export function createDashes(curve) {
  const length = curve.getLength();
  const count = Math.floor(length / (DASH_LENGTH + DASH_GAP));
  return Array.from({ length: count }, (_, i) => {
    const from = (i * (DASH_LENGTH + DASH_GAP)) / length;
    return createRibbon(curve, 0.09, from, from + DASH_LENGTH / length, 6);
  });
}
