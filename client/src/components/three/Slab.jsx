/** 모서리가 둥근 납작한 판: 블록, 잔디, 연못 바닥에 쓴다. rect: [x시작, x끝, z시작, z끝] */
import { useMemo } from "react";
import { ExtrudeGeometry, Shape } from "three";

function createSlab(width, depth, height, radius) {
  const x = -width / 2;
  const y = -depth / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  const geometry = new ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 10 });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

// inset: 네 변을 안쪽으로 줄이는 길이
export default function Slab({ rect, inset = 0, height, radius, material }) {
  const [x0, x1, z0, z1] = rect;
  const width = x1 - x0 - inset * 2;
  const depth = z1 - z0 - inset * 2;
  const geometry = useMemo(() => createSlab(width, depth, height, radius), [width, depth, height, radius]);

  return (
    <mesh geometry={geometry} material={material} position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} receiveShadow />
  );
}
