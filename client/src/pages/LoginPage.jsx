/** 로그인 + 회원가입 + 테스트 계정 버튼 (10.1, 10.2) */
import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { login as loginApi, signup as signupApi } from "../api/authApi.js";
import { useAuthStore } from "../stores/useAuthStore.js";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const loginStore = useAuthStore((s) => s.login);

  function goAfterLogin({ token, user }) {
    loginStore(token, user);
    navigate(redirect, { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data =
        mode === "login" ? await loginApi({ email, password }) : await signupApi({ email, password, nickname });
      goAfterLogin(data);
    } catch (err) {
      setError(err.response?.data?.error?.message || "요청에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function handleTestLogin() {
    setError("");
    setLoading(true);
    try {
      const data = await loginApi({ email: "tester@demo.com", password: "demo1234" });
      goAfterLogin(data);
    } catch (err) {
      setError(err.response?.data?.error?.message || "테스트 로그인에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-7rem)] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-3">
        <h1 className="text-xl font-bold text-center mb-2">{mode === "login" ? "로그인" : "회원가입"}</h1>

        <input
          type="email"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border rounded px-3 py-2"
          required
        />
        <input
          type="password"
          placeholder="비밀번호 (8자 이상)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border rounded px-3 py-2"
          required
        />
        {mode === "signup" && (
          <input
            type="text"
            placeholder="닉네임 (2~20자)"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="border rounded px-3 py-2"
            required
          />
        )}

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button type="submit" disabled={loading} className="bg-green-600 text-white rounded py-2 disabled:opacity-50">
          {mode === "login" ? "로그인" : "회원가입"}
        </button>

        <button type="button" onClick={handleTestLogin} disabled={loading} className="border rounded py-2">
          테스트 계정으로 로그인
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="text-sm text-gray-500 underline"
        >
          {mode === "login" ? "계정이 없으신가요? 회원가입" : "이미 계정이 있으신가요? 로그인"}
        </button>

        <Link to="/" className="text-sm text-gray-400 text-center">
          홈으로
        </Link>
      </form>
    </div>
  );
}
