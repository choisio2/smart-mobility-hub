/** 404 페이지 */
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-7rem)] gap-3 text-secondary">
      <p>페이지를 찾을 수 없습니다.</p>
      <Link to="/" className="text-link">
        홈으로
      </Link>
    </div>
  );
}
