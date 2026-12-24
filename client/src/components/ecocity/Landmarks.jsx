/** 에코 도시 전용 요소: 가로등, 10레벨의 대관람차와 열기구. night면 전구가 빛난다 (21.3) */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, MeshBasicMaterial, MeshStandardMaterial } from "three";
import Bar from "../three/Bar.jsx";
import { GROUND_Y } from "../three/constants.js";
import { MATERIALS } from "../three/materials.js";

export const MAX_FRAME = 0.05; // 쉬다가 다시 그릴 때 움직임이 한 번에 튀지 않게 한다

// ── 밤 재질 ──
// 창문과 전구는 스스로 빛나는 재질, 가로등 밑 빛은 바닥에 까는 반투명한 원으로 표현한다.
// 실제 조명을 여러 개 켜면 모바일에서 무겁다
export const GLOW = new MeshStandardMaterial({ color: "#F6DFA8", emissive: "#F3D48A", emissiveIntensity: 0.85 });
const GLOW_GREEN = new MeshStandardMaterial({ color: "#8FBC8B", emissive: "#6B9B68", emissiveIntensity: 0.6 });
const LIGHT_POOL = new MeshBasicMaterial({
  color: "#F3D48A",
  transparent: true,
  opacity: 0.09,
  depthWrite: false,
  blending: AdditiveBlending, // 바닥색에 빛을 더해 탁해지지 않게 한다
});
const POOL_RADII = [0.45, 0.75, 1.05, 1.35]; // 겹쳐서 가운데가 밝고 가장자리는 옅게 보인다


// ── 가로등 ──
// 팔이 +z 쪽(도로)으로 뻗는다
export function StreetLamp({ position: [x, z], rotationY = 0, night }) {
  return (
    <group position={[x, GROUND_Y, z]} rotation-y={rotationY}>
      <mesh position-y={0.95} material={MATERIALS.metal} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 1.9, 8]} />
      </mesh>
      <mesh position={[0, 1.9, 0.25]} material={MATERIALS.metal} castShadow>
        <boxGeometry args={[0.06, 0.05, 0.56]} />
      </mesh>
      <mesh position={[0, 1.85, 0.46]} material={night ? GLOW : MATERIALS.white}>
        <boxGeometry args={[0.16, 0.07, 0.3]} />
      </mesh>
      {night &&
        POOL_RADII.map((radius) => (
          <mesh key={radius} position={[0, 0.06, 1]} rotation-x={-Math.PI / 2} material={LIGHT_POOL}>
            <circleGeometry args={[radius, 32]} />
          </mesh>
        ))}
    </group>
  );
}


// ── 대관람차 ──
const WHEEL_RADIUS = 2.75;
const WHEEL_HEIGHT = 3.75;
const WHEEL_SPEED = 0.25; // 1초에 도는 각도(라디안)
const CABIN_COUNT = 8;
const BULB_COUNT = 24;
const RIM_Z = [-0.3, 0.3];

function pointsOnRim(count) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return [Math.cos(angle) * WHEEL_RADIUS, Math.sin(angle) * WHEEL_RADIUS];
  });
}

const CABINS = pointsOnRim(CABIN_COUNT);
const BULBS = pointsOnRim(BULB_COUNT);

function Cabin({ index, night }) {
  return (
    <group position-y={-0.38}>
      <mesh material={index % 2 ? MATERIALS.treeLight : MATERIALS.white} castShadow>
        <boxGeometry args={[0.62, 0.54, 0.46]} />
      </mesh>
      <mesh position-y={0.06} material={night ? GLOW : MATERIALS.glass}>
        <boxGeometry args={[0.64, 0.24, 0.48]} />
      </mesh>
    </group>
  );
}

