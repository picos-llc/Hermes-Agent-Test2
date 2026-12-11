import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Lock, Sparkles, X } from "lucide-react";
import { APPS_CATALOG } from "../data/apps";
import type { AppCategory, AppItem, PersonaType } from "../types";
import { AppIconGraphic } from "./AppIconGraphic";

interface Props {
  collection: Record<string, number>;
  onBack: () => void;
}

const PERSONA_LABELS: { id: "all" | PersonaType; label: string }[] = [
  { id: "all", label: "全員" },
  { id: "gal", label: "💅 ギャル" },
  { id: "engineer", label: "💻 エンジニア" },
  { id: "comedian", label: "🎤 芸人" },
  { id: "senior", label: "🍵 高齢者" },
  { id: "general", label: "📱 定番" },
];

const CATEGORY_LABELS: { id: "all" | AppCategory; label: string }[] = [
  { id: "all", label: "すべて" },
  { id: "sns", label: "SNS" },
  { id: "finance", label: "決済・金融" },
  { id: "food", label: "食事" },
  { id: "health", label: "健康" },
  { id: "game", label: "ゲーム" },
  { id: "work", label: "仕事・AI" },
  { id: "camera", label: "カメラ" },
  { id: "utility", label: "謎ツール" },
  { id: "travel", label: "交通・地図" },
  { id: "shopping", label: "通販" },
];

export function CollectionView({ collection, onBack }: Props) {
  const [selectedPersona, setSelectedPersona] = useState<"all" | PersonaType>("all");
  const [selectedCategory, setSelectedCategory] = useState<"all" | AppCategory>("all");
  const [onlyUnlocked, setOnlyUnlocked] = useState(false);
  const [detailApp, setDetailApp] = useState<AppItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const dialogTitleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (detailApp) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [detailApp]);

  // Safari 等 `closedby` 非対応ブラウザ向けのライトディスミス・フォールバック
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const unlockedCount = useMemo(
    () => APPS_CATALOG.filter((app) => (collection[app.id] ?? 0) > 0).length,
    [collection],
  );

  const filteredApps = useMemo(() => {
    return APPS_CATALOG.filter((app) => {
      const appPersona = app.persona ?? "general";
      if (selectedPersona !== "all" && appPersona !== selectedPersona) return false;
      if (selectedCategory !== "all" && app.category !== selectedCategory) return false;
      if (onlyUnlocked && !(collection[app.id] > 0)) return false;
      return true;
    });
  }, [collection, onlyUnlocked, selectedCategory, selectedPersona]);

  const progressPct = Math.round((unlockedCount / APPS_CATALOG.length) * 100);
  const categoryLabelMap = useMemo(
    () => Object.fromEntries(CATEGORY_LABELS.map((c) => [c.id, c.label])),
    [],
  );
  const personaLabelMap = useMemo(
    () => Object.fromEntries(PERSONA_LABELS.map((p) => [p.id, p.label])),
    [],
  );

  return (
    <div className="min-h-screen flex flex-col items-center p-3 sm:p-4 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950">
      <div className="w-full max-w-md flex-1 flex flex-col rounded-3xl bg-slate-900/90 border border-white/10 shadow-2xl overflow-hidden">
        {/* ヘッダー */}
        <div className="px-4 py-3.5 border-b border-white/10 bg-slate-950/70 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            戻る
          </button>
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-white">
            <BookOpen className="w-4 h-4 text-sky-400" />
            アプリ図鑑
          </div>
          <span className="text-xs font-extrabold text-amber-300 tabular-nums">
            {unlockedCount} / {APPS_CATALOG.length}
          </span>
        </div>

        {/* 達成率バー＆フィルター */}
        <div className="px-4 py-3 space-y-3 border-b border-white/10 bg-slate-950/40">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-semibold">コンプリート率</span>
              <span className="text-sky-300 font-bold tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {PERSONA_LABELS.map((p) => {
              const active = selectedPersona === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPersona(p.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                    active
                      ? "bg-amber-400 text-slate-950"
                      : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {CATEGORY_LABELS.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                    active
                      ? "bg-sky-500 text-slate-950"
                      : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              {filteredApps.length}件表示中（発見済みタップで詳細）
            </span>
            <button
              type="button"
              onClick={() => setOnlyUnlocked((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                onlyUnlocked
                  ? "bg-amber-400/20 border-amber-400/40 text-amber-300"
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              {onlyUnlocked ? "発見済みのみ表示中" : "すべて表示中"}
            </button>
          </div>
        </div>

        {/* アイコングリッド */}
        <div className="flex-1 overflow-y-auto p-3.5">
          {filteredApps.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center text-slate-400 text-xs space-y-2">
              <Sparkles className="w-6 h-6 text-slate-500" />
              <p>この条件で発見済みのアプリはまだありません。</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {filteredApps.map((app) => {
                const count = collection[app.id] ?? 0;
                const unlocked = count > 0;

                if (!unlocked) {
                  return (
                    <div
                      key={app.id}
                      className="flex flex-col items-center gap-1 opacity-55"
                      title="未発見"
                    >
                      <div className="w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-[14px] bg-slate-800/90 border border-white/10 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-slate-500" />
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium truncate w-full text-center">
                        ？？？
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setDetailApp(app)}
                    className="relative flex flex-col items-center gap-1 group active:scale-95 transition-transform cursor-pointer focus:outline-none"
                  >
                    <AppIconGraphic app={app} size="md" />
                    <span className="absolute -bottom-0.5 right-0.5 px-1.5 py-0.2 rounded-full bg-slate-950/90 border border-white/20 text-[9px] font-bold text-sky-300 tabular-nums">
                      ×{count}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-slate-100 font-medium truncate w-full text-center">
                      {app.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* アプリ詳細ネイティブモーダル (<dialog>) */}
      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        {...({ closedby: "any" } as Record<string, string>)}
        onClose={() => {
          if (dialogRef.current) {
            dialogRef.current.returnValue = "";
          }
          setDetailApp(null);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-slate-900 border border-white/15 shadow-2xl p-6 text-slate-50"
      >
        {detailApp && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {personaLabelMap[detailApp.persona ?? "general"] ?? "📱 定番"}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  {categoryLabelMap[detailApp.category] ?? detailApp.category}
                </span>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="閉じる"
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            </div>

            <div className="flex flex-col items-center text-center space-y-3">
              <AppIconGraphic app={detailApp} size="lg" />
              <div>
                <h1 id={dialogTitleId} className="text-lg font-extrabold text-white">
                  {detailApp.name}
                </h1>
                {detailApp.fullName !== detailApp.name && (
                  <p className="text-xs font-medium text-sky-300 mt-0.5">{detailApp.fullName}</p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  発見回数：{collection[detailApp.id] ?? 0}回
                </p>
              </div>
              <p className="w-full text-sm text-slate-200 bg-slate-950/70 border border-white/10 rounded-2xl p-3.5 leading-relaxed">
                {detailApp.tsukkomi}
              </p>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
