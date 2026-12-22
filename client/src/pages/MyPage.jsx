/** 마이페이지 (자리만 — 7단계에서 내 예약/찜 탭으로 교체). 지금은 "로그인 유지"가 되는지 보여주는 용도. */
import { useAuthStore } from "../stores/useAuthStore.js";

export default function MyPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-7rem)] gap-2 text-gray-500">
      <p>
        {user?.nickname}님 ({user?.email}) 환영합니다.
      </p>
      <p>예약·찜 탭은 7단계에서 구현합니다.</p>
    </div>
  );
}
