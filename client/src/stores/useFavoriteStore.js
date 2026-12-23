/** 찜 전역 스토어 (10.4). 지도와 마이페이지가 같은 목록을 공유해 한쪽에서 바꾸면 다른 쪽에도 바로 반영된다. */
import { create } from "zustand";
import * as favoriteApi from "../api/favoriteApi.js";
import { useAuthStore } from "./useAuthStore.js";

const EMPTY = { favorites: [], keys: new Set(), status: "idle" };

// 충전소와 대여소 ID가 우연히 같을 수 있어 type까지 묶어 구분한다 (8.4)
export function favoriteKey(type, targetId) {
  return `${type}:${targetId}`;
}

function withKeys(favorites) {
  return { favorites, keys: new Set(favorites.map((f) => favoriteKey(f.type, f.targetId))) };
}


export const useFavoriteStore = create((set, get) => ({
  ...EMPTY, // status: "idle" | "loading" | "ready" | "error"

  async fetch() {
    if (get().status === "loading") return;
    const { token } = useAuthStore.getState();
    set({ status: "loading" });
    try {
      const { favorites } = await favoriteApi.listFavorites();
      // 응답을 기다리는 사이 계정이 바뀌었으면 이전 계정의 목록은 버린다
      if (useAuthStore.getState().token !== token) return;
      set({ ...withKeys(favorites), status: "ready" });
    } catch {
      if (useAuthStore.getState().token === token) set({ status: "error" });
    }
  },

  async add(target) {
    try {
      const { favorite } = await favoriteApi.addFavorite(target);
      set((s) => withKeys([favorite, ...s.favorites]));
    } catch (err) {
      if (err.response?.data?.error?.code !== "ALREADY_FAVORITED") throw err;
      await get().fetch(); // 다른 탭에서 이미 찜한 경우: 서버 목록에 맞춘다
    }
  },

  async remove(type, targetId) {
    try {
      await favoriteApi.removeFavorite(type, targetId);
    } catch (err) {
      if (err.response?.status !== 404) throw err; // 404는 이미 해제된 상태라 성공으로 본다
    }
    set((s) => withKeys(s.favorites.filter((f) => !(f.type === type && f.targetId === targetId))));
  },

  isFavorite(type, targetId) {
    return get().keys.has(favoriteKey(type, targetId));
  },
}));

// 로그아웃하거나 계정이 바뀌면 이전 사용자의 찜을 비운다
useAuthStore.subscribe((state, prev) => {
  if (state.token !== prev.token) useFavoriteStore.setState(EMPTY);
});
