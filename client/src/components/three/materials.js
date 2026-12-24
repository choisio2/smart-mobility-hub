/** 3D 도시에서 함께 쓰는 색상과 무광 재질. 재질을 하나씩만 만들어 여러 물체가 나눠 쓴다. */
import { MeshStandardMaterial } from "three";

// ── 색상 ──
export const COLORS = {
  white: "#FFFFFF",
  surface: "#F8FAFC",
  block: "#E9EDF2",
  silver: "#E2E8F0",
  window: "#B4BFCC",
  ivory: "#F7F2E8",
  black: "#111827",
  road: "#1E293B",
  glass: "#334155",
  metal: "#94A3B8",
  grass: "#E2F0DF",
  treeLight: "#8FBC8B",
  treeDeep: "#6B9B68",
  trunk: "#8B6F5A",
  water: "#DCEAF7",
};


// ── 재질 ──
function matte(color, options = {}) {
  return new MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...options });
}

export const MATERIALS = {
  ...Object.fromEntries(Object.entries(COLORS).map(([name, color]) => [name, matte(color)])),
  // 나무는 면이 각져 보이게 한다 (로우폴리)
  leaf: matte(COLORS.treeLight, { flatShading: true }),
  bush: matte(COLORS.treeLight, { flatShading: true }),
};
