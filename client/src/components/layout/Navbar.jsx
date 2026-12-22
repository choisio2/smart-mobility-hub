/** 상단 고정 내비게이션 (10.2). PC: 로고 | 지도/마이페이지 | 로그인-로그아웃. 모바일은 로고/로그인만, 나머지는 BottomTabBar가 맡는다. */
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/useAuthStore.js";

export default function Navbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-14 bg-white border-b flex items-center justify-between px-4">
      <Link to="/" className="font-bold text-lg text-green-700">
        스마트 모빌리티
      </Link>

      <nav className="hidden md:flex items-center gap-6 text-sm text-gray-600">
        <Link to="/map" className="hover:text-green-700">지도</Link>
        <Link to="/mypage" className="hover:text-green-700">마이페이지</Link>
      </nav>

      {user ? (
        <button type="button" onClick={handleLogout} className="text-sm text-gray-600 hover:text-green-700">
          로그아웃
        </button>
      ) : (
        <Link to="/login" className="text-sm text-gray-600 hover:text-green-700">
          로그인
        </Link>
      )}
    </header>
  );
}
