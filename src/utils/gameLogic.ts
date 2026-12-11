import { APPS_CATALOG } from "../data/apps";
import type { AppCategory, AppItem, PersonaType } from "../types";

export const APPS_PER_PAGE = 20;
export const PENALTY_MS = 1500;
export const PROMPT_MODAL_DURATION_MS = 2000;
const COLLECTION_STORAGE_KEY = "app-icon-speed-tap-collection";

export type StageCount = 3 | 5 | 10;
export type PersonaSelection = "random" | PersonaType;

export const PERSONA_OPTIONS: { id: PersonaSelection; label: string; badge: string }[] = [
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

export const RANDOM_PERSONA_POOL: PersonaType[] = ["gal", "engineer", "comedian", "senior", "general"];

export const STAGE_OPTIONS: { count: StageCount; label: string; desc: string; pages: number }[] = [
  { count: 3, label: "サクッと", desc: "3戦 / 3P", pages: 3 },
  { count: 5, label: "ふつう", desc: "5戦 / 4P", pages: 4 },
  { count: 10, label: "やり込み", desc: "10戦 / 5P", pages: 5 },
];

export function getPersonaBadge(persona: PersonaType): string {
  return PERSONA_OPTIONS.find((p) => p.id === persona)?.badge ?? "📱 スマホ";
}

export function getPagesCount(stageCount: StageCount): number {
  return STAGE_OPTIONS.find((opt) => opt.count === stageCount)?.pages ?? 5;
}

function getBestStorageKey(stageCount: StageCount): string {
  return `app-icon-speed-tap-best-ms-${stageCount}`;
}

export function loadBestTime(stageCount: StageCount): number | null {
  try {
    const saved = localStorage.getItem(getBestStorageKey(stageCount));
    return saved ? Number(saved) : null;
  } catch {
    return null;
  }
}

export function saveBestTime(stageCount: StageCount, ms: number): void {
  try {
    localStorage.setItem(getBestStorageKey(stageCount), String(Math.round(ms)));
  } catch {
    // ignore storage errors
  }
}

export function loadCollection(): Record<string, number> {
  try {
    const raw = localStorage.getItem(COLLECTION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function saveCollection(next: Record<string, number>): void {
  try {
    localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function shuffleArray<T>(items: T[]): T[] {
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

export function buildHomePages(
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

export function pickTargets(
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

export function formatSec(ms: number): string {
  return `${(ms / 1000).toFixed(2)}秒`;
}

export function getRank(totalMs: number, stageCount: StageCount): { rank: string; label: string; color: string } {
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
