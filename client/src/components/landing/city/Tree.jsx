/** 로우폴리 나무: 갈색 짧은 기둥 + 연두색 원뿔 */
import { GROUND_Y } from "./cityLayout.js";
import { MATERIALS } from "./materials.js";

export default function Tree({ position: [x, z], scale = 1 }) {
  return (
    <group position={[x, GROUND_Y, z]} scale={scale}>
      <mesh position-y={0.25} material={MATERIALS.trunk} castShadow>
        <cylinderGeometry args={[0.1, 0.13, 0.5, 8]} />
      </mesh>
      {/* 아래가 살짝 오므라든 물방울 모양 */}
      <mesh position-y={0.62} material={MATERIALS.leaf} castShadow>
        <cylinderGeometry args={[0.78, 0.55, 0.4, 7]} />
      </mesh>
      <mesh position-y={1.82} material={MATERIALS.leaf} castShadow>
        <coneGeometry args={[0.78, 2, 7]} />
      </mesh>
    </group>
  );
}
