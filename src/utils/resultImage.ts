import { renderToStaticMarkup } from "react-dom/server";
import { AppIconSvg } from "../components/AppIconGraphic";
import type { AppItem, QuestionResult } from "../types";

const TAILWIND_COLORS: Record<string, string> = {
  "slate-400": "#94a3b8",
  "slate-500": "#64748b",
  "slate-600": "#475569",
  "slate-700": "#334155",
  "slate-800": "#1e293b",
  "slate-900": "#0f172a",
  "slate-950": "#020617",
  "zinc-600": "#52525b",
  "zinc-700": "#3f3f46",
  "zinc-900": "#18181b",
  "red-400": "#f87171",
  "red-500": "#ef4444",
  "red-600": "#dc2626",
  "red-700": "#b91c1c",
  "red-800": "#991b1b",
  "red-900": "#7f1d1d",
  "orange-400": "#fb923c",
  "orange-500": "#f97316",
  "orange-600": "#ea580c",
  "orange-700": "#c2410c",
  "amber-300": "#fcd34d",
  "amber-400": "#fbbf24",
  "amber-500": "#f59e0b",
  "amber-600": "#d97706",
  "amber-700": "#b45309",
  "yellow-300": "#fde047",
  "yellow-400": "#facc15",
  "yellow-500": "#eab308",
  "yellow-600": "#ca8a04",
  "lime-400": "#a3e635",
  "lime-500": "#84cc16",
  "lime-600": "#65a30d",
  "green-400": "#4ade80",
  "green-600": "#16a34a",
  "green-700": "#15803d",
  "green-800": "#166534",
  "emerald-400": "#34d399",
  "emerald-500": "#10b981",
  "emerald-600": "#059669",
  "emerald-700": "#047857",
  "emerald-800": "#065f46",
  "emerald-900": "#064e3b",
  "teal-400": "#2dd4bf",
  "teal-500": "#14b8a6",
  "teal-600": "#0d9488",
  "teal-700": "#0f766e",
  "teal-800": "#115e59",
  "cyan-400": "#22d3ee",
  "cyan-500": "#06b6d4",
  "cyan-600": "#0891b2",
  "cyan-700": "#0e7490",
  "cyan-800": "#155e75",
  "cyan-900": "#164e63",
  "sky-200": "#bae6fd",
  "sky-300": "#7dd3fc",
  "sky-400": "#38bdf8",
  "sky-500": "#0ea5e9",
  "sky-600": "#0284c7",
  "blue-300": "#93c5fd",
  "blue-400": "#60a5fa",
  "blue-500": "#3b82f6",
  "blue-600": "#2563eb",
  "blue-700": "#1d4ed8",
  "blue-800": "#1e40af",
  "blue-900": "#1e3a8a",
  "indigo-400": "#818cf8",
  "indigo-500": "#6366f1",
  "indigo-600": "#4f46e5",
  "indigo-700": "#4338ca",
  "indigo-800": "#3730a3",
  "indigo-900": "#312e81",
  "indigo-950": "#1e1b4b",
  "violet-400": "#a78bfa",
  "violet-500": "#8b5cf6",
  "violet-600": "#7c3aed",
  "purple-400": "#c084fc",
  "purple-500": "#a855f7",
  "purple-600": "#9333ea",
  "purple-700": "#7e22ce",
  "purple-800": "#6b21a8",
  "purple-900": "#581c87",
  "purple-950": "#3b0764",
  "fuchsia-400": "#e879f9",
  "fuchsia-500": "#d946ef",
  "fuchsia-600": "#c026d3",
  "fuchsia-800": "#86198f",
  "pink-300": "#f9a8d4",
  "pink-400": "#f472b6",
  "pink-500": "#ec4899",
  "pink-600": "#db2777",
  "pink-700": "#be185d",
  "rose-300": "#fda4af",
  "rose-400": "#fb7185",
  "rose-500": "#f43f5e",
  "rose-600": "#e11d48",
  "rose-700": "#be123c",
  "rose-800": "#9f1239",
  "rose-900": "#881337",
};

function parseGradientColors(bgClass: string): [string, string] {
  const fromMatch = bgClass.match(/from-([a-z]+-\d+)/);
  const toMatch = bgClass.match(/to-([a-z]+-\d+)/);
  const fromColor = (fromMatch && TAILWIND_COLORS[fromMatch[1]]) || "#38bdf8";
  const toColor = (toMatch && TAILWIND_COLORS[toMatch[1]]) || "#4f46e5";
  return [fromColor, toColor];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const ch of text) {
    const next = current + ch;
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadAppSvgImage(app: AppItem): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const svgMarkup = renderToStaticMarkup(AppIconSvg({ app }));
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  });
}

export interface ResultImagePayload {
  personaBadge: string;
  stageCount: number;
  totalTimeText: string;
  elapsedText: string;
  penaltyText: string;
  mistakes: number;
  rank: string;
  rankLabel: string;
  results: QuestionResult[];
}

