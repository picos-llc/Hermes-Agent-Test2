import type { RefObject } from "react";
import { ChevronLeft, ChevronRight, Timer } from "lucide-react";
import type { AppItem, PersonaType } from "../types";
import { getPersonaBadge } from "../utils/gameLogic";
import { AppIconGraphic } from "./AppIconGraphic";

interface Props {
  pages: AppItem[][];
  pagesCount: number;
  currentPage: number;
  questionIndex: number;
  totalQuestions: number;
  currentTarget: { app: AppItem; pageIndex: number } | undefined;
  activePersona: PersonaType;
  totalTimeMs: number;
  penaltyMs: number;
  shakeTrigger: boolean;
  feedback: { type: "hit" | "miss"; text: string } | null;
  isPromptModalOpen: boolean;
  scrollerRef: RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  onScrollToPage: (pageIdx: number) => void;
  onIconTap: (app: AppItem) => void;
}

export function PlayView({
  pages,
  pagesCount,
  currentPage,
  questionIndex,
  totalQuestions,
  currentTarget,
  activePersona,
  totalTimeMs,
  penaltyMs,
  shakeTrigger,
  feedback,
  isPromptModalOpen,
  scrollerRef,
  onScroll,
  onScrollToPage,
  onIconTap,
}: Props) {
  return (
    <main className="h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center sm:py-3 sm:px-3 bg-gradient-to-b from-slate-950 via-indigo-950/80 to-slate-950 select-none">
      <div
        className={`relative w-full max-w-[430px] h-full sm:max-h-[820px] flex flex-col sm:rounded-[28px] bg-slate-900/80 sm:border border-white/15 shadow-2xl overflow-hidden backdrop-blur-md ${
          shakeTrigger ? "animate-shake" : ""
        }`}
      >
        {/* ステータスバー & タイマー */}
        <header className="px-3.5 py-2 flex items-center justify-between border-b border-white/10 bg-slate-950/70 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-500 text-slate-950 shrink-0 tabular-nums">
              {questionIndex + 1} / {totalQuestions}
            </span>
            <span className="text-[11px] font-semibold text-amber-300 truncate">
              {getPersonaBadge(activePersona)}
            </span>
          </div>

          <div className="flex items-center gap-2 tabular-nums shrink-0">
            {penaltyMs > 0 && (
              <span className="text-[11px] font-bold text-rose-400">+{(penaltyMs / 1000).toFixed(1)}s</span>
            )}
            <span className="inline-flex items-center gap-1 text-sm font-extrabold text-white">
              <Timer className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              {(totalTimeMs / 1000).toFixed(2)}s
            </span>
          </div>
        </header>

        {/* スリムなお題バー（アイコン＋タイトルのみ） */}
        {currentTarget && (
          <div className="px-3 py-1.5 bg-slate-950/50 border-b border-white/10 flex items-center gap-2.5 relative shrink-0">
            <AppIconGraphic app={currentTarget.app} size="sm" />
            <span className="text-sm font-extrabold text-white truncate flex-1">
              {currentTarget.app.name}
            </span>
            <span className="text-[11px] font-semibold text-slate-400 shrink-0 tabular-nums">
              P.{currentPage + 1}/{pagesCount}
            </span>

            <div aria-live="polite" className="contents">
              {feedback && (
                <div className="absolute inset-x-3 inset-y-1 rounded-lg bg-rose-500 text-white flex items-center justify-center text-xs font-extrabold shadow-lg">
                  {feedback.text}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 横スワイプ ホーム画面（縦スクロールなし） */}
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="flex-1 min-h-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
        >
          {pages.map((pageApps, pIdx) => (
            <div
              key={`page-${pIdx}`}
              className="w-full h-full shrink-0 snap-center px-2.5 py-2 grid grid-cols-4 grid-rows-5 gap-x-1.5 gap-y-1 items-center"
            >
              {pageApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onIconTap(app)}
                  className="h-full flex flex-col items-center justify-center gap-0.5 active:scale-90 transition-transform cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
                >
                  <AppIconGraphic app={app} size="md" />
                  <span className="text-[10px] leading-tight text-slate-100 font-medium truncate w-full text-center drop-shadow">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* ページインジケーター＆左右ナビゲーション */}
        <nav
          aria-label="ページ切り替え"
          className="px-4 py-2 bg-slate-950/80 border-t border-white/10 flex items-center justify-between shrink-0"
        >
          <button
            type="button"
            onClick={() => onScrollToPage(currentPage - 1)}
            disabled={currentPage === 0}
            aria-label="前のページ"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed text-white transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: pagesCount }, (_, idx) => (
              <button
                key={`dot-${idx}`}
                type="button"
                onClick={() => onScrollToPage(idx)}
                aria-label={`${idx + 1}ページ目へ`}
                aria-current={idx === currentPage ? "page" : undefined}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentPage ? "w-5 bg-sky-400" : "w-2 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => onScrollToPage(currentPage + 1)}
            disabled={currentPage === pagesCount - 1}
            aria-label="次のページ"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed text-white transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </nav>

        {/* 2秒お題モーダル（表示中は時計停止） */}
        {isPromptModalOpen && currentTarget && (
          <div
            role="status"
            aria-live="assertive"
            className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-slate-950/85 backdrop-blur-sm"
          >
            <div className="w-full max-w-[280px] rounded-3xl bg-slate-900 border-2 border-amber-400/80 shadow-2xl p-6 flex flex-col items-center text-center space-y-3">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                Stage {questionIndex + 1} / {totalQuestions} お題
              </span>
              <AppIconGraphic app={currentTarget.app} size="lg" />
              <div className="text-lg font-extrabold text-white leading-snug">
                {currentTarget.app.name}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
