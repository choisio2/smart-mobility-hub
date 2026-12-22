/** axios 인스턴스: 요청마다 JWT 자동 첨부, 401 응답 시 로그아웃 처리 */
import axios from "axios";
import { useAuthStore } from "../stores/useAuthStore.js";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// ── 요청: 저장된 토큰이 있으면 Authorization 헤더에 자동으로 붙인다 ──
axiosClient.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── 응답: 토큰이 만료·무효(401)면 로그인 상태를 비워 다음 요청부터 다시 로그인하게 한다 ──
axiosClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(err);
  },
);

export default axiosClient;