export async function generateResultImageBlob(payload: ResultImagePayload): Promise<Blob> {
  const scale = 2;
  const width = 400;
  const padding = 22;
  const cardWidth = width - padding * 2;
  const fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", sans-serif';

  // 計測用の仮コンテキスト
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) throw new Error("Canvas 2D context unavailable");
  mCtx.font = `400 12.5px ${fontFamily}`;

  const iconSize = 42;
  const textMaxWidth = cardWidth - 24 - iconSize - 12;
  const wrappedPerResult = payload.results.map((r) => wrapText(mCtx, r.app.tsukkomi, textMaxWidth));
  const rowHeights = wrappedPerResult.map((lines) => Math.max(72, 46 + lines.length * 18 + 10));

  const headerHeight = 158;
  const rowGap = 10;
  const rowsTotalHeight =
    rowHeights.reduce((sum, h) => sum + h, 0) + Math.max(0, rowHeights.length - 1) * rowGap;
  const footerHeight = 32;
  const height = padding + headerHeight + rowsTotalHeight + footerHeight + padding;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.scale(scale, scale);

  // 背景グラデーション
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, "#020617");
  bgGrad.addColorStop(0.5, "#0f172a");
  bgGrad.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 外枠カード
  drawRoundedRect(ctx, 10, 10, width - 20, height - 20, 22);
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // ヘッダー：持ち主・ステージ数・タイム・ランク
  let y = padding + 14;
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `700 12.5px ${fontFamily}`;
  ctx.fillText(`${payload.personaBadge}  /  ${payload.stageCount}ステージクリア`, width / 2, y);

  y += 40;
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 34px ${fontFamily}`;
  const timeW = ctx.measureText(payload.totalTimeText).width;
  ctx.font = `900 25px ${fontFamily}`;
  const rankText = `ランク ${payload.rank}`;
  const rankW = ctx.measureText(rankText).width;
  const gap = 12;
  const startX = (width - (timeW + gap + rankW)) / 2;

  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 34px ${fontFamily}`;
  ctx.fillText(payload.totalTimeText, startX, y);

  const rankColorMap: Record<string, string> = {
    S: "#fcd34d",
    A: "#7dd3fc",
    B: "#6ee7b7",
    C: "#fda4af",
  };
  ctx.fillStyle = rankColorMap[payload.rank] ?? "#ffffff";
  ctx.font = `900 25px ${fontFamily}`;
  ctx.fillText(rankText, startX + timeW + gap, y - 2);

  y += 24;
  ctx.textAlign = "center";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `600 13.5px ${fontFamily}`;
  ctx.fillText(payload.rankLabel, width / 2, y);

  y += 21;
  ctx.fillStyle = "#94a3b8";
  ctx.font = `400 11.5px ${fontFamily}`;
  ctx.fillText(
    `実測 ${payload.elapsedText} ＋ ペナルティ ${payload.penaltyText}（お手つき ${payload.mistakes}回）`,
    width / 2,
    y,
  );

  // SVGアイコンを並列ロード
  const svgImages = await Promise.all(payload.results.map((r) => loadAppSvgImage(r.app)));

  // お題一覧カード
  y = padding + headerHeight;
  for (let i = 0; i < payload.results.length; i++) {
    const r = payload.results[i];
    const rowH = rowHeights[i];
    const lines = wrappedPerResult[i];

    drawRoundedRect(ctx, padding, y, cardWidth, rowH, 14);
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // アイコン背景
    const iconX = padding + 12;
    const iconY = y + 14;
    const [fromCol, toCol] = parseGradientColors(r.app.bgClass);
    const iconGrad = ctx.createLinearGradient(iconX, iconY, iconX + iconSize, iconY + iconSize);
    iconGrad.addColorStop(0, fromCol);
    iconGrad.addColorStop(1, toCol);

    drawRoundedRect(ctx, iconX, iconY, iconSize, iconSize, 10);
    ctx.fillStyle = iconGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // SVGイラスト描画
    ctx.drawImage(svgImages[i], iconX, iconY, iconSize, iconSize);

    // アプリ名とタイム
    const textX = iconX + iconSize + 12;
    const rightEdge = padding + cardWidth - 12;
    const metaText = `P.${r.pageIndex + 1} / ${(r.timeMs / 1000).toFixed(2)}秒`;

    ctx.textAlign = "right";
    ctx.fillStyle = "#7dd3fc";
    ctx.font = `700 11.5px ${fontFamily}`;
    ctx.fillText(metaText, rightEdge, y + 28);
    const metaW = ctx.measureText(metaText).width;

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 13.5px ${fontFamily}`;
    const titleMaxW = rightEdge - metaW - 8 - textX;
    let title = `${i + 1}. ${r.app.fullName}`;
    while (ctx.measureText(title).width > titleMaxW && title.length > 2) {
      title = `${title.slice(0, -2)}…`;
    }
    ctx.fillText(title, textX, y + 28);

    // ツッコミテキスト
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `400 12.5px ${fontFamily}`;
    for (let li = 0; li < lines.length; li++) {
      ctx.fillText(lines[li], textX, y + 50 + li * 18);
    }

    y += rowH + rowGap;
  }

  // フッター
  ctx.textAlign = "center";
  ctx.fillStyle = "#64748b";
  ctx.font = `600 11px ${fontFamily}`;
  ctx.fillText("アイコンどこだっけ！？", width / 2, height - padding);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to encode result PNG"));
    }, "image/png");
  });
}
