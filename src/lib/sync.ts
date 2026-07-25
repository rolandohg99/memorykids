"use client";

/**
 * Sincronización del progreso completo entre dispositivos.
 *
 * El motor del juego vive en el cliente, así que el dispositivo es la fuente de
 * verdad y sube su instantánea (stats, tienda, misiones, logros). Al entrar en
 * un dispositivo nuevo, se baja la del servidor.
 *
 * Regla de fusión: **gana la instantánea con más XP**. Es simple, explicable a
 * un padre ("se queda el progreso más avanzado") y nunca borra el trabajo del
 * niño por un orden de conexión inesperado.
 */
import { bajarProgreso, subirProgreso, vaciarCola, type Instantanea } from "./api";
import { getActiveProfile, useStore, type MissionsState, type Profile, type ShopState, type Stats } from "./store";

const RETARDO_MS = 2500; // agrupa varios cambios seguidos en una sola subida

let temporizador: ReturnType<typeof setTimeout> | null = null;
let ultimaSubida = ""; // evita reenviar una instantánea idéntica (y bucles)
let sincronizando = false;

/** Totales normalizados que el servidor usa para el ranking y el panel admin. */
const resumenDe = (s: Stats) => ({
  partidas: s.games,
  victorias: s.wins,
  derrotas: s.losses,
  parejas: s.pairs,
  adivinanzasOk: s.riddlesOk,
  adivinanzasTot: s.riddlesTotal,
  errores: s.errors,
  intentos: s.attempts,
  mejorPuntaje: s.best,
  rachaActual: s.currentStreak,
  mejorRacha: s.bestStreak,
  segundosJugados: s.timePlayed,
  xp: s.xp,
  monedas: s.coins,
});

const instantaneaDe = (p: Profile): Instantanea => ({
  stats: p.stats as unknown as Record<string, unknown>,
  shop: p.shop as unknown as Record<string, unknown>,
  missions: p.missions as unknown as Record<string, unknown>,
});

/** Sube el progreso del perfil activo si cambió respecto a la última subida. */
export async function subirAhora(): Promise<boolean> {
  const perfil = getActiveProfile(useStore.getState());
  if (!perfil.token) return false;

  const datos = instantaneaDe(perfil);
  const huella = JSON.stringify(datos);
  if (huella === ultimaSubida) return false;

  try {
    await subirProgreso(perfil.token, {
      datos,
      resumen: resumenDe(perfil.stats),
      logros: perfil.stats.achievements,
    });
    ultimaSubida = huella;
    return true;
  } catch {
    return false; // se reintentará en el próximo cambio o al abrir la app
  }
}

/** Programa una subida agrupando los cambios seguidos (partidas, compras…). */
export function programarSubida() {
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    temporizador = null;
    void subirAhora();
  }, RETARDO_MS);
}

/**
 * Fusiona el progreso local con el del servidor para el perfil activo.
 * Devuelve qué ocurrió, para poder informarlo en la interfaz.
 */
export async function sincronizarPerfil(): Promise<"bajado" | "subido" | "sin-cambios" | "sin-cuenta" | "error"> {
  const estado = useStore.getState();
  const perfil = getActiveProfile(estado);
  if (!perfil.token) return "sin-cuenta";
  if (sincronizando) return "sin-cambios";
  sincronizando = true;

  try {
    const remoto = await bajarProgreso(perfil.token);
    const xpRemoto = Number((remoto?.datos?.stats as { xp?: number } | undefined)?.xp ?? -1);
    const xpLocal = perfil.stats.xp;

    if (remoto && xpRemoto > xpLocal) {
      // El servidor tiene un progreso más avanzado: se adopta en este dispositivo
      estado.applyRemoteProgress(perfil.id, {
        stats: remoto.datos.stats as unknown as Stats,
        shop: remoto.datos.shop as unknown as ShopState,
        missions: remoto.datos.missions as unknown as MissionsState,
      });
      ultimaSubida = JSON.stringify(remoto.datos);
      return "bajado";
    }

    return (await subirAhora()) ? "subido" : "sin-cambios";
  } catch {
    return "error";
  } finally {
    sincronizando = false;
  }
}

/**
 * Arranca la sincronización automática: fusiona al inicio, reenvía las partidas
 * encoladas y sube la instantánea cada vez que cambia el progreso.
 * Devuelve la función para detenerla.
 */
export function iniciarSincronizacion(): () => void {
  void vaciarCola();
  void sincronizarPerfil();

  // Cualquier cambio en los perfiles (partida, compra, misión) programa una subida
  const desuscribir = useStore.subscribe((estado, anterior) => {
    if (estado.profiles === anterior.profiles) return;
    if (getActiveProfile(estado).token) programarSubida();
  });

  const alVolverLaConexion = () => {
    void vaciarCola();
    void sincronizarPerfil();
  };
  window.addEventListener("online", alVolverLaConexion);

  // Última oportunidad de subir antes de cerrar o cambiar de app
  const alOcultarse = () => {
    if (document.visibilityState === "hidden") void subirAhora();
  };
  document.addEventListener("visibilitychange", alOcultarse);

  return () => {
    desuscribir();
    window.removeEventListener("online", alVolverLaConexion);
    document.removeEventListener("visibilitychange", alOcultarse);
    if (temporizador) clearTimeout(temporizador);
  };
}

/** Se llama al cambiar de jugador: la huella anterior ya no aplica. */
export function reiniciarSincronizacion() {
  ultimaSubida = "";
  void sincronizarPerfil();
}
