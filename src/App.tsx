import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
  Share2,
  Shuffle,
  Smartphone,
  Timer,
  Trophy,
} from "lucide-react";
import { AppIconGraphic } from "./components/AppIconGraphic";
import { CollectionView } from "./components/CollectionView";
import { APPS_CATALOG } from "./data/apps";
import type { AppCategory, AppItem, GamePhase, PersonaType, QuestionResult } from "./types";
import { generateResultImageBlob } from "./utils/resultImage";

const APPS_PER_PAGE = 20;
const PENALTY_MS = 1500;
const PROMPT_MODAL_DURATION_MS = 2000;
const COLLECTION_STORAGE_KEY = "app-icon-speed-tap-collection";

type PersonaSelection = "random" | PersonaType;

const PERSONA_OPTIONS: { id: PersonaSelection; label: string; badge: string }[] = [
  { id: "random", label: "おまかせ", badge: "🎲 誰のスマホ？" },
  { id: "gal", label: "ギャル", badge: "💅 ギャルのスマホ" },
  { id: "engineer", label: "エンジニア", badge: "💻 エンジニアのスマホ" },
  { id: "comedian", label: "お笑い芸人", badge: "🎤 芸人のスマホ" },
  { id: "senior", label: "高齢者", badge: "🍵 高齢者のスマホ" },
  { id: "general", label: "ごちゃ混ぜ", badge: "📱 オールジャンル" },
];

const PERSONA_PREFERRED_CATEGORIES: Record<PersonaType, AppCategory[]> = {
  gal: ["sns", "camera", "shopping", "food"],
  engineer: ["work", "utility", "game", "finance"],
  comedian: ["sns", "work", "game", "food"],
  senior: ["health", "utility", "camera", "shopping"],
  general: [],
};

const RANDOM_PERSONA_POOL: PersonaType[] = ["gal", "engineer", "comedian", "senior", "general"];

function getPersonaBadge(persona: PersonaType): string {
  return PERSONA_OPTIONS.find((p) => p.id === persona)?.badge ?? "📱 スマホ";
}

