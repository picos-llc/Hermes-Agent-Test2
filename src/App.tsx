import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
  Share2,
  Shuffle,
  Smartphone,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { AppIconGraphic } from "./components/AppIconGraphic";
import { APPS_CATALOG } from "./data/apps";
import type { AppItem, GamePhase, QuestionResult } from "./types";

const PAGES_COUNT = 5;
const APPS_PER_PAGE = 20;
const QUESTIONS_PER_SET = 3;
const PENALTY_MS = 1500;
const BEST_TIME_STORAGE_KEY = "app-icon-speed-tap-best-ms";

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickTargets(pages: AppItem[][], excludeIds: Set<string> = new Set()): { app: AppItem; pageIndex: number }[] {
  // なるべく異なるページから3問選出する
  const pageIndices = shuffleArray([0, 1, 2, 3, 4]).slice(0, QUESTIONS_PER_SET);
  const picked: { app: AppItem; pageIndex: number }[] = [];
  const usedIds = new Set(excludeIds);

  for (const pIdx of pageIndices) {
    const candidates = pages[pIdx].filter((a) => !usedIds.has(a.id));
    const pool = candidates.length > 0 ? candidates : pages[pIdx];
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    usedIds.add(chosen.id);
    picked.push({ app: chosen, pageIndex: pIdx });
  }
  return picked;
}

function formatSec(ms: number): string {
  return `${(ms / 1000).toFixed(2)}秒`;
}

