/** 따릉이 한 대: 얇은 원환 바퀴 두 개와 가는 막대. 앞쪽은 +z 방향이다. */
import Bar from "./Bar.jsx";
import { MATERIALS } from "./materials.js";

const WHEEL_RADIUS = 0.36;
const REAR = [0, WHEEL_RADIUS, -0.56];
const FRONT = [0, WHEEL_RADIUS, 0.56];
const PEDAL = [0, 0.36, -0.06];
const SEAT = [0, 0.92, -0.24];
const HEAD = [0, 0.92, 0.38];

function Wheel({ position }) {
  return (
    <mesh position={position} rotation-y={Math.PI / 2} material={MATERIALS.black} castShadow>
      <torusGeometry args={[WHEEL_RADIUS - 0.03, 0.035, 8, 28]} />
    </mesh>
  );
}

export default function Bicycle({ position }) {
  return (
    <group position={position}>
      <Wheel position={REAR} />
      <Wheel position={FRONT} />
      <Bar from={PEDAL} to={SEAT} material={MATERIALS.metal} />
      <Bar from={PEDAL} to={HEAD} radius={0.04} />
      <Bar from={REAR} to={PEDAL} material={MATERIALS.metal} />
      <Bar from={REAR} to={SEAT} material={MATERIALS.metal} />
      <Bar from={FRONT} to={[0, 1.08, 0.34]} material={MATERIALS.metal} />
      <Bar from={[-0.24, 1.1, 0.32]} to={[0.24, 1.1, 0.32]} material={MATERIALS.black} />
      {/* 안장, 앞 바구니, 뒷바퀴 덮개 */}
      <mesh position={[0, 0.96, -0.25]} material={MATERIALS.black} castShadow>
        <boxGeometry args={[0.14, 0.06, 0.28]} />
      </mesh>
      <mesh position={[0, 0.95, 0.6]} material={MATERIALS.silver} castShadow>
        <boxGeometry args={[0.3, 0.22, 0.26]} />
      </mesh>
      <mesh position={[0, 0.74, -0.6]} material={MATERIALS.treeLight} castShadow>
        <boxGeometry args={[0.05, 0.03, 0.3]} />
      </mesh>
    </group>
  );
}
