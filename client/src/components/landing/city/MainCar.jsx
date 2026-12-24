/** 메인 흰색 전기차. 바퀴 4개는 따로 돌릴 수 있고, 움직임은 Hero3D의 StoryDriver가 정한다. */
import { useLayoutEffect, useMemo } from "react";
import { Shadow } from "@react-three/drei";
import { createTaperedBox } from "./carGeometry.js";
import { getDrivePose } from "./drivePath.js";
import { COLORS, MATERIALS } from "./materials.js";

const ROAD_Y = 0.15;
const CAR_SCALE = 1.15;
export const CAR_LAYER = 1;
const WHEEL_RADIUS = 0.33;
export const WHEEL_ROLL_RADIUS = WHEEL_RADIUS * CAR_SCALE;
const WHEELS = [
  { name: "wheel-front-left", position: [0.68, WHEEL_RADIUS, 1.08] },
  { name: "wheel-front-right", position: [-0.68, WHEEL_RADIUS, 1.08] },
  { name: "wheel-rear-left", position: [0.68, WHEEL_RADIUS, -1.08] },
  { name: "wheel-rear-right", position: [-0.68, WHEEL_RADIUS, -1.08] },
];

// 바깥 group의 rotation.x를 바꾸면 바퀴가 굴러간다
function Wheel({ name, position }) {
  return (
    <group name={name} position={position}>
      <group rotation-z={Math.PI / 2}>
        <mesh material={MATERIALS.black} castShadow>
          <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.24, 28]} />
        </mesh>
        <mesh material={MATERIALS.silver}>
          <cylinderGeometry args={[0.21, 0.21, 0.26, 20]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation-y={(i * Math.PI) / 3} material={MATERIALS.metal}>
            <boxGeometry args={[0.38, 0.27, 0.045]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function MainCar({ carRef }) {
  const { position, rotationY } = useMemo(() => getDrivePose(0), []);
  const parts = useMemo(
    () => ({
      lower: createTaperedBox([1.46, 0.5, 3.4], 0.2, { front: 0.12, rear: 0.06, side: 0.03 }),
      shoulder: createTaperedBox([1.4, 0.36, 3.2], 0.16, { front: 0.55, rear: 0.2, side: 0.08 }),
      cabin: createTaperedBox([1.26, 0.56, 2.25], 0.16, { front: 0.75, rear: 0.5, side: 0.16 }),
      roof: createTaperedBox([0.98, 0.09, 1.12], 0.04),
    }),
    [],
  );

  // 도시 바닥 그림자(ContactShadows)는 한 번만 그리므로, 차가 떠난 자리에 남지 않게 다른 레이어에 둔다
  useLayoutEffect(() => {
    carRef.current.traverse((object) => object.layers.set(CAR_LAYER));
  }, [carRef]);

  return (
    <group ref={carRef} position={[position.x, ROAD_Y, position.z]} rotation-y={rotationY} scale={CAR_SCALE}>
      <Shadow position-y={0.03} scale={[2.3, 4.5, 1]} color={COLORS.black} opacity={0.4} />
      <mesh geometry={parts.lower} position={[0, 0.46, 0]} material={MATERIALS.white} castShadow receiveShadow />
      <mesh geometry={parts.shoulder} position={[0, 0.74, -0.03]} material={MATERIALS.white} castShadow />
      <mesh geometry={parts.cabin} position={[0, 1.08, -0.22]} material={MATERIALS.glass} castShadow />
      <mesh geometry={parts.roof} position={[0, 1.36, -0.33]} material={MATERIALS.white} castShadow />

      {/* 앞뒤 옆유리를 나누는 기둥, 사이드미러, 전조등, 후미등 */}
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.56, 1.1, -0.3]} rotation-z={side * 0.28} material={MATERIALS.white}>
            <boxGeometry args={[0.05, 0.5, 0.08]} />
          </mesh>
          <mesh position={[side * 0.72, 0.96, 0.5]} material={MATERIALS.white} castShadow>
            <boxGeometry args={[0.18, 0.12, 0.12]} />
          </mesh>
          <mesh position={[side * 0.46, 0.63, 1.56]} rotation-y={side * 0.2} material={MATERIALS.metal}>
            <boxGeometry args={[0.32, 0.07, 0.06]} />
          </mesh>
          <mesh position={[side * 0.44, 0.66, -1.6]} material={MATERIALS.metal}>
            <boxGeometry args={[0.36, 0.06, 0.06]} />
          </mesh>
        </group>
      ))}

      {WHEELS.map((wheel) => (
        <Wheel key={wheel.name} {...wheel} />
      ))}
    </group>
  );
}
