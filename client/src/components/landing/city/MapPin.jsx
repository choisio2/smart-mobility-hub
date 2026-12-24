/** 건물 위에 떠 있는 검은색 지도 핀 */
import { useMemo } from "react";
import { ExtrudeGeometry, Path, Shape } from "three";
import { MAP_PIN } from "./cityLayout.js";
import { MATERIALS } from "./materials.js";

// 물방울 모양에 동그란 구멍을 뚫는다. 뾰족한 끝이 원점이다
function createPinGeometry() {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.12, 0.35, 0.62, 0.65, 0.62, 1.15);
  shape.absarc(0, 1.15, 0.62, 0, Math.PI, false);
  shape.bezierCurveTo(-0.62, 0.65, -0.12, 0.35, 0, 0);
  const hole = new Path();
  hole.absarc(0, 1.15, 0.33, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.07,
    bevelThickness: 0.09,
    bevelSegments: 5,
    curveSegments: 28,
  });
  geometry.translate(0, 0, -0.03);
  return geometry;
}

export default function MapPin() {
  const geometry = useMemo(() => createPinGeometry(), []);

  return (
    <group position={MAP_PIN}>
      <mesh position-y={0.1} material={MATERIALS.black}>
        <cylinderGeometry args={[0.24, 0.24, 0.03, 28]} />
      </mesh>
      <mesh position-y={0.5} material={MATERIALS.black}>
        <cylinderGeometry args={[0.025, 0.025, 0.8, 8]} />
      </mesh>
      {/* 카메라 쪽을 정면으로 보게 돌리고 살짝 뒤로 눕힌다 */}
      <mesh geometry={geometry} position-y={0.85} rotation={[-0.5, Math.PI / 4, 0, "YXZ"]} material={MATERIALS.black} castShadow />
    </group>
  );
}
