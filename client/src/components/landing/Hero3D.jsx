/** 고정된 3D 캔버스: 스크롤 위치에 맞춰 차·카메라·요약 카드를 함께 움직인다. */
import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { MathUtils, Vector3 } from "three";
import CityScene from "./city/CityScene.jsx";
import { getDrivePose } from "./city/drivePath.js";
import { CAR_LAYER, WHEEL_ROLL_RADIUS } from "../three/MainCar.jsx";
import { STORY_END, cardVisibility, restingPoint } from "./storyTimeline.js";

// ── 카메라 ──
// 카메라가 바라보는 지점과 그 지점에서 떨어진 거리. y값이 내려다보는 각도(약 37도)를 정한다
// follow: 차가 움직인 거리 중 카메라가 따라가는 비율. 작을수록 도시가 덜 흔들린다
const DISTANCE = 40;
const HEIGHT = DISTANCE * Math.SQRT2 * 0.75;
const VIEW = {
  wide: { target: [-3.6, 0, -1], width: 35, height: 27, follow: 0.35 },
  compact: { target: [-1.2, 0, 0], width: 25, height: 25, follow: 0.12 },
};

// 캔버스 크기가 바뀌어도 도시가 같은 구도로 보이게 zoom을 맞춘다. 위치는 StoryDriver가 정한다
function CityCamera({ view }) {
  const size = useThree((state) => state.size);
  const zoom = Math.min(size.width / view.width, size.height / view.height);

  return <OrthographicCamera makeDefault zoom={zoom} near={1} far={160} />;
}


// ── 스크롤 연동 ──
const CAR_DAMPING = 7;
const CAMERA_DAMPING = 2.5;
const HERO_POSITION = getDrivePose(0).position;

// 카드를 차의 화면 위치 옆에 붙인다. 캔버스 밖으로 나가지 않게 막는다
function placeCard(card, carPosition, camera, size, story) {
  const opacity = cardVisibility(story);
  card.style.opacity = opacity;
  card.style.visibility = opacity > 0 ? "visible" : "hidden";
  if (opacity === 0) return;

  const point = new Vector3(carPosition.x, 1.6, carPosition.z).project(camera);
  const x = ((point.x + 1) / 2) * size.width + 36;
  const y = ((1 - point.y) / 2) * size.height - card.offsetHeight - 20;
  const left = MathUtils.clamp(x, 12, size.width - card.offsetWidth - 12);
  card.style.transform = `translate(${left}px, ${Math.max(8, y)}px)`;
}

// 매 프레임 스크롤 위치를 부드럽게 따라잡으며 차와 카메라를 옮긴다.
// 스크롤 값을 React 상태에 넣지 않아 스크롤 중에 컴포넌트가 다시 그려지지 않는다
function StoryDriver({ view, scrollY, stageRef, cardRef, carRef, storyRef, reduceMotion }) {
  const invalidate = useThree((state) => state.invalidate);
  const cameraShift = useRef(null);

  useEffect(() => scrollY.on("change", () => invalidate()), [scrollY, invalidate]);

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05); // 쉬다가 다시 그릴 때 한 번에 튀지 않게 한다
    const scrolled = MathUtils.clamp(scrollY.get() / stageRef.current.offsetHeight, 0, STORY_END);
    const target = reduceMotion ? restingPoint(scrolled) : scrolled;
    const jump = reduceMotion || storyRef.current === null;

    let story = jump ? target : MathUtils.damp(storyRef.current, target, CAR_DAMPING, dt);
    if (Math.abs(story - target) < 0.0005) story = target;
    storyRef.current = story;

    // 차: 위치, 방향, 달린 거리만큼 바퀴 회전
    const pose = getDrivePose(story);
    const car = carRef.current;
    car.position.x = pose.position.x;
    car.position.z = pose.position.z;
    car.rotation.y = pose.rotationY;
    car.children.forEach((part) => {
      if (part.name.startsWith("wheel")) part.rotation.x = pose.distance / WHEEL_ROLL_RADIUS;
    });

    // 카메라: 차가 움직인 거리의 일부만 더 느리게 따라간다
    const shift = pose.position.clone().sub(HERO_POSITION).multiplyScalar(view.follow);
    if (jump || !cameraShift.current) cameraShift.current = shift.clone();
    const current = cameraShift.current;
    current.x = MathUtils.damp(current.x, shift.x, CAMERA_DAMPING, dt);
    current.z = MathUtils.damp(current.z, shift.z, CAMERA_DAMPING, dt);
    const lookX = view.target[0] + current.x;
    const lookZ = view.target[2] + current.z;
    camera.layers.enable(CAR_LAYER);
    camera.position.set(lookX + DISTANCE, HEIGHT, lookZ + DISTANCE);
    camera.lookAt(lookX, 0, lookZ);
    camera.updateMatrixWorld();

    if (cardRef.current) placeCard(cardRef.current, pose.position, camera, size, story);
    if (story !== target || current.distanceTo(shift) > 0.002) invalidate();
  });

  return null;
}


// ── 캔버스 ──
// frameloop="demand"로 움직임이 있을 때만 그린다. flat은 톤 매핑을 꺼서 지정한 색을 그대로 낸다
export default function Hero3D({ compact, reduceMotion, scrollY, stageRef, cardRef }) {
  const carRef = useRef(null);
  const storyRef = useRef(null);
  const view = compact ? VIEW.compact : VIEW.wide;

  return (
    <Canvas
      flat
      shadows="percentage"
      frameloop="demand"
      dpr={compact ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <CityCamera view={view} />
      <StoryDriver
        view={view}
        scrollY={scrollY}
        stageRef={stageRef}
        cardRef={cardRef}
        carRef={carRef}
        storyRef={storyRef}
        reduceMotion={reduceMotion}
      />
      <CityScene
        key={compact ? "compact" : "wide"}
        compact={compact}
        carRef={carRef}
        storyRef={storyRef}
        showRing={!compact && !reduceMotion}
      />
    </Canvas>
  );
}
