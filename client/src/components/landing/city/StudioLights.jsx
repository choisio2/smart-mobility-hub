/** 부드러운 스튜디오 조명과 연한 그림자 */
import { ContactShadows } from "@react-three/drei";
import { COLORS } from "./materials.js";

export default function StudioLights({ shadowMapSize }) {
  return (
    <>
      <hemisphereLight args={["#FFFFFF", "#E8EDF3", 2.45]} />
      {/* 화면 왼쪽 위에서 비춰 그림자가 오른쪽으로 연하게 진다 */}
      <directionalLight
        position={[-9, 24, 13]}
        intensity={0.95}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-radius={6}
        shadow-normalBias={0.04}
      />
      {/* 물체와 바닥이 맞닿는 부분의 그림자. 정적인 장면이라 한 번만 그린다 */}
      <ContactShadows
        position={[0, 0.17, 0]}
        scale={44}
        far={1.6}
        blur={1.1}
        opacity={0.35}
        resolution={1024}
        frames={1}
        color={COLORS.road}
      />
    </>
  );
}
