/** 전기차 충전기 한 대: 흰 몸체, 검은 화면, 케이블 */
import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { CatmullRomCurve3, Vector3 } from "three";
import { MATERIALS } from "./materials.js";

// 화면이 +x 쪽을 본다. position: [x, y, z]
export default function Charger({ position, rotationY = 0 }) {
  // 옆면에서 나와 아래로 늘어졌다가 앞면의 커넥터로 돌아오는 케이블
  const cable = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0.1, 1.45, 0.42),
        new Vector3(0.25, 0.9, 0.72),
        new Vector3(0.45, 0.35, 0.68),
        new Vector3(0.62, 0.5, 0.4),
        new Vector3(0.42, 1.1, 0.2),
      ]),
    [],
  );

  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position-y={0.06} material={MATERIALS.silver} receiveShadow>
        <boxGeometry args={[1, 0.12, 1.1]} />
      </mesh>
      <RoundedBox args={[0.6, 2.3, 0.8]} radius={0.08} position-y={1.25} material={MATERIALS.white} castShadow />
      <mesh position={[0.305, 1.85, 0]} material={MATERIALS.black}>
        <boxGeometry args={[0.02, 0.62, 0.54]} />
      </mesh>
      <mesh position={[0.36, 1.15, 0.2]} material={MATERIALS.black} castShadow>
        <boxGeometry args={[0.14, 0.28, 0.12]} />
      </mesh>
      <mesh material={MATERIALS.black} castShadow>
        <tubeGeometry args={[cable, 32, 0.035, 8]} />
      </mesh>
    </group>
  );
}
