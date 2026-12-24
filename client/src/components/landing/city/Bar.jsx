/** 두 점을 잇는 가는 막대. 자전거 뼈대에 쓴다. */
import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";
import { MATERIALS } from "./materials.js";

const UP = new Vector3(0, 1, 0);

export default function Bar({ from, to, radius = 0.025, material = MATERIALS.white }) {
  const { center, quaternion, length } = useMemo(() => {
    const start = new Vector3(...from);
    const end = new Vector3(...to);
    const direction = end.clone().sub(start);
    return {
      center: start.add(end).multiplyScalar(0.5),
      length: direction.length(),
      quaternion: new Quaternion().setFromUnitVectors(UP, direction.normalize()),
    };
    // 자전거 모양은 고정이라 처음 한 번만 계산한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <mesh position={center} quaternion={quaternion} material={material} castShadow>
      <cylinderGeometry args={[radius, radius, length, 6]} />
    </mesh>
  );
}
