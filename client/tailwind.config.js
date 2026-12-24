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
      },
      fontFamily: {
        sans: ["Pretendard", "system-ui", "sans-serif"],
        heading: ["Inter", "Pretendard", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}

