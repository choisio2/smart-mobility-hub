/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // CLAUDE.md 디자인 시스템 색상
      colors: {
        surface: "#F8FAFC",
        primary: "#111827",
        road: "#1E293B",
        secondary: "#64748B",
        line: "#E2E8F0",
        // 상태 색: 이용 가능 / 주의(충전 중, 곧 만석) / 없음·오류 / 확인 불가. soft는 배경, text는 글자용
        status: {
          ok: { DEFAULT: "#4E8B57", soft: "#E2F0DF", text: "#2F5D3A" },
          warn: { DEFAULT: "#D9A23B", soft: "#FAF0DC", text: "#7A5210" },
          danger: { DEFAULT: "#B5473F", soft: "#F8E6E3", text: "#8E332C" },
          off: { DEFAULT: "#94A3B8", soft: "#F1F5F9", text: "#475569" },
        },
      },
      borderColor: { DEFAULT: "#E2E8F0" },
      boxShadow: { card: "0 8px 24px rgba(17, 24, 39, 0.08)" },
      fontFamily: {
        sans: ["Pretendard", "system-ui", "sans-serif"],
        heading: ["Inter", "Pretendard", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}

