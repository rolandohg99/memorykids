"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ACHIEVEMENTS,
  CATEGORIES,
  createDailyMissions,
  levelForXp,
  SHOP_AVATARS,
  SHOP_BACKGROUNDS,
  SHOP_CARDBACKS,
  todayKey,
} from "./data";
import type { GameResult, Locale, MinigameResult, Mission, ShopKind } from "./types";

export interface Settings {
  /** Idioma de la interfaz y del contenido. */
  locale: Locale;
  sound: boolean;
  music: boolean;
  dark: boolean;
  narration: boolean;
  highContrast: boolean;
  /** Modo bilingüe: al encontrar una pareja muestra la palabra en los dos idiomas. */
  bilingual: boolean;
  sessionLimitMin: number; // 0 = sin límite (Zona de padres)
}

export interface Stats {
  games: number;
  wins: number;
  losses: number;
  pairs: number;
  riddlesOk: number;
  riddlesTotal: number;
  errors: number;
  attempts: number;
  best: number;
  currentStreak: number;
  bestStreak: number;
  timePlayed: number; // segundos
  perfectGames: number;
  fastWins: number;
  hardPerfect: number;
  xp: number;
  coins: number;
  categoriesPlayed: Record<string, number>;
  starsByCategory: Record<string, number>;
  stickers: string[];
  achievements: string[];
  // v2
  purchases: number;
  intrusoBest: number; // rondas acertadas de 8
  simonBest: number; // nivel alcanzado
  dayStreak: number;
  lastPlayed: string; // YYYY-MM-DD
  secondsToday: number;
  secondsDate: string;
}

export interface ShopState {
  ownedAvatars: string[];
  ownedBackgrounds: string[];
  ownedCardBacks: string[];
  avatar: string;
  background: string;
  cardBack: string;
}

export interface MissionsState {
  date: string;
  missions: Mission[];
}

export interface Profile {
  id: string;
  name: string;
  emoji: string; // identidad del perfil (no la mascota)
  /** Id del participante en el servidor (si se registró con nombre único). */
  apiId?: string;
  /** Token JWT del participante: permite enviar sus partidas a la API. */
  token?: string;
  /** Código de reingreso, para poder recuperar la cuenta en otro dispositivo. */
  codigo?: string;
  stats: Stats;
  shop: ShopState;
  missions: MissionsState;
}

const initialStats = (): Stats => ({
  games: 0,
  wins: 0,
  losses: 0,
  pairs: 0,
  riddlesOk: 0,
  riddlesTotal: 0,
  errors: 0,
  attempts: 0,
  best: 0,
  currentStreak: 0,
  bestStreak: 0,
  timePlayed: 0,
  perfectGames: 0,
  fastWins: 0,
  hardPerfect: 0,
  xp: 0,
  coins: 0,
  categoriesPlayed: {},
  starsByCategory: {},
  stickers: [],
  achievements: [],
  purchases: 0,
  intrusoBest: 0,
  simonBest: 0,
  dayStreak: 0,
  lastPlayed: "",
  secondsToday: 0,
  secondsDate: "",
});

const initialShop = (): ShopState => ({
  ownedAvatars: ["buho"],
  ownedBackgrounds: ["default"],
  ownedCardBacks: ["default"],
  avatar: "buho",
  background: "default",
  cardBack: "default",
});

const initialSettings: Settings = {
  locale: "es",
  sound: true,
  music: true,
  dark: false,
  narration: false,
  highContrast: false,
  bilingual: false,
  sessionLimitMin: 0,
};

