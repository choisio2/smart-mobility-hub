/** 로그인이 필요한 라우트를 감싼다. 비로그인이면 /login?redirect=원래경로로 보낸다 (10.1). */
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../stores/useAuthStore.js";

export default function ProtectedRoute({ children }) {
  const user = useAuthStore((s) => s.user);
  const isReady = useAuthStore((s) => s.isReady);
  const location = useLocation();

  if (!isReady) return null; // restore() 끝날 때까지 잠깐 대기 (로그인 화면으로 잘못 튕기는 것 방지)

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return children;
}
