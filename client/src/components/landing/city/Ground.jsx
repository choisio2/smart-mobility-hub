/** 도시 바닥: 흰 보도, 연회색 블록, 공원, 연못 */
import { useMemo } from "react";
import { ExtrudeGeometry, Shape } from "three";
import { BLOCKS, GROUND_Y, POND } from "./cityLayout.js";
import { MATERIALS } from "./materials.js";

// 보도 폭의 절반만큼 블록을 안쪽으로 줄인다
const SIDEWALK_HALF = 0.5;

// 모서리가 둥근 납작한 판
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

function Slab({ rect, inset = 0, height, radius, material }) {
  const [x0, x1, z0, z1] = rect;
  const width = x1 - x0 - inset * 2;
  const depth = z1 - z0 - inset * 2;
  const geometry = useMemo(() => createSlab(width, depth, height, radius), [width, depth, height, radius]);

  return (
    <mesh geometry={geometry} material={material} position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} receiveShadow />
  );
}

export default function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={MATERIALS.white} receiveShadow>
        <planeGeometry args={[120, 120]} />
      </mesh>
      {BLOCKS.map(({ rect, type }) => (
        <Slab
          key={rect.join()}
          rect={rect}
          inset={SIDEWALK_HALF}
          height={GROUND_Y}
          radius={0.8}
          material={type === "grass" ? MATERIALS.grass : MATERIALS.block}
        />
      ))}
      <Slab rect={POND.rect} height={GROUND_Y + 0.01} radius={1.1} material={MATERIALS.water} />
    </group>
  );
}
