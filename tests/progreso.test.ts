import { beforeEach, describe, expect, it } from "vitest";
import { useStore, getActiveProfile } from "@/lib/store";
import { levelForXp, todayKey, xpProgress, XP_PER_LEVEL, CATEGORIES } from "@/lib/data";
import type { GameResult } from "@/lib/types";

/**
 * El store es el motor del juego: aquí se calculan puntos, rachas, logros y
 * misiones. Un error silencioso aquí le borra el progreso a un niño, así que
 * conviene cubrirlo aunque la app "se vea bien".
 */
const partida = (extra: Partial<GameResult> = {}): GameResult => ({
  categoryId: "animales",
  mode: "normal",
  won: true,
  score: 500,
  stars: 3,
  pairs: 8,
  errors: 0,
  attempts: 10,
  riddlesOk: 5,
  riddlesTotal: 6,
  timeUsed: 90,
  fastWin: false,
  perfect: false,
  ...extra,
});

/** Deja el store como recién instalado, con un único perfil vacío. */
const reiniciar = () => {
  localStorage.clear();
  const perfil = getActiveProfile(useStore.getState());
  useStore.setState({ activeId: perfil.id });
  useStore.getState().resetProgress();
};

beforeEach(reiniciar);

describe("niveles", () => {
  it("sube de nivel cada XP_PER_LEVEL puntos de experiencia", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(XP_PER_LEVEL - 1)).toBe(1);
    expect(levelForXp(XP_PER_LEVEL)).toBe(2);
    expect(levelForXp(XP_PER_LEVEL * 3 + 10)).toBe(4);
    expect(xpProgress(XP_PER_LEVEL + 25)).toBe(25);
  });
});

describe("registrar una partida", () => {
  it("acumula estadísticas, XP y monedas", () => {
    const { completedMissions } = useStore.getState().recordGame(partida());
    const s = getActiveProfile(useStore.getState()).stats;

    expect(s.games).toBe(1);
    expect(s.wins).toBe(1);
    expect(s.pairs).toBe(8);
    expect(s.best).toBe(500);
    expect(s.xp).toBe(Math.round(500 / 10) + 50);
    // La partida puede completar misiones del día, que pagan monedas aparte
    const premios = completedMissions.reduce((total, m) => total + m.reward, 0);
    expect(s.coins).toBe(Math.round(500 / 20) + 10 + premios);
    expect(s.categoriesPlayed.animales).toBe(1);
  });

  it("guarda la mejor marca de estrellas por categoría, no la última", () => {
    useStore.getState().recordGame(partida({ stars: 3 }));
    useStore.getState().recordGame(partida({ stars: 1 }));
    expect(getActiveProfile(useStore.getState()).stats.starsByCategory.animales).toBe(3);
  });

  it("la racha de victorias crece y se reinicia al perder", () => {
    const store = useStore.getState();
    store.recordGame(partida());
    store.recordGame(partida());
    expect(getActiveProfile(useStore.getState()).stats.currentStreak).toBe(2);

    store.recordGame(partida({ won: false }));
    const s = getActiveProfile(useStore.getState()).stats;
    expect(s.currentStreak).toBe(0);
    expect(s.bestStreak).toBe(2);
    expect(s.losses).toBe(1);
  });

  it("otorga la pegatina solo con 3 estrellas", () => {
    useStore.getState().recordGame(partida({ stars: 2 }));
    expect(getActiveProfile(useStore.getState()).stats.stickers).toEqual([]);

    useStore.getState().recordGame(partida({ stars: 3 }));
    expect(getActiveProfile(useStore.getState()).stats.stickers).toContain("animales");
  });
});

describe("logros", () => {
  it("concede 'primer juego' al terminar la primera partida", () => {
    const { newAchievements } = useStore.getState().recordGame(partida());
    expect(newAchievements).toContain("first-game");
  });

  it("no vuelve a anunciar un logro ya conseguido", () => {
    useStore.getState().recordGame(partida());
    const segunda = useStore.getState().recordGame(partida());
    expect(segunda.newAchievements).not.toContain("first-game");
  });

  it("'sin errores' exige ganar sin fallos", () => {
    useStore.getState().recordGame(partida({ perfect: false }));
    expect(getActiveProfile(useStore.getState()).stats.achievements).not.toContain("no-errors");

    const r = useStore.getState().recordGame(partida({ perfect: true }));
    expect(r.newAchievements).toContain("no-errors");
  });

  it("'coleccionista' llega al jugar las 10 categorías", () => {
    for (const cat of CATEGORIES) {
      useStore.getState().recordGame(partida({ categoryId: cat.id }));
    }
    expect(getActiveProfile(useStore.getState()).stats.achievements).toContain("collector");
  });
});