function loadCollection(): Record<string, number> {
  try {
    const raw = localStorage.getItem(COLLECTION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

type StageCount = 3 | 5 | 10;

const STAGE_OPTIONS: { count: StageCount; label: string; desc: string; pages: number }[] = [
  { count: 3, label: "サクッと", desc: "3戦 / 3P", pages: 3 },
  { count: 5, label: "ふつう", desc: "5戦 / 4P", pages: 4 },
  { count: 10, label: "やり込み", desc: "10戦 / 5P", pages: 5 },
];

function getPagesCount(stageCount: StageCount): number {
  return STAGE_OPTIONS.find((opt) => opt.count === stageCount)?.pages ?? 5;
}

function getBestStorageKey(stageCount: StageCount): string {
  return `app-icon-speed-tap-best-ms-${stageCount}`;
}

function loadBestTime(stageCount: StageCount): number | null {
  try {
    const saved = localStorage.getItem(getBestStorageKey(stageCount));
    return saved ? Number(saved) : null;
  } catch {
    return null;
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function prioritizeUncollected(items: AppItem[], collection: Record<string, number>): AppItem[] {
  const uncollected = shuffleArray(items.filter((a) => !(collection[a.id] > 0)));
  const collected = shuffleArray(items.filter((a) => (collection[a.id] ?? 0) > 0));
  return [...uncollected, ...collected];
}

function buildHomePages(
  persona: PersonaType,
  pagesCount: number,
  collection: Record<string, number>,
): AppItem[][] {
  const totalHomeApps = pagesCount * APPS_PER_PAGE;
  let selectedPool: AppItem[];

  if (persona === "general") {
    selectedPool = shuffleArray(prioritizeUncollected(APPS_CATALOG, collection).slice(0, totalHomeApps));
  } else {
    const personaApps = APPS_CATALOG.filter((a) => a.persona === persona);
    const preferredCats = new Set(PERSONA_PREFERRED_CATEGORIES[persona]);
    const preferredGeneral = prioritizeUncollected(
      APPS_CATALOG.filter((a) => (a.persona ?? "general") === "general" && preferredCats.has(a.category)),
      collection,
    );
    const others = prioritizeUncollected(
      APPS_CATALOG.filter((a) => a.persona !== persona && !preferredCats.has(a.category)),
      collection,
    );

    const combined = [...personaApps, ...preferredGeneral.slice(0, 45), ...others];
    selectedPool = shuffleArray(combined.slice(0, totalHomeApps));
  }

  return Array.from({ length: pagesCount }, (_, i) =>
    selectedPool.slice(i * APPS_PER_PAGE, (i + 1) * APPS_PER_PAGE),
  );
}

function pickTargets(
  pages: AppItem[][],
  stageCount: StageCount,
  collection: Record<string, number>,
  excludeIds: Set<string> = new Set(),
): { app: AppItem; pageIndex: number }[] {
  const pagesCount = pages.length;
  const pageIndicesBase = Array.from({ length: pagesCount }, (_, i) => i);
  const pageSlots: number[] = [];
  const rounds = Math.ceil(stageCount / pagesCount);
  for (let r = 0; r < rounds; r++) {
    pageSlots.push(...shuffleArray(pageIndicesBase));
  }
  const selectedPageIndices = pageSlots.slice(0, stageCount);

  const picked: { app: AppItem; pageIndex: number }[] = [];
  const usedIds = new Set(excludeIds);

  for (const pIdx of selectedPageIndices) {
    const pageApps = pages[pIdx];
    const freshUncollected = pageApps.filter((a) => !usedIds.has(a.id) && !(collection[a.id] > 0));
    const freshAny = pageApps.filter((a) => !usedIds.has(a.id));
    const fallbackUncollected = pageApps.filter(
      (a) => !picked.some((p) => p.app.id === a.id) && !(collection[a.id] > 0),
    );
    const fallbackAny = pageApps.filter((a) => !picked.some((p) => p.app.id === a.id));

    const pool =
      freshUncollected.length > 0
        ? freshUncollected
        : freshAny.length > 0
          ? freshAny
          : fallbackUncollected.length > 0
            ? fallbackUncollected
            : fallbackAny;

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    usedIds.add(chosen.id);
    picked.push({ app: chosen, pageIndex: pIdx });
  }
  return picked;
}

function formatSec(ms: number): string {
  return `${(ms / 1000).toFixed(2)}秒`;
}

function getRank(totalMs: number, stageCount: StageCount): { rank: string; label: string; color: string } {
  const avgMs = totalMs / stageCount;
  if (avgMs < 3500) {
    return { rank: "S", label: "ホーム画面の支配者", color: "text-amber-300" };
  }
  if (avgMs < 6000) {
    return { rank: "A", label: "爆速スワイパー", color: "text-sky-300" };
  }
  if (avgMs < 9500) {
    return { rank: "B", label: "まずまずの記憶力", color: "text-emerald-300" };
  }
  return { rank: "C", label: "アプリ入れすぎ人間", color: "text-rose-300" };
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>("title");
  const [titleStep, setTitleStep] = useState<1 | 2>(1);
  const [stageCount, setStageCount] = useState<StageCount>(3);
  const [selectedPersona, setSelectedPersona] = useState<PersonaSelection>("random");
  const [activePersona, setActivePersona] = useState<PersonaType>("general");
  const [pages, setPages] = useState<AppItem[][]>([]);
  const [targets, setTargets] = useState<{ app: AppItem; pageIndex: number }[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [penaltyMs, setPenaltyMs] = useState(0);
  const [questionMistakes, setQuestionMistakes] = useState(0);
  const [results, setResults] = useState<QuestionResult[]>([]);

  const [shakeTrigger, setShakeTrigger] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "hit" | "miss"; text: string } | null>(null);
  const [shareStatus, setShareStatus] = useState<"idle" | "copying" | "copied" | "downloaded">("idle");
  const [bestTimes, setBestTimes] = useState<Record<StageCount, number | null>>(() => ({
    3: loadBestTime(3),
    5: loadBestTime(5),
    10: loadBestTime(10),
  }));
  const [isNewBest, setIsNewBest] = useState(false);
  const [collection, setCollection] = useState<Record<string, number>>(() => loadCollection());
  const [collectionReturnPhase, setCollectionReturnPhase] = useState<"title" | "result">("title");

  const accumulatedMsRef = useRef<number>(0);
  const activeStartAtRef = useRef<number>(0);
  const questionStartAtRef = useRef<number>(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const currentTarget = targets[questionIndex];
  const currentBestTimeMs = bestTimes[stageCount];
  const pagesCount = pages.length > 0 ? pages.length : getPagesCount(stageCount);

  const scrollToPage = useCallback(
    (pageIdx: number, smooth = true) => {
      const clamped = Math.max(0, Math.min(pagesCount - 1, pageIdx));
      setCurrentPage(clamped);
      const el = scrollerRef.current;
      if (el) {
        el.scrollTo({
          left: clamped * el.clientWidth,
          behavior: smooth ? "smooth" : "instant",
        });
      }
    },
    [pagesCount],
  );

  const startNewSet = useCallback(
    (keepLayout = false, overrideStageCount?: StageCount) => {
      const activeStageCount = overrideStageCount ?? stageCount;
      const targetPagesCount = getPagesCount(activeStageCount);
      let nextPages = pages;
      if (!keepLayout || pages.length !== targetPagesCount) {
        const resolvedPersona: PersonaType =
          selectedPersona === "random"
            ? RANDOM_PERSONA_POOL[Math.floor(Math.random() * RANDOM_PERSONA_POOL.length)]
            : selectedPersona;
        setActivePersona(resolvedPersona);
        nextPages = buildHomePages(resolvedPersona, targetPagesCount, collection);
        setPages(nextPages);
      }

      const prevIds = new Set(targets.map((t) => t.app.id));
      const nextTargets = pickTargets(nextPages, activeStageCount, collection, keepLayout ? prevIds : new Set());

      accumulatedMsRef.current = 0;
      setTargets(nextTargets);
      setQuestionIndex(0);
      setResults([]);
      setPenaltyMs(0);
      setElapsedMs(0);
      setQuestionMistakes(0);
      setFeedback(null);
      setShareStatus("idle");
      setIsNewBest(false);
      setIsPromptModalOpen(true);
      setPhase("playing");

      requestAnimationFrame(() => {
        scrollToPage(0, false);
      });
    },
    [collection, pages, scrollToPage, selectedPersona, stageCount, targets],
  );

  // お題モーダル表示中はタイマー停止し、2秒後に自動で閉じてタイマースタート
  useEffect(() => {
    if (phase !== "playing" || !isPromptModalOpen) return;

    const timer = window.setTimeout(() => {
      const now = performance.now();
      activeStartAtRef.current = now;
      questionStartAtRef.current = now;
      setIsPromptModalOpen(false);
    }, PROMPT_MODAL_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [phase, isPromptModalOpen, questionIndex]);

  // 経過タイマー更新（モーダル表示中は止める）
  useEffect(() => {
    if (phase !== "playing" || isPromptModalOpen) return;
    let rafId = 0;
    const tick = () => {
      setElapsedMs(accumulatedMsRef.current + (performance.now() - activeStartAtRef.current));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, isPromptModalOpen]);

  // PC向けキーボード左右キーでページ送り
  useEffect(() => {
    if (phase !== "playing" || isPromptModalOpen) return;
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
  }, [currentPage, isPromptModalOpen, phase, scrollToPage]);

  // スクロール位置から現在ページを同期
  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== currentPage && idx >= 0 && idx < pagesCount) {
      setCurrentPage(idx);
    }
  }, [currentPage, pagesCount]);

  const handleIconTap = (tapped: AppItem) => {
    if (phase !== "playing" || isPromptModalOpen || !currentTarget) return;

    if (tapped.id === currentTarget.app.id) {
      const now = performance.now();
      const qTime = now - questionStartAtRef.current;
      accumulatedMsRef.current += qTime;

      setCollection((prev) => {
        const next = { ...prev, [tapped.id]: (prev[tapped.id] ?? 0) + 1 };
        try {
          localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });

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

      if (questionIndex + 1 >= targets.length) {
        const finalElapsed = accumulatedMsRef.current;
        const totalWithPenalty = finalElapsed + penaltyMs;
        setElapsedMs(finalElapsed);
        setPhase("result");

        const prevBest = bestTimes[stageCount];
        if (prevBest === null || totalWithPenalty < prevBest) {
          setBestTimes((prev) => ({ ...prev, [stageCount]: totalWithPenalty }));
          setIsNewBest(true);
          try {
            localStorage.setItem(getBestStorageKey(stageCount), String(Math.round(totalWithPenalty)));
          } catch {
            // ignore storage errors
          }
        }
      } else {
        setElapsedMs(accumulatedMsRef.current);
        setQuestionIndex((prev) => prev + 1);
        setQuestionMistakes(0);
        setFeedback(null);
        setIsPromptModalOpen(true);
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
  const rankInfo = useMemo(() => getRank(totalTimeMs, stageCount), [totalTimeMs, stageCount]);

  const handleCopyShare = async () => {
    if (shareStatus === "copying") return;
    setShareStatus("copying");

    const buildBlob = () =>
      generateResultImageBlob({
        personaBadge: getPersonaBadge(activePersona),
        stageCount,
        totalTimeText: formatSec(totalTimeMs),
        elapsedText: formatSec(elapsedMs),
        penaltyText: formatSec(penaltyMs),
        mistakes: totalMistakes,
        rank: rankInfo.rank,
        rankLabel: rankInfo.label,
        results,
      });

    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        // Safari のユーザージェスチャー制限対策として Promise<Blob> を直接渡す
        await navigator.clipboard.write([
          new ClipboardItem({
            "image/png": buildBlob(),
          }),
        ]);
        setShareStatus("copied");
        setTimeout(() => setShareStatus("idle"), 2200);
        return;
      }
    } catch {
      // Clipboard API 非対応・拒否時は画像ダウンロードへフォールバック
    }

    try {
      const blob = await buildBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `app-icon-result-${stageCount}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setShareStatus("downloaded");
      setTimeout(() => setShareStatus("idle"), 2200);
    } catch {
      setShareStatus("idle");
    }
  };

  const unlockedCount = useMemo(
    () => APPS_CATALOG.filter((app) => (collection[app.id] ?? 0) > 0).length,
    [collection],
  );

  // ==========================================
  // コレクション（アプリ図鑑）画面
  // ==========================================
  if (phase === "collection") {
    return (
      <CollectionView
        collection={collection}
        onBack={() => setPhase(collectionReturnPhase)}
      />
    );
  }

  // ==========================================
  // タイトル画面（2段階・スクロールなし）
  // ==========================================
  if (phase === "title") {
    const previewApps =
      selectedPersona === "random"
        ? [
            APPS_CATALOG.find((a) => a.id === "gal-01"),
            APPS_CATALOG.find((a) => a.id === "eng-01"),
            APPS_CATALOG.find((a) => a.id === "cmd-01"),
            APPS_CATALOG.find((a) => a.id === "snr-01"),
          ].filter((a): a is AppItem => Boolean(a))
        : APPS_CATALOG.filter((a) => (a.persona ?? "general") === selectedPersona).slice(0, 4);

    return (
      <div className="h-[100dvh] overflow-hidden flex items-center justify-center p-3 sm:p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950">
        <div className="w-full max-w-md rounded-3xl bg-slate-900/90 border border-white/10 shadow-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-400/30">
              <Smartphone className="w-3.5 h-3.5" />
              早押しタイムアタック
            </span>
            {currentBestTimeMs !== null && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                <Trophy className="w-3.5 h-3.5" />
                Best({stageCount}戦): {formatSec(currentBestTimeMs)}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-center">
            アイコンどこだっけ！？
          </h1>

          <div className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-slate-950/70 border border-white/10">
            {previewApps.map((app) => (
              <div key={app.id} className="flex flex-col items-center gap-1">
                <AppIconGraphic app={app} size="sm" />
                <span className="text-[10px] text-slate-300 truncate max-w-full">{app.name}</span>
              </div>
            ))}
          </div>

          {titleStep === 1 ? (
            <>
              {/* Step 1: 難易度選択＆遊んでみる */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
                  難易度を選択
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {STAGE_OPTIONS.map((opt) => {
                    const selected = stageCount === opt.count;
                    const best = bestTimes[opt.count];
                    return (
                      <button
                        key={opt.count}
                        type="button"
                        onClick={() => setStageCount(opt.count)}
                        className={`rounded-2xl p-2.5 border text-center transition cursor-pointer ${
                          selected
                            ? "bg-sky-500/20 border-sky-400 text-white shadow-md shadow-sky-500/15"
                            : "bg-slate-950/50 border-white/10 text-slate-300 hover:bg-white/5"
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-sky-300">{opt.label}</div>
                        <div className="text-sm font-extrabold mt-0.5">{opt.desc}</div>
                        <div className="text-[10px] text-slate-400 mt-1 tabular-nums">
                          {best !== null ? `Best ${formatSec(best)}` : "未挑戦"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTitleStep(2)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-300 hover:to-indigo-400 active:scale-[0.98] transition font-bold text-slate-950 text-base shadow-lg shadow-sky-500/25 cursor-pointer"
              >
                遊んでみる
              </button>

              <button
                type="button"
                onClick={() => {
                  setCollectionReturnPhase("title");
                  setPhase("collection");
                }}
                className="w-full py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-sm font-bold text-slate-200 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-sky-400" />
                アプリ図鑑
                <span className="px-2 py-0.5 rounded-full text-xs bg-sky-500/20 text-sky-300 tabular-nums">
                  {unlockedCount} / {APPS_CATALOG.length}
                </span>
              </button>
            </>
          ) : (
            <>
              {/* Step 2: 誰のスマホ選択＆ゲーム開始 */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
                  誰のスマホで遊ぶ？
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {PERSONA_OPTIONS.map((opt) => {
                    const active = selectedPersona === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedPersona(opt.id)}
                        className={`rounded-xl px-2 py-2.5 border text-center transition cursor-pointer ${
                          active
                            ? "bg-amber-400/20 border-amber-400 text-white shadow-sm"
                            : "bg-slate-950/50 border-white/10 text-slate-300 hover:bg-white/5"
                        }`}
                      >
                        <div className="text-xs font-bold truncate">
                          {opt.badge.split(" ")[0]} {opt.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => startNewSet(false, stageCount)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 active:scale-[0.98] transition font-extrabold text-slate-950 text-base shadow-lg shadow-amber-500/25 cursor-pointer"
              >
                ゲーム開始！
              </button>

              <button
                type="button"
                onClick={() => setTitleStep(1)}
                className="w-full py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                難易度選択へ戻る
              </button>
            </>
          )}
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
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {getPersonaBadge(activePersona)} / {stageCount}ステージクリア！
            </p>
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
            {results.map((r, idx) => (
              <div
                key={`${r.app.id}-${idx}`}
                className="flex items-start gap-3 p-3 rounded-2xl bg-slate-950/70 border border-white/10"
              >
                <AppIconGraphic app={r.app} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white truncate">
                      {idx + 1}. {r.app.fullName}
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
              disabled={shareStatus === "copying"}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {shareStatus === "copied" || shareStatus === "downloaded" ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
              {shareStatus === "copying"
                ? "画像を生成中..."
                : shareStatus === "copied"
                  ? "結果画像をコピーしました！"
                  : shareStatus === "downloaded"
                    ? "結果画像を保存しました！"
                    : "結果を画像でコピー"}
              {shareStatus === "idle" && <Copy className="w-3.5 h-3.5 text-slate-400" />}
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

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCollectionReturnPhase("result");
                  setPhase("collection");
                }}
                className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-sky-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                図鑑 ({unlockedCount}/{APPS_CATALOG.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitleStep(1);
                  setPhase("title");
                }}
                className="py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
              >
                タイトルへ戻る
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // プレイ画面（100dvh収容・縦スクロールなし）
  // ==========================================
  return (
    <div className="h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center sm:py-3 sm:px-3 bg-gradient-to-b from-slate-950 via-indigo-950/80 to-slate-950 select-none">
      {/* スマホフレームコンテナ */}
      <div
        className={`relative w-full max-w-[430px] h-full sm:max-h-[820px] flex flex-col sm:rounded-[28px] bg-slate-900/80 sm:border border-white/15 shadow-2xl overflow-hidden backdrop-blur-md ${
          shakeTrigger ? "animate-shake" : ""
        }`}
      >
        {/* ステータスバー & タイマー */}
        <div className="px-3.5 py-2 flex items-center justify-between border-b border-white/10 bg-slate-950/70 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-500 text-slate-950 shrink-0">
              {questionIndex + 1} / {targets.length}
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
              <Timer className="w-3.5 h-3.5 text-sky-400" />
              {(totalTimeMs / 1000).toFixed(2)}s
            </span>
          </div>
        </div>

        {/* スリムなお題バー（アイコン＋タイトルのみ） */}
        {currentTarget && (
          <div className="px-3 py-1.5 bg-slate-950/50 border-b border-white/10 flex items-center gap-2.5 relative shrink-0">
            <AppIconGraphic app={currentTarget.app} size="sm" />
            <span className="text-sm font-extrabold text-white truncate flex-1">
              {currentTarget.app.fullName}
            </span>
            <span className="text-[11px] font-semibold text-slate-400 shrink-0 tabular-nums">
              P.{currentPage + 1}/{pagesCount}
            </span>

            {feedback && (
              <div className="absolute inset-x-3 inset-y-1 rounded-lg bg-rose-500 text-white flex items-center justify-center text-xs font-extrabold shadow-lg">
                {feedback.text}
              </div>
            )}
          </div>
        )}

        {/* 横スワイプ ホーム画面（縦スクロールなし） */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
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
                  onClick={() => handleIconTap(app)}
                  className="h-full flex flex-col items-center justify-center gap-0.5 active:scale-90 transition-transform cursor-pointer focus:outline-none"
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
        <div className="px-4 py-2 bg-slate-950/80 border-t border-white/10 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => scrollToPage(currentPage - 1)}
            disabled={currentPage === 0}
            aria-label="前のページ"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed text-white transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: pagesCount }, (_, idx) => (
              <button
                key={`dot-${idx}`}
                type="button"
                onClick={() => scrollToPage(idx)}
                aria-label={`${idx + 1}ページ目へ`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentPage ? "w-5 bg-sky-400" : "w-2 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToPage(currentPage + 1)}
            disabled={currentPage === pagesCount - 1}
            aria-label="次のページ"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed text-white transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* 2秒お題モーダル（表示中は時計停止） */}
        {isPromptModalOpen && currentTarget && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-slate-950/85 backdrop-blur-sm">
            <div className="w-full max-w-[280px] rounded-3xl bg-slate-900 border-2 border-amber-400/80 shadow-2xl p-6 flex flex-col items-center text-center space-y-3">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                Stage {questionIndex + 1} / {targets.length} お題
              </span>
              <AppIconGraphic app={currentTarget.app} size="lg" />
              <div className="text-lg font-extrabold text-white leading-snug">
                {currentTarget.app.fullName}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
