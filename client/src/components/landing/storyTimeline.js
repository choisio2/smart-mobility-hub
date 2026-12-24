/** 스크롤 이야기의 시간표. 단위는 "화면 높이 1개"이고, three.js 없이 글 영역과 3D가 함께 쓴다. */

// 섹션별 높이: 히어로, 지금 서울은, 소개 1, 소개 2(충전하며 멈추는 동안 더 길다), 소개 3, 마무리
export const SECTION_UNITS = [1, 1, 1, 1.8, 1, 1];

// 각 섹션이 화면에 꽉 차는 스크롤 위치: 0, 1, 2, 3, 4.8, 5.8
export const SECTION_STARTS = SECTION_UNITS.map((_, i) =>
  SECTION_UNITS.slice(0, i).reduce((sum, unit) => sum + unit, 0),
);
export const STORY_END = SECTION_STARTS[SECTION_STARTS.length - 1];

// '동작 줄이기'에서 섹션마다 보여줄 고정 위치
const RESTING_POINTS = [0, 1, 2, 3.4, 4.8, STORY_END];

export function restingPoint(story) {
  const index = SECTION_STARTS.findLastIndex((start) => story >= start - 0.5);
  return RESTING_POINTS[Math.max(0, index)];
}

// 값이 from~to 사이에서 0→1로 부드럽게 변한다
export function smoothstep(value, from, to) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

// 구간 안에서 서서히 나타났다가 사라지는 정도 (0~1)
export const cardVisibility = (story) => smoothstep(story, 0.45, 0.7) * (1 - smoothstep(story, 1.45, 1.7));
export const chargeVisibility = (story) => smoothstep(story, 2.95, 3.1) * (1 - smoothstep(story, 3.75, 3.85));
