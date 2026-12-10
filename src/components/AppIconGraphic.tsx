import type { AppItem, IconAccent, IconMood, IconMotif } from "../types";

interface Props {
  app: AppItem;
  size?: "sm" | "md" | "lg";
  showBadge?: boolean;
}

function renderMotif(motif: IconMotif) {
  switch (motif) {
    case "bubble":
      return (
        <path
          d="M16 18h32a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8H31l-11 7v-7h-4a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z"
          fill="#ffffff"
          fillOpacity="0.95"
        />
      );
    case "bird":
      return (
        <g>
          <ellipse cx="32" cy="36" rx="18" ry="15" fill="#ffffff" />
          <circle cx="24" cy="24" r="10" fill="#ffffff" />
          <polygon points="10,24 17,21 17,27" fill="#fbbf24" />
          <path d="M40 31c7-2 12 2 10 8-3 4-9 3-12 0z" fill="#e2e8f0" />
        </g>
      );
    case "seal":
      return (
        <g>
          <ellipse cx="32" cy="36" rx="20" ry="16" fill="#f8fafc" />
          <ellipse cx="32" cy="40" rx="8" ry="5" fill="#cbd5e1" />
          <circle cx="32" cy="37" r="2.5" fill="#334155" />
          <path d="M22 40h-6M22 43h-5M42 40h6M42 43h5" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case "frog":
      return (
        <g>
          <circle cx="21" cy="21" r="7" fill="#bef264" />
          <circle cx="43" cy="21" r="7" fill="#bef264" />
          <ellipse cx="32" cy="37" rx="21" ry="15" fill="#bef264" />
          <ellipse cx="32" cy="42" rx="13" ry="7" fill="#ecfccb" />
        </g>
      );
    case "cat":
      return (
        <g>
          <polygon points="15,28 17,12 28,22" fill="#ffffff" />
          <polygon points="49,28 47,12 36,22" fill="#ffffff" />
          <polygon points="17,25 19,16 25,22" fill="#fda4af" />
          <polygon points="47,25 45,16 39,22" fill="#fda4af" />
          <ellipse cx="32" cy="37" rx="19" ry="16" fill="#ffffff" />
        </g>
      );
    case "ghost":
      return (
        <path
          d="M15 49V31c0-10 7.5-17 17-17s17 7 17 17v18l-6-4-5.5 4-5.5-4-5.5 4-5.5-4-6 4z"
          fill="#ffffff"
          fillOpacity="0.96"
        />
      );
    case "coin":
      return (
        <g>
          <circle cx="32" cy="32" r="19" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
          <circle cx="32" cy="32" r="14" fill="none" stroke="#eab308" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="32" y="38" textAnchor="middle" fontSize="18" fontWeight="900" fill="#a16207">
            ¥
          </text>
        </g>
      );
    case "wallet":
      return (
        <g>
          <rect x="12" y="18" width="40" height="29" rx="6" fill="#ffffff" />
          <rect x="36" y="27" width="18" height="11" rx="4" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
          <circle cx="42" cy="32.5" r="2" fill="#92400e" />
        </g>
      );
    case "chart":
      return (
        <g>
          <rect x="11" y="14" width="42" height="36" rx="6" fill="#ffffff" fillOpacity="0.95" />
          <path d="M17 42l8-11 7 5 9-14 6 5" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="47" cy="27" r="3" fill="#ef4444" />
        </g>
      );
    case "ramen":
      return (
        <g>
          <path d="M12 31h40c0 12-8 20-20 20s-20-8-20-20z" fill="#ffffff" />
          <rect x="10" y="28" width="44" height="5" rx="2.5" fill="#fef08a" />
          <path d="M22 17c-2 3 2 5 0 8M32 15c-2 3 2 5 0 8M42 17c-2 3 2 5 0 8" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="25" cy="28" r="4" fill="#fb7185" />
          <circle cx="38" cy="28" r="4" fill="#fde047" />
        </g>
      );
    case "riceball":
      return (
        <g>
          <path d="M32 14c8 0 20 18 20 28 0 6-4 9-10 9H22c-6 0-10-3-10-9 0-10 12-28 20-28z" fill="#ffffff" />
          <rect x="22" y="38" width="20" height="13" rx="2" fill="#1e293b" />
        </g>
      );
    case "burger":
      return (
        <g>
          <path d="M14 29c0-9 8-14 18-14s18 5 18 14H14z" fill="#fbbf24" />
          <rect x="12" y="30" width="40" height="5" rx="2" fill="#4ade80" />
          <rect x="13" y="35" width="38" height="6" rx="2" fill="#78350f" />
          <path d="M14 41h36v4c0 3-3 5-7 5H21c-4 0-7-2-7-5v-4z" fill="#f59e0b" />
        </g>
      );
    case "drink":
      return (
        <g>
          <path d="M20 22h24l-3 28H23l-3-28z" fill="#ffffff" fillOpacity="0.95" />
          <rect x="18" y="19" width="28" height="5" rx="2" fill="#e2e8f0" />
          <path d="M36 19l5-8" stroke="#f43f5e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="27" cy="43" r="2.3" fill="#1e293b" />
          <circle cx="33" cy="44" r="2.3" fill="#1e293b" />
          <circle cx="37" cy="41" r="2.3" fill="#1e293b" />
        </g>
      );
    case "heart":
      return (
        <path
          d="M32 51S12 39 12 25c0-6.5 5-11 11-11 4 0 7.2 2 9 5 1.8-3 5-5 9-5 6 0 11 4.5 11 11 0 14-20 26-20 26z"
          fill="#ffffff"
        />
      );
    case "muscle":
      return (
        <g>
          <path
            d="M19 46c-5 0-8-4-8-9 0-7 5-14 13-14 4 0 7 2 9 4 3-7 10-12 16-9 5 2 6 8 3 13-2 4-6 6-10 6h-3v9H19z"
            fill="#fed7aa"
            stroke="#c2410c"
            strokeWidth="2"
          />
        </g>
      );
    case "bed":
      return (
        <g>
          <rect x="10" y="30" width="44" height="16" rx="4" fill="#ffffff" />
          <rect x="14" y="23" width="12" height="8" rx="3" fill="#bae6fd" />
          <rect x="26" y="25" width="26" height="14" rx="4" fill="#38bdf8" />
          <rect x="10" y="45" width="5" height="6" rx="1" fill="#e2e8f0" />
          <rect x="49" y="45" width="5" height="6" rx="1" fill="#e2e8f0" />
        </g>
      );
    case "sword":
      return (
        <g>
          <polygon points="48,12 52,16 28,40 24,36" fill="#e2e8f0" />
          <rect x="19" y="32" width="13" height="4" rx="1.5" transform="rotate(45 25 34)" fill="#fbbf24" />
          <line x1="14" y1="50" x2="23" y2="41" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    case "dice":
      return (
        <g>
          <rect x="14" y="14" width="36" height="36" rx="8" fill="#ffffff" />
          <circle cx="24" cy="24" r="3.2" fill="#0f172a" />
          <circle cx="40" cy="24" r="3.2" fill="#0f172a" />
          <circle cx="32" cy="32" r="3.5" fill="#ef4444" />
          <circle cx="24" cy="40" r="3.2" fill="#0f172a" />
          <circle cx="40" cy="40" r="3.2" fill="#0f172a" />
        </g>
      );
    case "chest":
      return (
        <g>
          <rect x="13" y="21" width="38" height="28" rx="5" fill="#d97706" stroke="#fef08a" strokeWidth="2.5" />
          <line x1="13" y1="32" x2="51" y2="32" stroke="#78350f" strokeWidth="3" />
          <rect x="28" y="28" width="8" height="9" rx="2" fill="#fde047" />
        </g>
      );
    case "laptop":
      return (
        <g>
          <rect x="14" y="17" width="36" height="24" rx="3" fill="#ffffff" />
          <rect x="17" y="20" width="30" height="18" rx="1.5" fill="#0f172a" />
          <path d="M8 43h48l-4 5H12l-4-5z" fill="#e2e8f0" />
        </g>
      );
    case "tie":
      return (
        <g>
          <polygon points="27,13 37,13 35,21 29,21" fill="#ffffff" />
          <polygon points="29,22 35,22 39,45 32,53 25,45" fill="#ffffff" />
        </g>
      );
    case "camera":
      return (
        <g>
          <rect x="11" y="20" width="42" height="28" rx="6" fill="#ffffff" />
          <rect x="23" y="15" width="18" height="6" rx="2" fill="#e2e8f0" />
          <circle cx="32" cy="34" r="9.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.5" />
          <circle cx="32" cy="34" r="4" fill="#38bdf8" />
          <circle cx="45" cy="26" r="2" fill="#ef4444" />
        </g>
      );
    case "mirror":
      return (
        <g>
          <ellipse cx="32" cy="30" rx="15" ry="18" fill="#e0f2fe" stroke="#ffffff" strokeWidth="3.5" />
          <rect x="29" y="47" width="6" height="8" rx="2" fill="#ffffff" />
          <path d="M23 22l5-5M22 29l9-9" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "wifi":
      return (
        <g fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round">
          <path d="M13 26c11-10 27-10 38 0" />
          <path d="M20 34c7-6 17-6 24 0" />
          <path d="M27 41c3-3 7-3 10 0" />
          <circle cx="32" cy="48" r="2.8" fill="#ffffff" stroke="none" />
        </g>
      );
    case "battery":
      return (
        <g>
          <rect x="14" y="21" width="33" height="22" rx="4" fill="none" stroke="#ffffff" strokeWidth="3" />
          <rect x="47" y="27" width="4" height="10" rx="1.5" fill="#ffffff" />
          <rect x="18" y="25" width="7" height="14" rx="1.5" fill="#ef4444" />
        </g>
      );
    case "map":
      return (
        <g>
          <path d="M32 13c-8 0-14 6-14 14 0 11 14 24 14 24s14-13 14-24c0-8-6-14-14-14z" fill="#ffffff" />
          <circle cx="32" cy="27" r="6" fill="#ef4444" />
        </g>
      );
    case "train":
      return (
        <g>
          <rect x="17" y="13" width="30" height="34" rx="6" fill="#ffffff" />
          <rect x="21" y="18" width="22" height="12" rx="2" fill="#0f172a" />
          <circle cx="23" cy="39" r="2.5" fill="#fbbf24" />
          <circle cx="41" cy="39" r="2.5" fill="#fbbf24" />
          <path d="M21 48l-4 5M43 48l4 5" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "bag":
      return (
        <g>
          <path d="M23 23v-4a9 9 0 0 1 18 0v4" fill="none" stroke="#ffffff" strokeWidth="3.5" />
          <rect x="14" y="23" width="36" height="28" rx="5" fill="#ffffff" />
        </g>
      );
    case "box":
      return (
        <g>
          <polygon points="32,14 50,23 50,42 32,51 14,42 14,23" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
          <polyline points="14,23 32,32 50,23" fill="none" stroke="#b45309" strokeWidth="2" />
          <line x1="32" y1="32" x2="32" y2="51" stroke="#b45309" strokeWidth="2" />
        </g>
      );
    case "bomb":
      return (
        <g>
          <circle cx="30" cy="36" r="15" fill="#1e293b" stroke="#ffffff" strokeWidth="2" />
          <rect x="27" y="18" width="6" height="5" rx="1" fill="#94a3b8" />
          <path d="M30 18c2-5 8-6 12-4" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="44" cy="14" r="3" fill="#ef4444" />
        </g>
      );
    case "mic":
      return (
        <g>
          <rect x="24" y="12" width="16" height="24" rx="8" fill="#ffffff" />
          <line x1="24" y1="22" x2="40" y2="22" stroke="#94a3b8" strokeWidth="2" />
          <path d="M18 30c0 8 6 13 14 13s14-5 14-13" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <line x1="32" y1="43" x2="32" y2="52" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="23" y1="52" x2="41" y2="52" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case "terminal":
      return (
        <g>
          <rect x="11" y="15" width="42" height="34" rx="6" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
          <polyline points="19,26 26,31 19,36" fill="none" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="30" y1="36" x2="43" y2="36" stroke="#4ade80" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "bug":
      return (
        <g>
          <ellipse cx="32" cy="36" rx="13" ry="15" fill="#ffffff" />
          <circle cx="32" cy="20" r="7" fill="#1e293b" />
          <path d="M19 29l-6-4M18 37h-7M19 45l-6 4M45 29l6-4M46 37h7M45 45l6 4" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="32" y1="26" x2="32" y2="50" stroke="#94a3b8" strokeWidth="2" />
        </g>
      );
    case "lipstick":
      return (
        <g>
          <rect x="24" y="32" width="16" height="20" rx="3" fill="#e2e8f0" />
          <rect x="25" y="25" width="14" height="8" rx="1.5" fill="#fbbf24" />
          <path d="M26 25V16c0-3 12-6 12-2v11H26z" fill="#fb7185" />
        </g>
      );
    case "teacup":
      return (
        <g>
          <path d="M16 26h26v14c0 8-5 12-13 12s-13-4-13-12V26z" fill="#ffffff" />
          <path d="M42 29h4a4 4 0 0 1 0 8h-4" fill="none" stroke="#ffffff" strokeWidth="3" />
          <path d="M23 19c-2 2 2 4 0 6M30 16c-2 2 2 4 0 6M37 19c-2 2 2 4 0 6" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case "pill":
      return (
        <g transform="rotate(-35 32 32)">
          <rect x="14" y="23" width="36" height="18" rx="9" fill="#ffffff" />
          <path d="M32 23h9a9 9 0 0 1 0 18h-9V23z" fill="#f43f5e" />
        </g>
      );
  }
}

function renderMood(mood: IconMood, motif: IconMotif) {
  if (mood === "none") return null;
  // モチーフに合わせて顔の中心座標を微調整
  const cy =
    motif === "bird" || motif === "mirror"
      ? 28
      : motif === "laptop"
        ? 29
        : motif === "ramen" || motif === "burger"
          ? 38
          : 34;

  switch (mood) {
    case "normal":
      return (
        <g fill="#0f172a">
          <circle cx="26" cy={cy} r="2.1" />
          <circle cx="38" cy={cy} r="2.1" />
          <path d={`M29 ${cy + 5}h6`} stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "happy":
      return (
        <g fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round">
          <path d={`M23 ${cy}c1.5-2.5 4.5-2.5 6 0`} />
          <path d={`M35 ${cy}c1.5-2.5 4.5-2.5 6 0`} />
          <path d={`M27 ${cy + 4}c2.5 3.5 7.5 3.5 10 0`} />
        </g>
      );
    case "panic":
      return (
        <g>
          <circle cx="25" cy={cy} r="3.2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="39" cy={cy} r="3.2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="25" cy={cy} r="1.2" fill="#0f172a" />
          <circle cx="39" cy={cy} r="1.2" fill="#0f172a" />
          <ellipse cx="32" cy={cy + 6} rx="3.5" ry="2.5" fill="#0f172a" />
        </g>
      );
    case "smug":
      return (
        <g fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round">
          <line x1="23" y1={cy - 1} x2="29" y2={cy} />
          <line x1="41" y1={cy - 1} x2="35" y2={cy} />
          <circle cx="26" cy={cy + 1.5} r="1.3" fill="#0f172a" stroke="none" />
          <circle cx="38" cy={cy + 1.5} r="1.3" fill="#0f172a" stroke="none" />
          <path d={`M28 ${cy + 6}c3 1.5 6 1 8-1.5`} />
        </g>
      );
    case "cry":
      return (
        <g>
          <path d={`M24 ${cy}l4 2M40 ${cy}l-4 2`} stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
          <rect x="24.5" y={cy + 2} width="2.5" height="6" rx="1" fill="#38bdf8" />
          <rect x="37" y={cy + 2} width="2.5" height="6" rx="1" fill="#38bdf8" />
          <path d={`M28 ${cy + 7}c2-2 6-2 8 0`} fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "sleep":
      return (
        <g fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round">
          <path d={`M23 ${cy}c1.5 2 4.5 2 6 0`} />
          <path d={`M35 ${cy}c1.5 2 4.5 2 6 0`} />
          <circle cx="32" cy={cy + 5.5} r="2" fill="#0f172a" stroke="none" />
          <text x="45" y="18" fontSize="9" fontWeight="900" fill="#ffffff" stroke="none">
            Zzz
          </text>
        </g>
      );
    case "angry":
      return (
        <g>
          <path d={`M23 ${cy - 2}l6 2.5M41 ${cy - 2}l-6 2.5`} stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="26" cy={cy + 1.5} r="1.8" fill="#ef4444" />
          <circle cx="38" cy={cy + 1.5} r="1.8" fill="#ef4444" />
          <path d={`M28 ${cy + 7}l4-2 4 2`} fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
  }
}

function renderAccent(accent: IconAccent) {
  switch (accent) {
    case "none":
      return null;
    case "glasses":
      return (
        <g fill="none" stroke="#0f172a" strokeWidth="2">
          <rect x="20" y="29" width="10" height="7" rx="2" fill="#38bdf8" fillOpacity="0.25" />
          <rect x="34" y="29" width="10" height="7" rx="2" fill="#38bdf8" fillOpacity="0.25" />
          <line x1="30" y1="32" x2="34" y2="32" />
        </g>
      );
    case "crown":
      return <polygon points="22,16 25,8 32,13 39,8 42,16" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />;
    case "halo":
      return <ellipse cx="32" cy="11" rx="11" ry="3.2" fill="none" stroke="#fde047" strokeWidth="2.5" />;
    case "horns":
      return (
        <g fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2">
          <polygon points="18,19 14,9 24,15" />
          <polygon points="46,19 50,9 40,15" />
        </g>
      );
    case "sparkle":
      return (
        <g fill="#fde047">
          <polygon points="14,12 15.5,15.5 19,17 15.5,18.5 14,22 12.5,18.5 9,17 12.5,15.5" />
          <polygon points="50,42 51.2,44.8 54,46 51.2,47.2 50,50 48.8,47.2 46,46 48.8,44.8" />
        </g>
      );
    case "steam":
      return (
        <g fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.9">
          <path d="M22 13c-2 2 2 4 0 6" />
          <path d="M32 10c-2 2 2 4 0 6" />
          <path d="M42 13c-2 2 2 4 0 6" />
        </g>
      );
    case "crack":
      return <polyline points="42,14 37,22 41,25 35,34" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />;
    case "ribbon":
      return (
        <g fill="#f43f5e">
          <polygon points="24,15 32,19 24,23" />
          <polygon points="40,15 32,19 40,23" />
          <circle cx="32" cy="19" r="2.5" fill="#fda4af" />
        </g>
      );
  }
}

export function AppIconSvg({ app }: { app: AppItem }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
      {renderMotif(app.motif)}
      {renderMood(app.mood, app.motif)}
      {renderAccent(app.accent)}
    </svg>
  );
}

export function AppIconGraphic({ app, size = "md", showBadge = true }: Props) {
  const sizeClasses =
    size === "sm"
      ? "w-11 h-11 rounded-xl"
      : size === "lg"
        ? "w-16 h-16 rounded-2xl"
        : "w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-[14px]";

  return (
    <div className="relative inline-flex shrink-0 select-none">
      <div
        className={`${sizeClasses} ${app.bgClass} shadow-md ring-1 ring-white/20 overflow-hidden flex items-center justify-center`}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full">
          {renderMotif(app.motif)}
          {renderMood(app.mood, app.motif)}
          {renderAccent(app.accent)}
        </svg>
      </div>
      {showBadge && app.badge && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-[18px] text-center shadow ring-2 ring-slate-900">
          {app.badge}
        </span>
      )}
    </div>
  );
}
