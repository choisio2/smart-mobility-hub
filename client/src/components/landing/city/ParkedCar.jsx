/** 주차된 보조 자동차. 메인 차보다 단순한 모양이고 도형은 모든 차가 나눠 쓴다. */
import { GROUND_Y } from "./cityLayout.js";
import { createTaperedBox } from "./carGeometry.js";
import { MATERIALS } from "./materials.js";

const BODY = createTaperedBox([1.42, 0.66, 3.1], 0.22, { front: 0.3, rear: 0.12, side: 0.06 });
const CABIN = createTaperedBox([1.24, 0.54, 1.95], 0.15, { front: 0.6, rear: 0.35, side: 0.15 });
const ROOF = createTaperedBox([0.96, 0.08, 1.05], 0.035);
const WHEELS = [
  [0.66, 0.98],
  [-0.66, 0.98],
  [0.66, -0.98],
  [-0.66, -0.98],
];

export default function ParkedCar({ position: [x, z], rotationY = 0, scale = 1 }) {
  return (
    <group position={[x, GROUND_Y, z]} rotation-y={rotationY} scale={scale}>
      <mesh geometry={BODY} position-y={0.54} material={MATERIALS.white} castShadow receiveShadow />
      <mesh geometry={CABIN} position={[0, 1.04, -0.2]} material={MATERIALS.glass} castShadow />
      <mesh geometry={ROOF} position={[0, 1.31, -0.32]} material={MATERIALS.white} />
      {WHEELS.map(([wx, wz]) => (
        <group key={`${wx},${wz}`} position={[wx, 0.3, wz]} rotation-z={Math.PI / 2}>
          <mesh material={MATERIALS.black} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 20]} />
          </mesh>
          <mesh material={MATERIALS.silver}>
            <cylinderGeometry args={[0.18, 0.18, 0.22, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