const makeProfile = (name: string, emoji: string, cuenta?: Cuenta): Profile => ({
  id: `p-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
  name,
  emoji,
  apiId: cuenta?.id,
  token: cuenta?.token,
  codigo: cuenta?.codigo,
  stats: initialStats(),
  shop: initialShop(),
  missions: { date: todayKey(), missions: createDailyMissions() },
});

/** Datos de la cuenta del participante en el servidor. */
export interface Cuenta {
  id: string;
  token: string;
  codigo?: string;
}

/** Evalúa qué logros cumple el jugador con las estadísticas dadas. */
function evaluateAchievements(stats: Stats): string[] {
  const unlocked = new Set(stats.achievements);
  const checks: Record<string, boolean> = {
    "first-game": stats.games >= 1,
    "ten-games": stats.games >= 10,
    "fifty-pairs": stats.pairs >= 50,
    "hundred-riddles": stats.riddlesOk >= 100,
    "no-errors": stats.perfectGames >= 1,
    speedy: stats.fastWins >= 1,
    "perfect-memory": stats.hardPerfect >= 1,
    collector: CATEGORIES.every((cat) => (stats.categoriesPlayed[cat.id] ?? 0) > 0),
    "week-streak": stats.dayStreak >= 7,
    "first-purchase": stats.purchases >= 1,
    "intruso-genio": stats.intrusoBest >= 8,
    "simon-maestro": stats.simonBest >= 8,
  };
  for (const a of ACHIEVEMENTS) {
    if (checks[a.id]) unlocked.add(a.id);
  }
  return Array.from(unlocked);
}

/** Actualiza la racha de días jugados y el contador de tiempo de hoy. */
function touchDay(stats: Stats, secondsPlayed: number): void {
  const today = todayKey();
  if (stats.lastPlayed !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    stats.dayStreak = stats.lastPlayed === yesterday ? stats.dayStreak + 1 : 1;
    stats.lastPlayed = today;
  }
  if (stats.secondsDate !== today) {
    stats.secondsDate = today;
    stats.secondsToday = 0;
  }
  stats.secondsToday += secondsPlayed;
}

/** Renueva las misiones si cambió el día y aplica progreso; devuelve las recién completadas. */
function applyMissionProgress(
  missionsState: MissionsState,
  stats: Stats,
  delta: Partial<Record<Mission["type"], number>>
): { missions: MissionsState; completed: Mission[]; coinsEarned: number } {
  let missions =
    missionsState.date === todayKey()
      ? missionsState.missions.map((m) => ({ ...m }))
      : createDailyMissions();
  const completed: Mission[] = [];
  let coinsEarned = 0;
  missions = missions.map((m) => {
    if (m.done) return m;
    const inc = delta[m.type] ?? 0;
    if (inc <= 0) return m;
    const progress = Math.min(m.target, m.progress + inc);
    const done = progress >= m.target;
    const updated = { ...m, progress, done };
    if (done) {
      completed.push(updated);
      coinsEarned += m.reward;
    }
    return updated;
  });
  stats.coins += coinsEarned;
  return { missions: { date: todayKey(), missions }, completed, coinsEarned };
}

export interface RecordOutcome {
  newAchievements: string[];
  completedMissions: Mission[];
}

interface Store {
  settings: Settings;
  profiles: Profile[];
  activeId: string;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  /** Registra el resultado de una partida de memoria en el perfil activo. */
  recordGame: (result: GameResult) => RecordOutcome;
  /** Registra el resultado de un minijuego (Intruso / Simon). */
  recordMinigame: (result: MinigameResult) => RecordOutcome;
  /** Gasta monedas si alcanzan; devuelve true si se pudo. */
  spendCoins: (amount: number) => boolean;
  buyItem: (kind: ShopKind, id: string, cost: number) => boolean;
  equipItem: (kind: ShopKind, id: string) => void;
  refreshMissions: () => void;
  /** Crea un perfil local; si trae `cuenta`, queda vinculado al servidor. */
  addProfile: (name: string, emoji: string, cuenta?: Cuenta) => void;
  /** Vincula un perfil ya existente con su cuenta del servidor. */
  linkProfile: (profileId: string, cuenta: Cuenta) => void;
  /** Reemplaza el progreso de un perfil con la instantánea del servidor. */
  applyRemoteProgress: (
    profileId: string,
    remoto: { stats: Stats; shop: ShopState; missions: MissionsState }
  ) => void;
  switchProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  resetProgress: () => void; // solo el perfil activo
}

const updateActive = (profiles: Profile[], activeId: string, fn: (p: Profile) => Profile) =>
  profiles.map((p) => (p.id === activeId ? fn(p) : p));

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      settings: initialSettings,
      profiles: [makeProfile("Jugador 1", "🐻")],
      activeId: "", // se resuelve con getActive(): primer perfil si está vacío

      setSetting: (key, value) =>
        set((s) => ({ settings: { ...s.settings, [key]: value } })),

      recordGame: (r) => {
        const state = get();
        const active = getActiveProfile(state);
        let outcome: RecordOutcome = { newAchievements: [], completedMissions: [] };

        set({
          profiles: updateActive(state.profiles, active.id, (p) => {
            const prev = p.stats;
            const next: Stats = {
              ...prev,
              games: prev.games + 1,
              wins: prev.wins + (r.won ? 1 : 0),
              losses: prev.losses + (r.won ? 0 : 1),
              pairs: prev.pairs + r.pairs,
              riddlesOk: prev.riddlesOk + r.riddlesOk,
              riddlesTotal: prev.riddlesTotal + r.riddlesTotal,
              errors: prev.errors + r.errors,
              attempts: prev.attempts + r.attempts,
              best: Math.max(prev.best, r.score),
              currentStreak: r.won ? prev.currentStreak + 1 : 0,
              bestStreak: Math.max(prev.bestStreak, r.won ? prev.currentStreak + 1 : 0),
              timePlayed: prev.timePlayed + r.timeUsed,
              perfectGames: prev.perfectGames + (r.won && r.perfect ? 1 : 0),
              fastWins: prev.fastWins + (r.fastWin ? 1 : 0),
              hardPerfect: prev.hardPerfect + (r.won && r.perfect && r.mode === "hard" ? 1 : 0),
              xp: prev.xp + Math.round(r.score / 10) + (r.won ? 50 : 10),
              coins: prev.coins + Math.round(r.score / 20) + (r.won ? 10 : 2),
              categoriesPlayed: {
                ...prev.categoriesPlayed,
                [r.categoryId]: (prev.categoriesPlayed[r.categoryId] ?? 0) + 1,
              },
              starsByCategory: {
                ...prev.starsByCategory,
                [r.categoryId]: Math.max(prev.starsByCategory[r.categoryId] ?? 0, r.stars),
              },
            };

            touchDay(next, r.timeUsed);

            // Pegatina de la categoría al lograr 3 estrellas
            if (r.stars === 3 && !prev.stickers.includes(r.categoryId)) {
              next.stickers = [...prev.stickers, r.categoryId];
            }

            const missionResult = applyMissionProgress(p.missions, next, {
              pairs: r.pairs,
              riddles: r.riddlesOk,
              win: r.won ? 1 : 0,
              games: 1,
              perfect: r.won && r.perfect ? 1 : 0,
            });

            next.achievements = evaluateAchievements(next);
            outcome = {
              newAchievements: next.achievements.filter((id) => !prev.achievements.includes(id)),
              completedMissions: missionResult.completed,
            };

            return { ...p, stats: next, missions: missionResult.missions };
          }),
        });
        return outcome;
      },

      recordMinigame: (r) => {
        const state = get();
        const active = getActiveProfile(state);
        let outcome: RecordOutcome = { newAchievements: [], completedMissions: [] };

        set({
          profiles: updateActive(state.profiles, active.id, (p) => {
            const prev = p.stats;
            const next: Stats = {
              ...prev,
              games: prev.games + 1,
              wins: prev.wins + (r.won ? 1 : 0),
              losses: prev.losses + (r.won ? 0 : 1),
              best: Math.max(prev.best, r.score),
              xp: prev.xp + Math.round(r.score / 10) + (r.won ? 30 : 10),
              coins: prev.coins + Math.round(r.score / 20) + (r.won ? 8 : 2),
              intrusoBest: r.game === "intruso" ? Math.max(prev.intrusoBest, r.best) : prev.intrusoBest,
              simonBest: r.game === "simon" ? Math.max(prev.simonBest, r.best) : prev.simonBest,
            };

            touchDay(next, 0);

            const missionResult = applyMissionProgress(p.missions, next, {
              games: 1,
              win: r.won ? 1 : 0,
            });

            next.achievements = evaluateAchievements(next);
            outcome = {
              newAchievements: next.achievements.filter((id) => !prev.achievements.includes(id)),
              completedMissions: missionResult.completed,
            };

            return { ...p, stats: next, missions: missionResult.missions };
          }),
        });
        return outcome;
      },

      spendCoins: (amount) => {
        const state = get();
        const active = getActiveProfile(state);
        if (active.stats.coins < amount) return false;
        set({
          profiles: updateActive(state.profiles, active.id, (p) => ({
            ...p,
            stats: { ...p.stats, coins: p.stats.coins - amount },
          })),
        });
        return true;
      },

      buyItem: (kind, id, cost) => {
        const state = get();
        const active = getActiveProfile(state);
        if (active.stats.coins < cost) return false;
        set({
          profiles: updateActive(state.profiles, active.id, (p) => {
            const shop = { ...p.shop };
            if (kind === "avatar" && !shop.ownedAvatars.includes(id)) {
              shop.ownedAvatars = [...shop.ownedAvatars, id];
              shop.avatar = id;
            } else if (kind === "background" && !shop.ownedBackgrounds.includes(id)) {
              shop.ownedBackgrounds = [...shop.ownedBackgrounds, id];
              shop.background = id;
            } else if (kind === "cardback" && !shop.ownedCardBacks.includes(id)) {
              shop.ownedCardBacks = [...shop.ownedCardBacks, id];
              shop.cardBack = id;
            } else {
              return p;
            }
            const stats = { ...p.stats, coins: p.stats.coins - cost, purchases: p.stats.purchases + 1 };
            stats.achievements = evaluateAchievements(stats);
            return { ...p, shop, stats };
          }),
        });
        return true;
      },

      equipItem: (kind, id) => {
        const state = get();
        const active = getActiveProfile(state);
        set({
          profiles: updateActive(state.profiles, active.id, (p) => {
            const owned =
              kind === "avatar"
                ? p.shop.ownedAvatars
                : kind === "background"
                  ? p.shop.ownedBackgrounds
                  : p.shop.ownedCardBacks;
            if (!owned.includes(id)) return p;
            const field = kind === "avatar" ? "avatar" : kind === "background" ? "background" : "cardBack";
            return { ...p, shop: { ...p.shop, [field]: id } };
          }),
        });
      },

      applyRemoteProgress: (profileId, remoto) =>
        set((s) => ({
          profiles: s.profiles.map((p) =>
            p.id === profileId
              ? {
                  ...p,
                  // Se completan huecos por si la instantánea viene de una versión anterior
                  stats: { ...initialStats(), ...remoto.stats },
                  shop: { ...initialShop(), ...remoto.shop },
                  missions:
                    remoto.missions?.date === todayKey()
                      ? remoto.missions
                      : { date: todayKey(), missions: createDailyMissions() },
                }
              : p
          ),
        })),

      refreshMissions: () => {
        const state = get();
        const active = getActiveProfile(state);
        if (active.missions.date === todayKey()) return;
        set({
          profiles: updateActive(state.profiles, active.id, (p) => ({
            ...p,
            missions: { date: todayKey(), missions: createDailyMissions() },
          })),
        });
      },

      addProfile: (name, emoji, cuenta) => {
        const profile = makeProfile(name || `Jugador ${get().profiles.length + 1}`, emoji, cuenta);
        set((s) => ({ profiles: [...s.profiles, profile], activeId: profile.id }));
      },

      linkProfile: (profileId, cuenta) =>
        set((s) => ({
          profiles: s.profiles.map((p) =>
            p.id === profileId ? { ...p, apiId: cuenta.id, token: cuenta.token } : p
          ),
        })),

      switchProfile: (id) => {
        if (get().profiles.some((p) => p.id === id)) set({ activeId: id });
      },

      deleteProfile: (id) => {
        const { profiles, activeId } = get();
        if (profiles.length <= 1) return;
        const remaining = profiles.filter((p) => p.id !== id);
        set({
          profiles: remaining,
          activeId: activeId === id ? remaining[0].id : activeId,
        });
      },

      resetProgress: () => {
        const state = get();
        const active = getActiveProfile(state);
        set({
          profiles: updateActive(state.profiles, active.id, (p) => ({
            ...p,
            stats: initialStats(),
            shop: initialShop(),
            missions: { date: todayKey(), missions: createDailyMissions() },
          })),
        });
      },
    }),
    {
      name: "memoria-kids",
      version: 2,
      migrate: (persisted: unknown, version) => {
        // v0/v1: forma antigua { settings, stats } sin perfiles → migrar a un perfil
        if (version < 2 && persisted && typeof persisted === "object") {
          const old = persisted as { settings?: Partial<Settings>; stats?: Partial<Stats> };
          const profile = makeProfile("Jugador 1", "🐻");
          if (old.stats) profile.stats = { ...initialStats(), ...old.stats };
          return {
            settings: { ...initialSettings, ...old.settings },
            profiles: [profile],
            activeId: profile.id,
          } as unknown as Store;
        }
        return persisted as Store;
      },
      /**
       * Repara el estado al rehidratar: si el almacenamiento quedó corrupto o
       * sin perfiles, se recrea uno para que la app nunca arranque vacía.
       */
      merge: (persisted, current) => {
        const fusionado = { ...current, ...(persisted as Partial<Store>) } as Store;
        if (!Array.isArray(fusionado.profiles) || fusionado.profiles.length === 0) {
          fusionado.profiles = [makeProfile("Jugador 1", "🐻")];
        }
        if (!fusionado.profiles.some((p) => p.id === fusionado.activeId)) {
          fusionado.activeId = fusionado.profiles[0].id;
        }
        // "english" era el nombre anterior del modo bilingüe
        const antiguo = fusionado.settings as Partial<Settings> & { english?: boolean };
        fusionado.settings = {
          ...initialSettings,
          ...fusionado.settings,
          bilingual: fusionado.settings?.bilingual ?? antiguo?.english ?? false,
        };
        return fusionado;
      },
    }
  )
);

// ---------- Selectores ----------

/** Perfil de emergencia: evita que un estado corrupto rompa toda la interfaz. */
const perfilVacio = makeProfile("Jugador 1", "🐻");

export function getActiveProfile(s: { profiles: Profile[]; activeId: string }): Profile {
  return s.profiles.find((p) => p.id === s.activeId) ?? s.profiles[0] ?? perfilVacio;
}

export const useActiveProfile = () => useStore((s) => getActiveProfile(s));
export const useActiveStats = () => useStore((s) => getActiveProfile(s).stats);
export const useActiveShop = () => useStore((s) => getActiveProfile(s).shop);
export const usePlayerLevel = () => useStore((s) => levelForXp(getActiveProfile(s).stats.xp));

/** Devuelve el emoji de la mascota equipada del perfil activo. */
export const useMascotEmoji = () =>
  useStore((s) => {
    const shop = getActiveProfile(s).shop;
    return SHOP_AVATARS.find((a) => a.id === shop.avatar)?.emoji ?? "🦉";
  });

export const useBackgroundColors = () =>
  useStore((s) => {
    const shop = getActiveProfile(s).shop;
    return SHOP_BACKGROUNDS.find((b) => b.id === shop.background)?.colors ?? SHOP_BACKGROUNDS[0].colors;
  });

export const useCardBack = () =>
  useStore((s) => {
    const shop = getActiveProfile(s).shop;
    return SHOP_CARDBACKS.find((cb) => cb.id === shop.cardBack) ?? SHOP_CARDBACKS[0];
  });

/** true si el límite de sesión diario (Zona de padres) ya se alcanzó. */
export const useSessionLimitReached = () =>
  useStore((s) => {
    const { sessionLimitMin } = s.settings;
    if (!sessionLimitMin) return false;
    const stats = getActiveProfile(s).stats;
    if (stats.secondsDate !== todayKey()) return false;
    return stats.secondsToday >= sessionLimitMin * 60;
  });