describe("misiones diarias", () => {
  it("avanzan con la partida y pagan la recompensa al completarse", () => {
    // Las misiones del día son aleatorias: se fija un conjunto conocido para
    // que la prueba no dependa del sorteo.
    const perfil = getActiveProfile(useStore.getState());
    const mision = {
      id: "test-win",
      type: "win" as const,
      key: "win" as const,
      emoji: "🏆",
      target: 1,
      progress: 0,
      done: false,
      reward: 30,
    };
    useStore.setState({
      profiles: useStore.getState().profiles.map((p) =>
        p.id === perfil.id ? { ...p, missions: { date: todayKey(), missions: [mision] } } : p
      ),
    });

    const monedasAntes = getActiveProfile(useStore.getState()).stats.coins;
    const { completedMissions } = useStore.getState().recordGame(partida());

    expect(completedMissions.map((m) => m.key)).toEqual(["win"]);
    const ganadasPorPartida = Math.round(500 / 20) + 10;
    expect(getActiveProfile(useStore.getState()).stats.coins).toBe(monedasAntes + ganadasPorPartida + mision.reward);
  });

  it("una misión ya completada no vuelve a pagar", () => {
    const perfil = getActiveProfile(useStore.getState());
    useStore.setState({
      profiles: useStore.getState().profiles.map((p) =>
        p.id === perfil.id
          ? {
              ...p,
              missions: {
                date: todayKey(),
                missions: [
                  { id: "m", type: "win", key: "win", emoji: "🏆", target: 1, progress: 1, done: true, reward: 30 },
                ],
              },
            }
          : p
      ),
    });

    const { completedMissions } = useStore.getState().recordGame(partida());
    expect(completedMissions).toHaveLength(0);
  });

  it("se generan 3 misiones distintas con la fecha de hoy", () => {
    const { missions, date } = getActiveProfile(useStore.getState()).missions;
    expect(date).toBe(todayKey());
    expect(missions).toHaveLength(3);
    expect(new Set(missions.map((m) => m.key)).size).toBe(3);
  });
});

describe("tienda", () => {
  it("no deja comprar sin monedas suficientes", () => {
    const comprado = useStore.getState().buyItem("avatar", "dino", 300);
    expect(comprado).toBe(false);
    expect(getActiveProfile(useStore.getState()).shop.ownedAvatars).not.toContain("dino");
  });

  it("descuenta el precio y equipa lo comprado", () => {
    useStore.getState().recordGame(partida({ score: 20000 }));
    const monedas = getActiveProfile(useStore.getState()).stats.coins;

    expect(useStore.getState().buyItem("avatar", "dino", 300)).toBe(true);
    const perfil = getActiveProfile(useStore.getState());
    expect(perfil.stats.coins).toBe(monedas - 300);
    expect(perfil.shop.ownedAvatars).toContain("dino");
    expect(perfil.shop.avatar).toBe("dino");
  });

  it("spendCoins no deja saldo negativo", () => {
    expect(useStore.getState().spendCoins(15)).toBe(false);
    expect(getActiveProfile(useStore.getState()).stats.coins).toBe(0);
  });
});

describe("perfiles", () => {
  it("cada perfil lleva su propio progreso", () => {
    useStore.getState().recordGame(partida());
    const primero = getActiveProfile(useStore.getState());

    useStore.getState().addProfile("Segundo", "🦊");
    const segundo = getActiveProfile(useStore.getState());

    expect(segundo.id).not.toBe(primero.id);
    expect(segundo.stats.games).toBe(0);
    expect(useStore.getState().profiles.find((p) => p.id === primero.id)?.stats.games).toBe(1);
  });

  it("no permite borrar el último perfil", () => {
    const estado = useStore.getState();
    const unico = getActiveProfile(estado);
    estado.deleteProfile(unico.id);
    expect(useStore.getState().profiles).toHaveLength(1);
  });

  it("applyRemoteProgress adopta la instantánea del servidor", () => {
    const perfil = getActiveProfile(useStore.getState());
    useStore.getState().applyRemoteProgress(perfil.id, {
      stats: { ...perfil.stats, xp: 1200, coins: 300, games: 20 },
      shop: perfil.shop,
      missions: perfil.missions,
    });
    const s = getActiveProfile(useStore.getState()).stats;
    expect(s.xp).toBe(1200);
    expect(s.games).toBe(20);
  });
});
