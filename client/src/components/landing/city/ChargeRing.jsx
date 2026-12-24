/** 충전 중일 때 바닥에 은은하게 퍼지는 연두색 빛 링 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { chargeVisibility } from "../storyTimeline.js";
import { CHARGE_BAY } from "./cityLayout.js";
import { COLORS } from "../../three/materials.js";

const RINGS = [0, 1 / 3, 2 / 3]; // 시작 시점을 어긋나게 해서 물결처럼 보인다
const CYCLE_SECONDS = 3;

// storyRef: 부드럽게 처리된 현재 스크롤 위치
export default function ChargeRing({ storyRef }) {
  const groupRef = useRef(null);

  useFrame(({ clock, invalidate }) => {
    const strength = chargeVisibility(storyRef.current);
    groupRef.current.visible = strength > 0;
    if (strength === 0) return;

    groupRef.current.children.forEach((ring, i) => {
      const phase = (clock.elapsedTime / CYCLE_SECONDS + RINGS[i]) % 1;
      ring.scale.setScalar(1.6 + phase * 2.2);
      ring.material.opacity = strength * 0.42 * Math.sin(phase * Math.PI);
    });
    invalidate(); // 충전하는 동안에만 계속 그린다
  });

  const [x, z] = CHARGE_BAY.position;
  return (
    <group ref={groupRef} position={[x, 0.18, z]} visible={false}>
      {RINGS.map((offset) => (
        <mesh key={offset} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.86, 1, 64]} />
          <meshBasicMaterial color={COLORS.treeLight} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}
