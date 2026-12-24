/** 라우트 정의 (10.1). 로그인이 필요한 페이지는 ProtectedRoute로 감싼다. */
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar.jsx";
import BottomTabBar from "./components/layout/BottomTabBar.jsx";
import ProtectedRoute from "./components/layout/ProtectedRoute.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import MapPage from "./pages/MapPage.jsx";
import ReservePage from "./pages/ReservePage.jsx";
import EcoCityPage from "./pages/EcoCityPage.jsx";
import EcoLevelsPage from "./pages/EcoLevelsPage.jsx";
import MyPage from "./pages/MyPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <div className="min-h-screen pt-14 pb-14 md:pb-0">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/reserve/:statId"
            element={
              <ProtectedRoute>
                <ReservePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/eco-city"
            element={
              <ProtectedRoute>
                <EcoCityPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/eco-city/levels"
            element={
              <ProtectedRoute>
                <EcoLevelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mypage"
            element={
              <ProtectedRoute>
                <MyPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <BottomTabBar />
    </div>
  );
}
