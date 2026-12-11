import { BookOpen, Check, Copy, RotateCcw, Share2, Shuffle } from "lucide-react";
import { APPS_CATALOG } from "../data/apps";
import type { PersonaType, QuestionResult } from "../types";
import { formatSec, getPersonaBadge, getRank, type StageCount } from "../utils/gameLogic";
import { AppIconGraphic } from "./AppIconGraphic";

interface Props {
  activePersona: PersonaType;
  stageCount: StageCount;
  totalTimeMs: number;
  elapsedMs: number;
  penaltyMs: number;
  totalMistakes: number;
  isNewBest: boolean;
  results: QuestionResult[];
  shareStatus: "idle" | "copying" | "copied" | "downloaded";
  unlockedCount: number;
  onCopyShare: () => void;
  onContinueSameLayout: () => void;
  onShuffleNext: () => void;
  onOpenCollection: () => void;
  onReturnTitle: () => void;
}

export function ResultView({
  activePersona,
  stageCount,
  totalTimeMs,
  elapsedMs,
  penaltyMs,
  totalMistakes,
  isNewBest,
  results,
  shareStatus,
  unlockedCount,
  onCopyShare,
  onContinueSameLayout,
  onShuffleNext,
  onOpenCollection,
  onReturnTitle,
}: Props) {
  const rankInfo = getRank(totalTimeMs, stageCount);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950">
      <div className="w-full max-w-md rounded-3xl bg-slate-900/95 border border-white/10 shadow-2xl p-6 space-y-5">
        <header className="text-center space-y-1">
          {isNewBest && (
            <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40 mb-1">
              🎉 NEW RECORD!
            </span>
          )}
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {getPersonaBadge(activePersona)} / {stageCount}ステージクリア！
          </p>
          <div className="flex items-baseline justify-center gap-3">
            <span className="text-4xl font-black text-white tabular-nums">{formatSec(totalTimeMs)}</span>
            <span className={`text-3xl font-black ${rankInfo.color}`}>ランク {rankInfo.rank}</span>
          </div>
          <p className="text-sm font-medium text-slate-300">{rankInfo.label}</p>
          <p className="text-xs text-slate-400 tabular-nums">
            実測 {formatSec(elapsedMs)} ＋ ペナルティ {formatSec(penaltyMs)}（お手つき {totalMistakes}回）
          </p>
        </header>

        <ul className="space-y-2.5">
          {results.map((r, idx) => (
            <li
              key={`${r.app.id}-${idx}`}
              className="flex items-start gap-3 p-3 rounded-2xl bg-slate-950/70 border border-white/10"
            >
              <AppIconGraphic app={r.app} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white truncate">
                    {idx + 1}. {r.app.name}
                  </span>
                  <span className="text-xs font-semibold text-sky-300 shrink-0 tabular-nums">
                    P.{r.pageIndex + 1} / {formatSec(r.timeMs)}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{r.app.tsukkomi}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onCopyShare}
            disabled={shareStatus === "copying"}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            {shareStatus === "copied" || shareStatus === "downloaded" ? (
              <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <Share2 className="w-4 h-4" aria-hidden="true" />
            )}
            {shareStatus === "copying"
              ? "画像を生成中..."
              : shareStatus === "copied"
                ? "結果画像をコピーしました！"
                : shareStatus === "downloaded"
                  ? "結果画像を保存しました！"
                  : "結果を画像でコピー"}
            {shareStatus === "idle" && <Copy className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onContinueSameLayout}
              className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-sky-400" aria-hidden="true" />
              同じ配置で続行
            </button>
            <button
              type="button"
              onClick={onShuffleNext}
              className="py-3 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-300 hover:to-indigo-400 text-xs sm:text-sm font-bold text-slate-950 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
              シャッフルして次へ
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenCollection}
              className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-sky-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              図鑑 ({unlockedCount}/{APPS_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
            >
              タイトルへ戻る
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
