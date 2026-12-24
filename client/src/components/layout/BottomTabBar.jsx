/** 모바일 하단 탭바: 홈 / 지도 / 에코 시티 / 마이 (10.2). md 이상 화면에서는 숨긴다 — 그쪽은 Navbar가 맡는다. */
import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/", label: "홈" },
  { to: "/map", label: "지도" },
  { to: "/eco-city", label: "에코 시티" },
  { to: "/mypage", label: "마이" },
];

export default function BottomTabBar() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 h-14 bg-white border-t flex">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.to === "/"}
          className={({ isActive }) =>
            `flex-1 flex items-center justify-center text-sm ${isActive ? "text-primary font-semibold" : "text-secondary"}`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
