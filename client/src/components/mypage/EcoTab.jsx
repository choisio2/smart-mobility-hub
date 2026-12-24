/** 나의 에코 도시 탭: 레벨 카드, 이번 달 요약, 월별 기록 추가·수정·삭제 (21.4). 포인트와 레벨은 서버 응답만 쓴다. */
import { useCallback, useEffect, useState } from "react";
import {
  createEcoActivity,
  deleteEcoActivity,
  getEcoSummary,
  listEcoActivities,
  updateEcoActivity,
} from "../../api/ecoApi.js";
import { addMonths, todayKst } from "../../utils/date.js";
import { activityTitle } from "../../utils/ecoLabel.js";
import EmptyState from "../common/EmptyState.jsx";
import Spinner from "../common/Spinner.jsx";
import ReserveConfirmModal from "../reserve/ReserveConfirmModal.jsx";
import EcoActivityItem from "./EcoActivityItem.jsx";
import EcoActivityModal from "./EcoActivityModal.jsx";
import EcoLevelCard from "./EcoLevelCard.jsx";
import EcoMonthCard from "./EcoMonthCard.jsx";

// ── 안내 문구 ──
function createdMessage({ earnedPoints, levelUp, notice }) {
  const parts = [];
  if (earnedPoints > 0) parts.push(`+${earnedPoints}pt를 받았어요.`);
  if (levelUp) parts.push(`레벨업! Lv.${levelUp.to}`);
  if (notice) parts.push(notice);
  return parts.join(" ") || "기록을 저장했습니다.";
}


// ── 탭 ──
export default function EcoTab({ showToast }) {
  const thisMonth = todayKst().slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [summary, setSummary] = useState(null);
  const [list, setList] = useState(null); // { month, activities }
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0); // 값이 바뀌면 다시 불러온다
  const [editing, setEditing] = useState(null); // {}면 새 기록, 기록이면 수정
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const closeEditor = useCallback(() => setEditing(null), []);
  const closeDelete = useCallback(() => setDeleting(null), []);

  useEffect(() => {
    // 달을 빠르게 넘기면 먼저 보낸 응답이 늦게 올 수 있으므로, 지난 요청의 결과는 버린다
    let stale = false;
    Promise.all([getEcoSummary(), listEcoActivities(month)])
      .then(([nextSummary, nextList]) => {
        if (stale) return;
        setSummary(nextSummary);
        setList(nextList);
        setFailed(false);
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [month, version]);

  const reload = () => setVersion((v) => v + 1);

  // 실패하면 에러를 그대로 던져 입력창이 닫히지 않고 이유를 보여주게 한다
  async function handleSubmit(values) {
    if (editing._id) {
      const { notice } = await updateEcoActivity(editing._id, values);
      showToast({ message: notice ?? "기록을 수정했습니다." });
    } else {
      showToast({ message: createdMessage(await createEcoActivity(values)) });
    }
    setEditing(null);
    setMonth(values.date.slice(0, 7)); // 방금 쓴 기록이 보이는 달로 옮긴다
    reload();
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await deleteEcoActivity(deleting._id);
      showToast({ message: "기록을 삭제했습니다." });
    } catch (err) {
      showToast({ type: "error", message: err.response?.data?.error?.message || "기록을 삭제하지 못했습니다." });
    } finally {
      setBusy(false);
      setDeleting(null);
      reload();
    }
  }

  if (failed) {
    return (
      <EmptyState message="에코 기록을 불러오지 못했습니다.">
        <button type="button" onClick={reload} className="text-link">
          다시 시도
        </button>
      </EmptyState>
    );
  }
  if (!summary) return <Spinner />;

  const [year, monthNumber] = month.split("-").map(Number);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <EcoLevelCard summary={summary} />
        <EcoMonthCard thisMonth={summary.thisMonth} />
      </div>
      <button type="button" onClick={() => setEditing({})} className="btn-primary mt-4 w-full py-3">
        이동 기록하기
      </button>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-semibold">
          {year}년 {monthNumber}월 기록
        </h2>
        <div className="flex gap-2 text-sm">
          <button type="button" onClick={() => setMonth(addMonths(month, -1))} className="btn-secondary px-4 py-1.5">
            이전 달
          </button>
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, 1))}
            disabled={month >= thisMonth}
            className="btn-secondary px-4 py-1.5"
          >
            다음 달
          </button>
        </div>
      </div>
      {list.month !== month && <Spinner />}
      {list.month === month && list.activities.length === 0 && <EmptyState message="이 달의 기록이 없습니다." />}
      {list.month === month && list.activities.length > 0 && (
        <ul className="mt-2">
          {list.activities.map((activity) => (
            <EcoActivityItem key={activity._id} activity={activity} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </ul>
      )}

      {editing && (
        <EcoActivityModal activity={editing._id ? editing : null} onSubmit={handleSubmit} onClose={closeEditor} />
      )}
      {deleting && (
        <ReserveConfirmModal
          title="기록을 삭제할까요?"
          stationName={activityTitle(deleting)}
          date={deleting.date}
          confirmLabel="삭제"
          danger
          busy={busy}
          onConfirm={handleDelete}
          onClose={closeDelete}
        />
      )}
    </>
  );
}
