/** 작은 둥근 덤불 */
import { GROUND_Y } from "./cityLayout.js";
import { MATERIALS } from "./materials.js";

export default function Bush({ position: [x, z], scale = 1 }) {
  return (
    <mesh position={[x, GROUND_Y + scale * 0.7, z]} scale={scale} material={MATERIALS.bush} castShadow>
      <icosahedronGeometry args={[1, 1]} />
    </mesh>
  );
}
