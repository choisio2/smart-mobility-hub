/** 곡선을 따라가는 도로: 흰 보도 띠, 짙은 회색 아스팔트, 흰 점선 중앙선 */
import { useMemo } from "react";
import { MATERIALS } from "./materials.js";
import { createDashes, createRibbon } from "./roadGeometry.js";

export default function RoadSurface({ curve, width }) {
  const sidewalk = useMemo(() => createRibbon(curve, width + 0.8), [curve, width]);
  const asphalt = useMemo(() => createRibbon(curve, width), [curve, width]);
  const dashes = useMemo(() => createDashes(curve), [curve]);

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
