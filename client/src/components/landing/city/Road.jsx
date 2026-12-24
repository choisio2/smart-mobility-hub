/** 메인 도로: 흰 보도 띠, 짙은 회색 아스팔트, 흰 점선 중앙선 */
import { useMemo } from "react";
import { MATERIALS } from "../../three/materials.js";
import { ROAD_WIDTH, createRibbon, roadLength } from "./roadPath.js";

const DASH_LENGTH = 0.65;
const DASH_GAP = 0.6;

function createDashes() {
  const count = Math.floor(roadLength / (DASH_LENGTH + DASH_GAP));
  return Array.from({ length: count }, (_, i) => {
    const from = (i * (DASH_LENGTH + DASH_GAP)) / roadLength;
    return createRibbon(0.09, from, from + DASH_LENGTH / roadLength, 6);
  });
}

export default function Road() {
  const sidewalk = useMemo(() => createRibbon(ROAD_WIDTH + 0.8), []);
  const asphalt = useMemo(() => createRibbon(ROAD_WIDTH), []);
  const dashes = useMemo(() => createDashes(), []);

  return (
    <group>
      <mesh geometry={sidewalk} material={MATERIALS.white} position-y={0.135} receiveShadow />
      <mesh geometry={asphalt} material={MATERIALS.road} position-y={0.145} receiveShadow />
      {dashes.map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry} material={MATERIALS.white} position-y={0.155} />
      ))}
    </group>
  );
}
