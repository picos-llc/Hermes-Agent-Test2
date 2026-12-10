export type AppCategory =
  | "sns"
  | "finance"
  | "food"
  | "health"
  | "game"
  | "work"
  | "camera"
  | "utility"
  | "travel"
  | "shopping";

export type IconMotif =
  | "bubble"
  | "bird"
  | "seal"
  | "frog"
  | "cat"
  | "ghost"
  | "coin"
  | "wallet"
  | "chart"
  | "ramen"
  | "riceball"
  | "burger"
  | "drink"
  | "heart"
  | "muscle"
  | "bed"
  | "sword"
  | "dice"
  | "chest"
  | "laptop"
  | "tie"
  | "camera"
  | "mirror"
  | "wifi"
  | "battery"
  | "map"
  | "train"
  | "bag"
  | "box"
  | "bomb";

export type IconMood =
  | "none"
  | "normal"
  | "happy"
  | "panic"
  | "smug"
  | "cry"
  | "sleep"
  | "angry";

export type IconAccent =
  | "none"
  | "glasses"
  | "crown"
  | "halo"
  | "horns"
  | "sparkle"
  | "steam"
  | "crack"
  | "ribbon";

export interface AppItem {
  id: string;
  name: string;
  fullName: string;
  category: AppCategory;
  bgClass: string;
  motif: IconMotif;
  mood: IconMood;
  accent: IconAccent;
  badge?: string;
  tsukkomi: string;
}

export type GamePhase = "title" | "playing" | "result" | "collection";

export interface QuestionResult {
  app: AppItem;
  pageIndex: number;
  timeMs: number;
  mistakes: number;
}
