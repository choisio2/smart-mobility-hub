/** 자동차용 도형: 위로 갈수록 좁아지는 둥근 상자. 앞쪽은 +z 방향이다. */
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// front·rear·side: 윗면에서 앞·뒤·양옆을 안쪽으로 당기는 길이
export function createTaperedBox([width, height, length], radius, { front = 0, rear = 0, side = 0 } = {}) {
  const geometry = new RoundedBoxGeometry(width, height, length, 5, radius);
  const position = geometry.attributes.position;

  for (let i = 0; i < position.count; i += 1) {
    const up = position.getY(i) / height + 0.5;
    const x = position.getX(i);
    const z = position.getZ(i);
    position.setX(i, x * (1 - (up * side * 2) / width));
    position.setZ(i, z - up * (z > 0 ? front : -rear) * Math.abs((z * 2) / length));
  }
  geometry.computeVertexNormals();
  return geometry;
}
