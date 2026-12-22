/** 로그인 상태 전역 스토어 (10.4). 토큰은 localStorage에 둔다(구현 단순함, 보안 한계는 보고서에 기록). */
import { create } from "zustand";
import { getMe } from "../api/authApi.js";

const STORAGE_KEY = "smart-mobility-auth";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveToStorage(token, user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
}

function clearStorage() {
  localStorage.removeItem(STORAGE_KEY);
}


export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isReady: false, // restore()가 끝났는지. 끝나기 전엔 ProtectedRoute가 섣불리 로그인 화면으로 보내지 않는다.

  login(token, user) {
    saveToStorage(token, user);
    set({ token, user });
  },

  logout() {
    clearStorage();
    set({ token: null, user: null });
  },

  // 새로고침 시 호출: localStorage에 있는 토큰이 아직 유효한지 서버에 물어본다("로그인 유지" 확인용, 16장).
  async restore() {
    const stored = loadFromStorage();
    if (!stored?.token) {
      set({ isReady: true });
      return;
    }

    set({ token: stored.token, user: stored.user }); // 서버 응답 기다리는 동안 우선 보여준다
    try {
      const { user } = await getMe();
      saveToStorage(stored.token, user);
      set({ user, isReady: true });
    } catch {
      clearStorage();
      set({ token: null, user: null, isReady: true });
    }
  },
}));
