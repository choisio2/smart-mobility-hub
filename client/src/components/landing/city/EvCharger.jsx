/** 전기차 충전소: 흰 충전기 2대와 주차 칸, 메인 차가 들르는 도로 옆 충전 칸 */
import Charger from "../../three/Charger.jsx";
import { GROUND_Y } from "../../three/constants.js";
import { MATERIALS } from "../../three/materials.js";
import { CHARGE_BAY, EV_STATION } from "./cityLayout.js";

const CHARGER_OFFSETS = [-1.2, 1.2];
const STALL_LINES = [-2.6, 0, 2.6];
const STALL_LENGTH = 4;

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
