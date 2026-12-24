/** 건물 하나: 몸통, 옥상 테두리, 창문. 옵션으로 차양·첨탑·초록 지붕을 붙인다. allSides면 네 면 모두 창문을 단다. */
import { useLayoutEffect, useMemo, useRef } from "react";
import { Object3D } from "three";
import { GROUND_Y } from "./constants.js";
import { MATERIALS } from "./materials.js";

// ── 창문 ──
// 한 면의 창문 배치. 가로 위치·높이·크기를 돌려준다
function layoutFace(style, faceWidth, height) {
  if (style === "vertical") {
    const count = Math.max(3, Math.round(faceWidth / 0.42));
    const step = faceWidth / (count + 0.5);
    return Array.from({ length: count }, (_, i) => ({
      along: (i - (count - 1) / 2) * step,
      y: height / 2,
      width: step * 0.42,
      height: height - 0.7,
    }));
  }
  if (style === "horizontal") {
    const count = Math.max(2, Math.round(height / 0.6));
    const step = (height - 0.4) / count;
    return Array.from({ length: count }, (_, i) => ({
      along: 0,
      y: 0.2 + step * (i + 0.5),
      width: faceWidth - 0.4,
      height: step * 0.42,
    }));
  }
  const columns = Math.max(2, Math.round(faceWidth / 0.65));
  const rows = Math.max(2, Math.round(height / 0.85));
  const stepX = faceWidth / (columns + 0.4);
  const stepY = (height - 0.3) / rows;
  return Array.from({ length: columns * rows }, (_, i) => ({
    along: ((i % columns) - (columns - 1) / 2) * stepX,
    y: 0.12 + stepY * (Math.floor(i / columns) + 0.5),
    width: stepX * 0.5,
    height: stepY * 0.52,
  }));
}

// 랜딩은 카메라에서 보이는 두 면(+x, +z)에만, 도시가 도는 에코 도시는 네 면에 창문을 붙이고, InstancedMesh로 한 번에 그린다
function Windows({ style, size: [w, h, d], allSides, material }) {
  const ref = useRef(null);
  const items = useMemo(() => {
    const signs = allSides ? [1, -1] : [1];
    const front = signs.flatMap((sign) =>
      layoutFace(style, w, h).map((o) => ({
        position: [o.along, o.y, (sign * d) / 2],
        scale: [o.width, o.height, 0.03],
      })),
    );
    const side = signs.flatMap((sign) =>
      layoutFace(style, d, h).map((o) => ({
        position: [(sign * w) / 2, o.y, o.along],
        scale: [0.03, o.height, o.width],
      })),
    );
    return [...front, ...side];
  }, [style, w, h, d, allSides]);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    items.forEach((item, i) => {
      dummy.position.set(...item.position);
      dummy.scale.set(...item.scale);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={material}>
      <boxGeometry />
    </instancedMesh>
  );
}


// ── 부속 ──
function Box({ size, position, material }) {
  return (
    <mesh position={position} material={material} castShadow receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

// 계단식으로 좁아지는 꼭대기와 첨탑
function Crown({ width, y }) {
  return (
    <group position-y={y}>
      <Box size={[width * 0.78, 0.45, width * 0.78]} position={[0, 0.22, 0]} material={MATERIALS.surface} />
      <Box size={[width * 0.52, 0.45, width * 0.52]} position={[0, 0.66, 0]} material={MATERIALS.surface} />
      <mesh position-y={1.4} material={MATERIALS.metal} castShadow>
        <cylinderGeometry args={[0.015, 0.05, 1.1, 8]} />
      </mesh>
    </group>
  );
}


// ── 건물 ──
export default function Building({
  position: [x, z],
  size,
  tone = "surface",
  windows,
  awning,
  crown,
  greenRoof,
  allSides = false,
  windowMaterial = MATERIALS.window,
}) {
  const [w, h, d] = size;
  const wall = MATERIALS[tone];

  return (
    <group position={[x, GROUND_Y, z]}>
      <Box size={size} position={[0, h / 2, 0]} material={wall} />
      {windows && <Windows style={windows} size={size} allSides={allSides} material={windowMaterial} />}

      {greenRoof ? (
        <mesh position-y={h + 0.45} rotation-y={Math.PI / 4} material={MATERIALS.leaf} castShadow>
          <coneGeometry args={[w * 0.82, 0.9, 4]} />
        </mesh>
      ) : (
        <>
          {/* 옥상 테두리와 살짝 어두운 안쪽 면으로 난간처럼 보이게 한다 */}
          <Box size={[w + 0.1, 0.14, d + 0.1]} position={[0, h, 0]} material={wall} />
          <mesh position-y={h + 0.075} rotation-x={-Math.PI / 2} material={MATERIALS.silver} receiveShadow>
            <planeGeometry args={[w - 0.14, d - 0.14]} />
          </mesh>
        </>
      )}

      {awning && (
        <mesh position={[w / 2 + 0.22, h * 0.45, 0]} rotation-z={-0.45} material={MATERIALS.white} castShadow>
          <boxGeometry args={[0.6, 0.06, d * 0.7]} />
        </mesh>
      )}
      {crown && <Crown width={w} y={h + 0.07} />}
    </group>
  );
}
