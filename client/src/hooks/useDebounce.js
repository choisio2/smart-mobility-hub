/** 값이 delay(ms) 동안 안 바뀌면 그 값을 내보내는 훅. 지도 bounds 재조회 디바운스(300ms)에 쓴다. (10.2) */
import { useEffect, useState } from "react";

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