function getRank(totalMs: number): { rank: string; label: string; color: string } {
  if (totalMs < 10000) {
    return { rank: "S", label: "ホーム画面の支配者", color: "text-amber-300" };
  }
  if (totalMs < 18000) {
    return { rank: "A", label: "爆速スワイパー", color: "text-sky-300" };
  }
  if (totalMs < 28000) {
    return { rank: "B", label: "まずまずの記憶力", color: "text-emerald-300" };
  }
  return { rank: "C", label: "アプリ入れすぎ人間", color: "text-rose-300" };
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>("title");
  const [pages, setPages] = useState<AppItem[][]>([]);
  const [targets, setTargets] = useState<{ app: AppItem; pageIndex: number }[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [penaltyMs, setPenaltyMs] = useState(0);
  const [questionMistakes, setQuestionMistakes] = useState(0);
  const [results, setResults] = useState<QuestionResult[]>([]);

  const [shakeTrigger, setShakeTrigger] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "hit" | "miss"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [bestTimeMs, setBestTimeMs] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(BEST_TIME_STORAGE_KEY);
      return saved ? Number(saved) : null;
    } catch {
      return null;
    }
  });
  const [isNewBest, setIsNewBest] = useState(false);

  const setStartAtRef = useRef<number>(0);
  const questionStartAtRef = useRef<number>(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const currentTarget = targets[questionIndex];

  const scrollToPage = useCallback((pageIdx: number, smooth = true) => {
    const clamped = Math.max(0, Math.min(PAGES_COUNT - 1, pageIdx));
    setCurrentPage(clamped);
    const el = scrollerRef.current;
    if (el) {
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: smooth ? "smooth" : "instant",
      });
    }
  }, []);

  const startNewSet = useCallback((keepLayout = false) => {
    let nextPages = pages;
    if (!keepLayout || pages.length === 0) {
      const shuffled = shuffleArray(APPS_CATALOG);
      nextPages = Array.from({ length: PAGES_COUNT }, (_, i) =>
        shuffled.slice(i * APPS_PER_PAGE, (i + 1) * APPS_PER_PAGE),
      );
      setPages(nextPages);
    }

    const prevIds = new Set(targets.map((t) => t.app.id));
    const nextTargets = pickTargets(nextPages, keepLayout ? prevIds : new Set());

    setTargets(nextTargets);
    setQuestionIndex(0);
    setResults([]);
    setPenaltyMs(0);
    setElapsedMs(0);
    setQuestionMistakes(0);
    setFeedback(null);
    setCopied(false);
    setIsNewBest(false);
    setPhase("playing");

    const now = performance.now();
    setStartAtRef.current = now;
    questionStartAtRef.current = now;

    requestAnimationFrame(() => {
      scrollToPage(0, false);
    });
  }, [pages, scrollToPage, targets]);

  // 経過タイマー更新
  useEffect(() => {
    if (phase !== "playing") return;
    let rafId = 0;
    const tick = () => {
      setElapsedMs(performance.now() - setStartAtRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  // PC向けキーボード左右キーでページ送り
  useEffect(() => {
    if (phase !== "playing") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToPage(currentPage - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToPage(currentPage + 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentPage, phase, scrollToPage]);

  // スクロール位置から現在ページを同期
  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== currentPage && idx >= 0 && idx < PAGES_COUNT) {
      setCurrentPage(idx);
    }
  }, [currentPage]);

  const handleIconTap = (tapped: AppItem) => {
    if (phase !== "playing" || !currentTarget) return;

    if (tapped.id === currentTarget.app.id) {
      const now = performance.now();
      const qTime = now - questionStartAtRef.current;
      const nextResults: QuestionResult[] = [
        ...results,
        {
          app: currentTarget.app,
          pageIndex: currentTarget.pageIndex,
          timeMs: qTime,
          mistakes: questionMistakes,
        },
      ];
      setResults(nextResults);

      if (questionIndex + 1 >= QUESTIONS_PER_SET) {
        const finalElapsed = now - setStartAtRef.current;
        const totalWithPenalty = finalElapsed + penaltyMs;
        setElapsedMs(finalElapsed);
        setPhase("result");

        if (bestTimeMs === null || totalWithPenalty < bestTimeMs) {
          setBestTimeMs(totalWithPenalty);
          setIsNewBest(true);
          try {
            localStorage.setItem(BEST_TIME_STORAGE_KEY, String(Math.round(totalWithPenalty)));
          } catch {
            // ignore storage errors
          }
        }
      } else {
        setFeedback({ type: "hit", text: `正解！ (${formatSec(qTime)})` });
        setTimeout(() => setFeedback(null), 700);
        setQuestionIndex((prev) => prev + 1);
        setQuestionMistakes(0);
        questionStartAtRef.current = now;
      }
    } else {
      setPenaltyMs((prev) => prev + PENALTY_MS);
      setQuestionMistakes((prev) => prev + 1);
      setShakeTrigger(true);
      setFeedback({ type: "miss", text: `ちがう！ +${(PENALTY_MS / 1000).toFixed(1)}秒` });
      setTimeout(() => setShakeTrigger(false), 350);
      setTimeout(() => setFeedback(null), 850);
    }
  };

  const totalTimeMs = elapsedMs + penaltyMs;
  const totalMistakes = useMemo(() => results.reduce((sum, r) => sum + r.mistakes, 0), [results]);
  const rankInfo = useMemo(() => getRank(totalTimeMs), [totalTimeMs]);

  const handleCopyShare = async () => {
    const lines = [
      `📱 アイコンどこだっけ！？ 結果`,
      `⏱ 記録: ${formatSec(totalTimeMs)}（ランク ${rankInfo.rank} / お手つき ${totalMistakes}回）`,
      ...results.map((r, i) => `Q${i + 1}: ${r.app.fullName} (P.${r.pageIndex + 1} / ${formatSec(r.timeMs)})`),
      `https://picos-llc.github.io/Hermes-Agent-Test2/`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  // ==========================================
  // タイトル画面
  // ==========================================
  if (phase === "title") {
    const previewApps = APPS_CATALOG.slice(0, 8);
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950">
        <div className="w-full max-w-md rounded-3xl bg-slate-900/90 border border-white/10 shadow-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-400/30">
              <Smartphone className="w-3.5 h-3.5" />
              早押し＆位置記憶ゲーム
            </span>
            {bestTimeMs !== null && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                <Trophy className="w-3.5 h-3.5" />
                Best: {formatSec(bestTimeMs)}
              </span>
            )}
          </div>

          <div className="space-y-2 text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              アイコンどこだっけ！？
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              5ページ・計100個のクセ強アプリアイコンがびっしり並んだスマホ画面から、お題のアプリを3問連続で早押し！
            </p>
          </div>

          <div className="grid grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-white/10">
            {previewApps.map((app) => (
              <div key={app.id} className="flex flex-col items-center gap-1">
                <AppIconGraphic app={app} size="sm" />
                <span className="text-[10px] text-slate-300 truncate max-w-full">{app.name}</span>
              </div>
            ))}
          </div>

          <ul className="space-y-2 text-xs sm:text-sm text-slate-300 bg-white/5 rounded-2xl p-4 border border-white/10">
            <li className="flex items-start gap-2">
              <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">3問1セット・配置固定：</strong>
                探しながら他のアイコンの場所も覚えておくと2問目以降が爆速に！
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">操作方法：</strong>
                左右スワイプ（PCは矢印ボタン / キー）で5ページを切り替え。お手つきは{" "}
                <strong className="text-rose-400">+1.5秒</strong> ペナルティ！
              </span>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => startNewSet(false)}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-300 hover:to-indigo-400 active:scale-[0.98] transition font-bold text-slate-950 text-base shadow-lg shadow-sky-500/25 cursor-pointer"
          >
            ゲームスタート！
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // リザルト画面
  // ==========================================
  if (phase === "result") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950">
        <div className="w-full max-w-md rounded-3xl bg-slate-900/95 border border-white/10 shadow-2xl p-6 space-y-5">
          <div className="text-center space-y-1">
            {isNewBest && (
              <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40 mb-1">
                🎉 NEW RECORD!
              </span>
            )}
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">3問クリア！</p>
            <div className="flex items-baseline justify-center gap-3">
              <span className="text-4xl font-black text-white tabular-nums">{formatSec(totalTimeMs)}</span>
              <span className={`text-3xl font-black ${rankInfo.color}`}>ランク {rankInfo.rank}</span>
            </div>
            <p className="text-sm font-medium text-slate-300">{rankInfo.label}</p>
            <p className="text-xs text-slate-400">
              実測 {formatSec(elapsedMs)} ＋ ペナルティ {formatSec(penaltyMs)}（お手つき {totalMistakes}回）
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">今回のお題＆ツッコミ図鑑</h2>
            {results.map((r, idx) => (
              <div
                key={r.app.id}
                className="flex items-start gap-3 p-3 rounded-2xl bg-slate-950/70 border border-white/10"
              >
                <AppIconGraphic app={r.app} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white truncate">
                      Q{idx + 1}. {r.app.fullName}
                    </span>
                    <span className="text-xs font-semibold text-sky-300 shrink-0 tabular-nums">
                      P.{r.pageIndex + 1} / {formatSec(r.timeMs)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{r.app.tsukkomi}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopyShare}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              {copied ? "結果をコピーしました！" : "結果をコピーしてシェア"}
              {!copied && <Copy className="w-3.5 h-3.5 text-slate-400" />}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => startNewSet(true)}
                className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-sky-400" />
                同じ配置で続行
              </button>
              <button
                type="button"
                onClick={() => startNewSet(false)}
                className="py-3 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-300 hover:to-indigo-400 text-xs sm:text-sm font-bold text-slate-950 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                シャッフルして次へ
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // プレイ画面
  // ==========================================
  return (
    <div className="min-h-screen flex flex-col items-center justify-between py-2 px-2 sm:py-4 bg-gradient-to-b from-slate-950 via-indigo-950/80 to-slate-950 select-none">
      {/* スマホフレームコンテナ */}
      <div
        className={`w-full max-w-[430px] flex-1 flex flex-col rounded-[28px] bg-slate-900/80 border border-white/15 shadow-2xl overflow-hidden backdrop-blur-md ${
          shakeTrigger ? "animate-shake" : ""
        }`}
      >
        {/* ステータスバー & タイマー */}
        <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-white/10 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-500 text-slate-950">
              Q{questionIndex + 1} / {QUESTIONS_PER_SET}
            </span>
            <span className="text-xs font-semibold text-slate-300">
              Page {currentPage + 1}/{PAGES_COUNT}
            </span>
          </div>

          <div className="flex items-center gap-2 tabular-nums">
            {penaltyMs > 0 && (
              <span className="text-xs font-bold text-rose-400">+{(penaltyMs / 1000).toFixed(1)}s</span>
            )}
            <span className="inline-flex items-center gap-1 text-sm font-extrabold text-white">
              <Timer className="w-4 h-4 text-sky-400" />
              {(totalTimeMs / 1000).toFixed(2)}s
            </span>
          </div>
        </div>

        {/* お題ターゲットカード */}
        {currentTarget && (
          <div className="px-3 py-2.5 bg-gradient-to-r from-sky-500/15 via-indigo-500/15 to-purple-500/15 border-b border-white/10 relative">
            <div className="flex items-center gap-3">
              <AppIconGraphic app={currentTarget.app} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                    探せ！
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-white truncate">
                    {currentTarget.app.fullName}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">{currentTarget.app.tsukkomi}</p>
              </div>
            </div>

            {feedback && (
              <div
                className={`absolute inset-x-3 bottom-1.5 py-1 px-3 rounded-lg text-center text-xs font-extrabold shadow-lg ${
                  feedback.type === "hit"
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-rose-500 text-white"
                }`}
              >
                {feedback.text}
              </div>
            )}
          </div>
        )}

        {/* 5ページ横スワイプ ホーム画面 */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="flex-1 flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
        >
          {pages.map((pageApps, pIdx) => (
            <div
              key={`page-${pIdx}`}
              className="w-full shrink-0 snap-center px-3 py-3 grid grid-cols-4 grid-rows-5 gap-x-2 gap-y-2.5 content-start"
            >
              {pageApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleIconTap(app)}
                  className="flex flex-col items-center gap-1 group active:scale-90 transition-transform cursor-pointer focus:outline-none"
                >
                  <AppIconGraphic app={app} size="md" />
                  <span className="text-[10px] sm:text-[11px] leading-tight text-slate-100 font-medium truncate w-full text-center drop-shadow">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* ページインジケーター＆左右ナビゲーション */}
        <div className="px-4 py-2.5 bg-slate-950/75 border-t border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollToPage(currentPage - 1)}
            disabled={currentPage === 0}
            aria-label="前のページ"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed text-white transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: PAGES_COUNT }, (_, idx) => (
              <button
                key={`dot-${idx}`}
                type="button"
                onClick={() => scrollToPage(idx)}
                aria-label={`${idx + 1}ページ目へ`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === currentPage ? "w-6 bg-sky-400" : "w-2.5 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToPage(currentPage + 1)}
            disabled={currentPage === PAGES_COUNT - 1}
            aria-label="次のページ"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed text-white transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
