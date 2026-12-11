import { ArrowLeft, BookOpen, Smartphone, Trophy } from "lucide-react";
import { APPS_CATALOG } from "../data/apps";
import type { AppItem } from "../types";
import {
  formatSec,
  PERSONA_OPTIONS,
  type PersonaSelection,
  STAGE_OPTIONS,
  type StageCount,
} from "../utils/gameLogic";
import { AppIconGraphic } from "./AppIconGraphic";

interface Props {
  titleStep: 1 | 2;
  stageCount: StageCount;
  selectedPersona: PersonaSelection;
  bestTimes: Record<StageCount, number | null>;
  unlockedCount: number;
  onSelectStageCount: (count: StageCount) => void;
  onSelectPersona: (persona: PersonaSelection) => void;
  onStepChange: (step: 1 | 2) => void;
  onStartGame: () => void;
  onOpenCollection: () => void;
}

export function TitleView({
  titleStep,
  stageCount,
  selectedPersona,
  bestTimes,
  unlockedCount,
  onSelectStageCount,
  onSelectPersona,
  onStepChange,
  onStartGame,
  onOpenCollection,
}: Props) {
  const currentBestTimeMs = bestTimes[stageCount];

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
    <main className="h-[100dvh] overflow-hidden flex items-center justify-center p-3 sm:p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950">
      <div className="w-full max-w-md rounded-3xl bg-slate-900/90 border border-white/10 shadow-2xl p-5 sm:p-6 space-y-4">
        <header className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-400/30">
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            早押しタイムアタック
          </span>
          {currentBestTimeMs !== null && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              Best({stageCount}戦): {formatSec(currentBestTimeMs)}
            </span>
          )}
        </header>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-center">
          アイコンどこだっけ！？
        </h1>

        <div
          aria-hidden="true"
          className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-slate-950/70 border border-white/10"
        >
          {previewApps.map((app) => (
            <div key={app.id} className="flex flex-col items-center gap-1">
              <AppIconGraphic app={app} size="sm" />
              <span className="text-[10px] text-slate-300 truncate max-w-full">{app.name}</span>
            </div>
          ))}
        </div>

        {titleStep === 1 ? (
          <>
            <div className="space-y-2" role="group" aria-label="難易度を選択">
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
                      aria-pressed={selected}
                      onClick={() => onSelectStageCount(opt.count)}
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
              onClick={() => onStepChange(2)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-300 hover:to-indigo-400 active:scale-[0.98] transition font-bold text-slate-950 text-base shadow-lg shadow-sky-500/25 cursor-pointer"
            >
              遊んでみる
            </button>

            <button
              type="button"
              onClick={onOpenCollection}
              className="w-full py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-sm font-bold text-slate-200 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-sky-400" aria-hidden="true" />
              アプリ図鑑
              <span className="px-2 py-0.5 rounded-full text-xs bg-sky-500/20 text-sky-300 tabular-nums">
                {unlockedCount} / {APPS_CATALOG.length}
              </span>
            </button>
          </>
        ) : (
          <>
            <div className="space-y-2" role="group" aria-label="誰のスマホで遊ぶか選択">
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
                      aria-pressed={active}
                      onClick={() => onSelectPersona(opt.id)}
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
              onClick={onStartGame}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 active:scale-[0.98] transition font-extrabold text-slate-950 text-base shadow-lg shadow-amber-500/25 cursor-pointer"
            >
              ゲーム開始！
            </button>

            <button
              type="button"
              onClick={() => onStepChange(1)}
              className="w-full py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center justify-center gap-1 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              難易度選択へ戻る
            </button>
          </>
        )}
      </div>
    </main>
  );
}
