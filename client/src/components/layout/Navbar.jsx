/** 상단 고정 내비게이션 (10.2). PC: 로고 | Map / My Eco City / My Page / Login-Logout. 모바일은 로고/Login만, 나머지는 BottomTabBar가 맡는다. */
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
    <header className="fixed top-0 inset-x-0 z-50 h-14 bg-white border-b border-line flex items-center justify-between px-6 md:px-[5vw]">
      <Link to="/" className="font-heading font-bold text-base md:text-lg tracking-[0.12em] text-primary">
        SMART MOBILITY
      </Link>

      <nav className="flex items-center gap-8 font-heading text-sm text-primary">
        <Link to="/map" className="hidden md:block hover:text-secondary">Map</Link>
        <Link to="/eco-city" className="hidden md:block hover:text-secondary">My Eco City</Link>
        <Link to="/mypage" className="hidden md:block hover:text-secondary">My Page</Link>
        {user ? (
          <button type="button" onClick={handleLogout} className="hover:text-secondary">
            Logout
          </button>
        ) : (
          <Link to="/login" className="hover:text-secondary">Login</Link>
        )}
      </nav>
    </header>
  );
}
