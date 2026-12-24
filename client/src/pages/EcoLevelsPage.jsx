/** 에코 도시 레벨 안내: 레벨별 도시 미리보기, 필요 포인트, 적립 기준 (21.4). 기준값은 서버 응답만 쓴다. */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getEcoLevels, getEcoSummary } from "../api/ecoApi.js";
import EmptyState from "../components/common/EmptyState.jsx";
import Spinner from "../components/common/Spinner.jsx";
import EcoCity from "../components/ecocity/EcoCity.jsx";
import EcoLevelList from "../components/ecocity/EcoLevelList.jsx";
import EcoPointRules from "../components/ecocity/EcoPointRules.jsx";

const PREVIEW_MONTH = { bikeRecords: 6 }; // 미리보기에서는 대여소를 가득 채워 보여준다

export default function EcoLevelsPage() {
  const [data, setData] = useState(null); // { guide, summary }
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState(null); // { level, lastSeenLevel } 미리보기 중인 레벨과 직전에 보던 레벨
  const previewRef = useRef(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [guide, summary] = await Promise.all([getEcoLevels(), getEcoSummary()]);
      setData({ guide, summary });
      setView({ level: summary.level, lastSeenLevel: summary.level });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // 직전에 보던 레벨보다 높은 것을 고르면 그 사이에 생기는 요소가 솟아오른다
  function handleSelect(level) {
    setView((prev) => ({ level, lastSeenLevel: prev.level }));
    previewRef.current.scrollIntoView({ block: "nearest" }); // 모바일에서는 도시가 목록 위에 있다
  }

  const handleSeen = useCallback(() => setView((prev) => ({ ...prev, lastSeenLevel: prev.level })), []);

  function renderContent() {
    if (failed) {
      return (
        <EmptyState message="레벨 안내를 불러오지 못했습니다.">
          <button type="button" onClick={load} className="text-link">
            다시 시도
          </button>
        </EmptyState>
      );
    }
    if (!data) return <Spinner />;

    const { guide, summary } = data;
    const selected = guide.levels.find((item) => item.level === view.level);

    return (
      <>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <div ref={previewRef} className="scroll-mt-20 md:sticky md:top-20">
            <EcoCity
              preview
              summary={{ ...view, levelName: selected.name, thisMonth: PREVIEW_MONTH }}
              onSeen={handleSeen}
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleSelect(view.level - 1)}
                disabled={view.level === 1}
                className="btn-secondary shrink-0 px-4 py-2 text-sm"
              >
                이전
              </button>
              <p aria-live="polite" className="text-center">
                <span className="font-semibold">
                  Lv.{selected.level} {selected.name}
                </span>
                <span className="block text-sm text-secondary">{selected.points.toLocaleString()}pt부터</span>
              </p>
              <button
                type="button"
                onClick={() => handleSelect(view.level + 1)}
                disabled={view.level === guide.levels.length}
                className="btn-secondary shrink-0 px-4 py-2 text-sm"
              >
                다음
              </button>
            </div>
          </div>
          <EcoLevelList
            levels={guide.levels}
            selected={view.level}
            myLevel={summary.level}
            myPoints={summary.points}
            onSelect={handleSelect}
          />
        </div>
        <EcoPointRules {...guide} />
      </>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/eco-city" className="text-link text-sm">
        나의 에코 도시로 돌아가기
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">레벨 안내</h1>
      <p className="mb-5 text-sm text-secondary">레벨을 누르면 그 단계의 도시를 미리 볼 수 있습니다.</p>
      {renderContent()}
    </div>
  );
}
