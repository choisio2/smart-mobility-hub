/** 앱 진입점: 라우터·전역 스타일 연결, 시작할 때 로그인 상태 복원 (10.4) */
import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { useAuthStore } from "./stores/useAuthStore.js";
import "./index.css";

function Root() {
  useEffect(() => {
    useAuthStore.getState().restore();
  }, []);

  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