export function FerrisWheel({ position: [x, z], night, still }) {
  const wheelRef = useRef(null);
  const cabinsRef = useRef(null);

  useFrame((_, delta) => {
    if (still) return;
    wheelRef.current.rotation.z += Math.min(delta, MAX_FRAME) * WHEEL_SPEED;
    // 바퀴가 돈 만큼 반대로 돌려 객실이 늘 똑바로 매달려 있게 한다
    cabinsRef.current.children.forEach((cabin) => {
      cabin.rotation.z = -wheelRef.current.rotation.z;
    });
  });

  return (
    <group position={[x, GROUND_Y, z]}>
      {RIM_Z.flatMap((side) =>
        [-1.45, 1.45].map((foot) => (
          <Bar
            key={`${side},${foot}`}
            from={[foot, 0, side * 2.6]}
            to={[0, WHEEL_HEIGHT, side * 1.5]}
            radius={0.07}
          />
        )),
      )}
      <group ref={wheelRef} position-y={WHEEL_HEIGHT}>
        <mesh rotation-x={Math.PI / 2} material={MATERIALS.metal} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 1, 20]} />
        </mesh>
        {RIM_Z.map((rimZ) => (
          <group key={rimZ} position-z={rimZ}>
            <mesh material={night ? GLOW : MATERIALS.treeDeep} castShadow>
              <torusGeometry args={[WHEEL_RADIUS, 0.075, 8, 64]} />
            </mesh>
            {CABINS.map(([px, py]) => (
              <Bar key={`${px},${py}`} from={[0, 0, 0]} to={[px, py, 0]} radius={0.03} material={MATERIALS.metal} />
            ))}
            {BULBS.map(([px, py]) => (
              <mesh key={`${px},${py}`} position={[px, py, Math.sign(rimZ) * 0.08]} material={night ? GLOW : MATERIALS.white}>
                <sphereGeometry args={[0.1, 8, 8]} />
              </mesh>
            ))}
          </group>
        ))}
        <group ref={cabinsRef}>
          {CABINS.map(([px, py], i) => (
            <group key={`${px},${py}`} position={[px, py, 0]}>
              <Cabin index={i} night={night} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}


// ── 열기구 ──
const GORES = 12; // 풍선을 세로로 나눈 조각 수. 두 색을 번갈아 칠한다
const GORE_ANGLE = (Math.PI * 2) / GORES;
const ROPES = [
  [-0.16, -0.16],
  [-0.16, 0.16],
  [0.16, -0.16],
  [0.16, 0.16],
];

export function Balloon({ position: [x, z], altitude, scale = 1, night, still }) {
  const ref = useRef(null);
  const time = useRef(x); // 열기구마다 다른 박자로 흔들리게 한다

  useFrame((_, delta) => {
    if (still) return;
    time.current += Math.min(delta, MAX_FRAME);
    ref.current.position.y = altitude + Math.sin(time.current * 0.8) * 0.25;
  });

  return (
    <group ref={ref} position={[x, altitude, z]} scale={scale}>
      {Array.from({ length: GORES }, (_, i) => {
        const [first, second] = night ? [GLOW, GLOW_GREEN] : [MATERIALS.white, MATERIALS.treeLight];
        const material = i % 2 ? second : first;
        return (
          <group key={i}>
            <mesh material={material} castShadow>
              <sphereGeometry args={[1.1, 3, 14, i * GORE_ANGLE, GORE_ANGLE, 0, Math.PI * 0.68]} />
            </mesh>
            {/* 아래로 갈수록 좁아지는 부분 */}
            <mesh position-y={-1.03} material={material} castShadow>
              <cylinderGeometry args={[0.93, 0.26, 0.88, 3, 1, true, i * GORE_ANGLE - Math.PI / 2, GORE_ANGLE]} />
            </mesh>
          </group>
        );
      })}
      {ROPES.map(([rx, rz]) => (
        <Bar key={`${rx},${rz}`} from={[rx, -1.9, rz]} to={[rx * 1.2, -1.45, rz * 1.2]} radius={0.015} material={MATERIALS.metal} />
      ))}
      <mesh position-y={-2.02} material={MATERIALS.trunk} castShadow>
        <boxGeometry args={[0.42, 0.32, 0.42]} />
      </mesh>
    </group>
  );
}
