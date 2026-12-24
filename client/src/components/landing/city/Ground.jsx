/** 도시 바닥: 흰 보도, 연회색 블록, 공원, 연못 */
import { GROUND_Y } from "../../three/constants.js";
import { MATERIALS } from "../../three/materials.js";
import Slab from "../../three/Slab.jsx";
import { BLOCKS, POND } from "./cityLayout.js";

// 보도 폭의 절반만큼 블록을 안쪽으로 줄인다
const SIDEWALK_HALF = 0.5;

export default function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={MATERIALS.white} receiveShadow>
        <planeGeometry args={[120, 120]} />
      </mesh>
      {BLOCKS.map(({ rect, type }) => (
        <Slab
          key={rect.join()}
          rect={rect}
          inset={SIDEWALK_HALF}
          height={GROUND_Y}
          radius={0.8}
          material={type === "grass" ? MATERIALS.grass : MATERIALS.block}
        />
      ))}
      <Slab rect={POND.rect} height={GROUND_Y + 0.01} radius={1.1} material={MATERIALS.water} />
    </group>
  );
}
