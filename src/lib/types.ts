export type Mode = "easy" | "normal" | "hard";

export interface CardDef {
  id: string;
  face: string; // emoji o letra/número que se muestra en la carta
  label: string; // nombre hablado/leído en español
  en: string; // traducción al inglés (modo "Aprender inglés")
}

export interface RiddleOption {
  emoji: string;
  text: string;
}

export interface Riddle {
  question: string;
  options: RiddleOption[];
  correct: number; // índice de la opción correcta
  explanation: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  unlockLevel: number;
  gradient: string; // clases tailwind para el fondo de la tarjeta
  cards: CardDef[];
  riddles: Riddle[];
}

export interface ModeConfig {
  id: Mode;
  name: string;
  emoji: string;
  pairs: number;
  time: number | null; // segundos, null = ilimitado
  description: string;
  gradient: string;
}

export interface GameResult {
  categoryId: string;
  mode: Mode;
  won: boolean;
  score: number;
  stars: number;
  pairs: number;
  errors: number;
  attempts: number;
  riddlesOk: number;
  riddlesTotal: number;
  timeUsed: number;
  fastWin: boolean;
  perfect: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

// ---------- Tienda ----------

export type ShopKind = "avatar" | "background" | "cardback";

export interface ShopAvatar {
  id: string;
  name: string;
  emoji: string; // el emoji que reemplaza a la mascota
  cost: number;
}

export interface ShopBackground {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  colors: [string, string, string]; // gradiente del fondo [desde, medio, hasta]
}

export interface ShopCardBack {
  id: string;
  name: string;
  emoji: string; // dibujo del reverso de las cartas
  cost: number;
  gradient: string; // clases tailwind del reverso
}

// ---------- Misiones diarias ----------

export type MissionType = "pairs" | "riddles" | "win" | "games" | "perfect";

export interface Mission {
  id: string;
  type: MissionType;
  emoji: string;
  description: string;
  target: number;
  progress: number;
  done: boolean;
  reward: number; // monedas
}

// ---------- Minijuegos ----------

export type MinigameId = "intruso" | "simon";

export interface MinigameResult {
  game: MinigameId;
  score: number;
  won: boolean;
  best: number; // rondas acertadas (intruso) o nivel alcanzado (simon)
}
