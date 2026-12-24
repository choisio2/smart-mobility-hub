/** 에코 도시의 요소들: 현재 레벨까지 열린 것만 그리고, 처음 보는 요소는 땅에서 솟아오르게 한다 (21.3, 21.7) */
import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, MeshStandardMaterial } from "three";
import BikeStation from "../three/BikeStation.jsx";
import Building from "../three/Building.jsx";
import Bush from "../three/Bush.jsx";
import Charger from "../three/Charger.jsx";
import { GROUND_Y } from "../three/constants.js";
import MainCar, { WHEEL_ROLL_RADIUS } from "../three/MainCar.jsx";
import { MATERIALS } from "../three/materials.js";
import RoadSurface from "../three/RoadSurface.jsx";
import Slab from "../three/Slab.jsx";
import Tree from "../three/Tree.jsx";
import { CITY_SLOTS, LOOP_LEVEL, LOOP_ROAD, PLOT_HALF, ROAD_WIDTH, STRAIGHT_ROAD } from "./citySlots.js";

export const MAX_FRAME = 0.05; // 쉬다가 다시 그릴 때 움직임이 한 번에 튀지 않게 한다
const BASE_DEPTH = 0.8;

// ── 솟아오르기 ──
export const RISE_SECONDS = 0.6;
export const RISE_STAGGER = 0.25; // 여러 레벨이 한꺼번에 열리면 레벨 순서대로 조금씩 늦게 나온다

// animate는 처음 나타날 때만 읽는다. 재생 중에 본 레벨이 갱신돼도 끊기지 않는다
function Rise({ animate, delay, children }) {
  const ref = useRef(null);
  const elapsed = useRef(animate ? -delay : RISE_SECONDS);

  useLayoutEffect(() => {
    if (elapsed.current < RISE_SECONDS) ref.current.scale.y = 0.001;
  }, []);

  useFrame((_, delta) => {
    if (elapsed.current >= RISE_SECONDS) return;
    elapsed.current += Math.min(delta, MAX_FRAME);
    const progress = MathUtils.clamp(elapsed.current / RISE_SECONDS, 0, 1);
    ref.current.scale.y = Math.max(0.001, 1 - (1 - progress) ** 3);
  });

  return <group ref={ref}>{children}</group>;
}


// ── 묶음 요소 ──
const BIKE_SCALE = 0.8;

function BikeStop({ position: [x, z], bikeCount }) {
  return (
    <group position={[x, GROUND_Y * (1 - BIKE_SCALE), z]} scale={BIKE_SCALE}>
      <BikeStation position={[0, 0]} count={bikeCount} />
    </group>
  );
}

function ChargeStation({ position: [x, z] }) {
  return (
    <group position={[x, GROUND_Y, z]}>
      {[-0.95, 0.95].map((offset) => (
        <Charger key={offset} position={[0, 0, offset]} />
      ))}
      {[-1.9, 0, 1.9].map((offset) => (
        <mesh key={offset} position={[2.4, 0.01, offset]} rotation-x={-Math.PI / 2} material={MATERIALS.white}>
          <planeGeometry args={[3.4, 0.1]} />
        </mesh>
      ))}
    </group>
  );
}

// 밤에는 창문이 스스로 빛나는 재질을 쓴다
const NIGHT_WINDOW = new MeshStandardMaterial({ color: "#F6DFA8", emissive: "#F3D48A", emissiveIntensity: 0.85 });

function SlotItem({ slot, bikeCount, night }) {
  const { type, tone, level: _level, ...props } = slot;
  if (type === "tree") return <Tree {...props} />;
  if (type === "bush") return <Bush {...props} />;
  if (type === "slab") return <Slab {...props} material={MATERIALS[tone]} />;
  if (type === "bikeStation") return <BikeStop {...props} bikeCount={bikeCount} />;
  if (type === "chargeStation") return <ChargeStation {...props} />;
  return <Building {...props} tone={tone} allSides windowMaterial={night ? NIGHT_WINDOW : undefined} />;
}


// ── 내 차 ──
const START = LOOP_ROAD.getPointAt(0);
const CAR_SPEED = 2.2; // 1초에 달리는 거리
const LOOP_LENGTH = LOOP_ROAD.getLength();

// 순환 도로가 열리면 곡선을 따라 달리고, 그전에는 도로 위에 서 있다
function MyCar({ driving }) {
  const ref = useRef(null);
  const distance = useRef(0);

  useFrame((_, delta) => {
    if (!driving) return;
    distance.current += Math.min(delta, MAX_FRAME) * CAR_SPEED;
    const t = (distance.current % LOOP_LENGTH) / LOOP_LENGTH;
    const point = LOOP_ROAD.getPointAt(t);
    const tangent = LOOP_ROAD.getTangentAt(t);
    ref.current.position.x = point.x;
    ref.current.position.z = point.z;
    ref.current.rotation.y = Math.atan2(tangent.x, tangent.z);
    ref.current.children.forEach((part) => {
      if (part.name.startsWith("wheel")) part.rotation.x = distance.current / WHEEL_ROLL_RADIUS;
    });
  });

  return <MainCar position={[START.x, START.z]} rotationY={Math.PI / 2} carRef={ref} />;
}


// ── 도시 ──
export default function CityItems({ level, lastSeenLevel, bikeCount, night, still }) {
  const hasLoop = level >= LOOP_LEVEL;

  return (
    <>
      <group position-y={-BASE_DEPTH}>
        <Slab
          rect={[-PLOT_HALF, PLOT_HALF, -PLOT_HALF, PLOT_HALF]}
          height={BASE_DEPTH + GROUND_Y}
          radius={0.4}
          material={MATERIALS.block}
        />
      </group>
      <RoadSurface curve={hasLoop ? LOOP_ROAD : STRAIGHT_ROAD} width={ROAD_WIDTH} />
      <MyCar key={hasLoop ? "loop" : "parked"} driving={hasLoop && !still} />
      {CITY_SLOTS.filter((slot) => slot.level <= level).map((slot) => (
        <Rise
          key={`${slot.type}-${(slot.position ?? slot.rect).join()}`}
          animate={!still && slot.level > lastSeenLevel}
          delay={(slot.level - lastSeenLevel - 1) * RISE_STAGGER}
        >
          <SlotItem slot={slot} bikeCount={bikeCount} night={night} />
        </Rise>
      ))}
    </>
  );
}
