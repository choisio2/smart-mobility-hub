/** 에코 시티 캔버스: 아이소메트릭 카메라, 천천히 도는 도시, 낮·밤 조명 (21.7) */
import { forwardRef, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { CAR_LAYER } from "../three/MainCar.jsx";
import CityItems, { RISE_SECONDS, RISE_STAGGER } from "./CityItems.jsx";
import { MAX_FRAME } from "./Landmarks.jsx";

// ── 카메라 ──
const DISTANCE = 40;
const HEIGHT = DISTANCE * Math.SQRT2 * 0.75; // 랜딩과 같은 각도로 내려다본다
const LOOK_AT_Y = 1.2;
const FRAME_SIZE = 27; // 도시가 어느 방향으로 돌아도 화면 안에 들어오는 크기

function CityCamera() {
  const size = useThree((state) => state.size);
  const zoom = Math.min(size.width, size.height) / FRAME_SIZE;

  function handleRef(camera) {
    if (!camera) return;
    camera.lookAt(0, LOOK_AT_Y, 0);
    camera.layers.enable(CAR_LAYER); // MainCar는 랜딩 그림자 때문에 다른 레이어에 있다
  }

  return (
    <OrthographicCamera
      ref={handleRef}
      makeDefault
      position={[DISTANCE, HEIGHT + LOOK_AT_Y, DISTANCE]}
      zoom={zoom}
      near={1}
      far={160}
    />
  );
}


// ── 조명 ──
const DAY = { background: "#F8FAFC", sky: "#FFFFFF", ground: "#E8EDF3", ambient: 2.45, sun: 0.95 };
const NIGHT = { background: "#0F172A", sky: "#93A7D6", ground: "#1E293B", ambient: 0.55, sun: 0.25 };

function CityLights({ night, shadowMapSize }) {
  const light = night ? NIGHT : DAY;
  return (
    <>
      <color attach="background" args={[light.background]} />
      <hemisphereLight args={[light.sky, light.ground, light.ambient]} />
      <directionalLight
        position={[-9, 24, 13]}
        intensity={light.sun}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-radius={5}
        shadow-normalBias={0.04}
      />
    </>
  );
}


// ── 회전 ──
const TURN_SPEED = 0.08; // 1초에 도는 각도(라디안)

function Turntable({ angleRef, draggingRef, still, children }) {
  const ref = useRef(null);
  useFrame((_, delta) => {
    if (!still && !draggingRef.current) angleRef.current += Math.min(delta, MAX_FRAME) * TURN_SPEED;
    ref.current.rotation.y = angleRef.current;
  });
  return <group ref={ref}>{children}</group>;
}


// ── 본 레벨 알림 ──
// 새 요소가 다 솟아오른 뒤에 알린다. 중간에 나가면 저장되지 않아 다음에 다시 재생된다
function SeenReporter({ level, lastSeenLevel, still, onSeen }) {
  const elapsed = useRef(0);
  const reported = useRef(false);

  useEffect(() => {
    elapsed.current = 0;
    reported.current = false;
  }, [level]);

  useFrame((_, delta) => {
    if (reported.current || level === lastSeenLevel) return;
    elapsed.current += Math.min(delta, MAX_FRAME);
    const isLevelUp = level > lastSeenLevel && !still;
    if (isLevelUp && elapsed.current < RISE_SECONDS + (level - lastSeenLevel) * RISE_STAGGER) return;
    reported.current = true;
    onSeen();
  });

  return null;
}


// ── 캔버스 ──
// 화면 밖에 있으면 그리지 않고, 동작 줄이기면 바뀐 것이 있을 때만 그린다
function getFrameloop(active, still) {
  if (!active) return "never";
  return still ? "demand" : "always";
}

// 매 프레임 그리지 않을 때도 바깥(드래그)에서 다시 그리게 할 수 있도록 redrawRef에 함수를 넣어 둔다
function Redraw({ active, redrawRef }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    redrawRef.current = invalidate;
    if (active) invalidate();
  }, [active, redrawRef, invalidate]);
  return null;
}

// ref는 <canvas>를 가리킨다. 이미지로 저장하려면 그린 내용이 남아 있어야 해서 preserveDrawingBuffer를 켠다
const EcoCity3D = forwardRef(function EcoCity3D(
  { level, lastSeenLevel, bikeCount, night, active, still, compact, angleRef, draggingRef, redrawRef, onSeen },
  ref,
) {
  return (
    <Canvas
      ref={ref}
      flat
      shadows="percentage"
      frameloop={getFrameloop(active, still)}
      dpr={compact ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <CityCamera />
      <CityLights night={night} shadowMapSize={compact ? 1024 : 2048} />
      <Turntable angleRef={angleRef} draggingRef={draggingRef} still={still}>
        <CityItems level={level} lastSeenLevel={lastSeenLevel} bikeCount={bikeCount} night={night} still={still} />
      </Turntable>
      <SeenReporter level={level} lastSeenLevel={lastSeenLevel} still={still} onSeen={onSeen} />
      <Redraw active={active} redrawRef={redrawRef} />
    </Canvas>
  );
});

export default EcoCity3D;
