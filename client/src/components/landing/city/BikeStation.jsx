/** 따릉이 대여소: 거치대 기둥과 일렬로 선 자전거 */
import Bicycle from "./Bicycle.jsx";
import { BIKE_STATION, GROUND_Y } from "./cityLayout.js";
import { MATERIALS } from "./materials.js";

const SPACING = 0.8;

export default function BikeStation({ count }) {
  const [x, z] = BIKE_STATION.position;
  const width = count * SPACING;
  const offsets = Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * SPACING);

  return (
    <group position={[x, GROUND_Y, z]}>
      <mesh position={[0.42, 0.05, -0.6]} material={MATERIALS.silver} castShadow receiveShadow>
        <boxGeometry args={[width + 0.5, 0.1, 0.4]} />
      </mesh>
      {/* 옆모습이 보이도록 비스듬히 세운다 */}
      {offsets.map((offset) => (
        <group key={offset} position-x={offset} rotation-y={-0.6}>
          <mesh position={[0, 0.4, -0.7]} material={MATERIALS.surface} castShadow>
            <boxGeometry args={[0.14, 0.7, 0.16]} />
          </mesh>
          <Bicycle position={[0, 0, 0.1]} />
        </group>
      ))}
      {/* 대여소 안내 기둥 */}
      <group position={[width / 2 + 0.55, 0, -0.75]}>
        <mesh position-y={0.7} material={MATERIALS.surface} castShadow>
          <boxGeometry args={[0.42, 1.4, 0.3]} />
        </mesh>
        <mesh position={[0, 1.05, 0.155]} material={MATERIALS.road}>
          <boxGeometry args={[0.28, 0.34, 0.02]} />
        </mesh>
      </group>
    </group>
  );
}
