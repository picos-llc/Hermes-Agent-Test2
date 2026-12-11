import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CollectionView } from "./components/CollectionView";
import { PlayView } from "./components/PlayView";
import { ResultView } from "./components/ResultView";
import { TitleView } from "./components/TitleView";
import { APPS_CATALOG } from "./data/apps";
import type { AppItem, GamePhase, PersonaType, QuestionResult } from "./types";
import {
  buildHomePages,
  formatSec,
  getPagesCount,
  getPersonaBadge,
  getRank,
  loadBestTime,
  loadCollection,
  PENALTY_MS,
  type PersonaSelection,
  pickTargets,
  PROMPT_MODAL_DURATION_MS,
  RANDOM_PERSONA_POOL,
  saveBestTime,
  saveCollection,
  type StageCount,
} from "./utils/gameLogic";
import { generateResultImageBlob } from "./utils/resultImage";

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
        saveCollection(next);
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
          saveBestTime(stageCount, totalWithPenalty);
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
  const unlockedCount = useMemo(
    () => APPS_CATALOG.filter((app) => (collection[app.id] ?? 0) > 0).length,
    [collection],
  );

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

  if (phase === "collection") {
    return (
      <CollectionView
        collection={collection}
        onBack={() => setPhase(collectionReturnPhase)}
      />
    );
  }

  if (phase === "title") {
    return (
      <TitleView
        titleStep={titleStep}
        stageCount={stageCount}
        selectedPersona={selectedPersona}
        bestTimes={bestTimes}
        unlockedCount={unlockedCount}
        onSelectStageCount={setStageCount}
        onSelectPersona={setSelectedPersona}
        onStepChange={setTitleStep}
        onStartGame={() => startNewSet(false, stageCount)}
        onOpenCollection={() => {
          setCollectionReturnPhase("title");
          setPhase("collection");
        }}
      />
    );
  }

  if (phase === "result") {
    return (
      <ResultView
        activePersona={activePersona}
        stageCount={stageCount}
        totalTimeMs={totalTimeMs}
        elapsedMs={elapsedMs}
        penaltyMs={penaltyMs}
        totalMistakes={totalMistakes}
        isNewBest={isNewBest}
        results={results}
        shareStatus={shareStatus}
        unlockedCount={unlockedCount}
        onCopyShare={handleCopyShare}
        onContinueSameLayout={() => startNewSet(true)}
        onShuffleNext={() => startNewSet(false)}
        onOpenCollection={() => {
          setCollectionReturnPhase("result");
          setPhase("collection");
        }}
        onReturnTitle={() => {
          setTitleStep(1);
          setPhase("title");
        }}
      />
    );
  }

  return (
    <PlayView
      pages={pages}
      pagesCount={pagesCount}
      currentPage={currentPage}
      questionIndex={questionIndex}
      totalQuestions={targets.length}
      currentTarget={currentTarget}
      activePersona={activePersona}
      totalTimeMs={totalTimeMs}
      penaltyMs={penaltyMs}
      shakeTrigger={shakeTrigger}
      feedback={feedback}
      isPromptModalOpen={isPromptModalOpen}
      scrollerRef={scrollerRef}
      onScroll={handleScroll}
      onScrollToPage={scrollToPage}
      onIconTap={handleIconTap}
    />
  );
}
