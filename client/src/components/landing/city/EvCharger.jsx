/** 전기차 충전소: 흰 충전기 2대와 주차 칸, 메인 차가 들르는 도로 옆 충전 칸 */
import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { CatmullRomCurve3, Vector3 } from "three";
import { CHARGE_BAY, EV_STATION, GROUND_Y } from "./cityLayout.js";
import { MATERIALS } from "./materials.js";

const CHARGER_OFFSETS = [-1.2, 1.2];
const STALL_LINES = [-2.6, 0, 2.6];
const STALL_LENGTH = 4;

// 화면이 +x(주차 칸) 쪽을 본다
function Charger({ position, rotationY = 0 }) {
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

// 도로 옆 충전 칸: 충전기 1대와 흰 테두리
function ChargeBay() {
  const [x, z] = CHARGE_BAY.position;
  const [width, depth] = CHARGE_BAY.size;
  const [chargerX, chargerZ] = CHARGE_BAY.charger;

  return (
    <group>
      <Charger position={[chargerX, GROUND_Y, chargerZ]} rotationY={-Math.PI / 2} />
      <mesh position={[x, GROUND_Y + 0.008, z]} rotation-x={-Math.PI / 2} material={MATERIALS.white}>
        <planeGeometry args={[width, depth]} />
      </mesh>
      <mesh position={[x, GROUND_Y + 0.02, z]} rotation-x={-Math.PI / 2} material={MATERIALS.silver} receiveShadow>
        <planeGeometry args={[width - 0.2, depth - 0.2]} />
      </mesh>
    </group>
  );
}

export default function EvCharger() {
  const [x, z] = EV_STATION.position;

  return (
    <>
      <ChargeBay />
      <group position={[x, GROUND_Y, z]}>
        {CHARGER_OFFSETS.map((offset) => (
          <Charger key={offset} position={[0, 0, offset]} />
        ))}
        {STALL_LINES.map((offset) => (
          <mesh key={offset} position={[2.8, 0.01, offset]} rotation-x={-Math.PI / 2} material={MATERIALS.white}>
            <planeGeometry args={[STALL_LENGTH, 0.1]} />
          </mesh>
        ))}
      </group>
    </>
  );
}
