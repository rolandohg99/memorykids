"use client";

/**
 * Cliente de la API de Memoria Kids.
 *
 * El juego es offline-first: si la API no responde, todo sigue funcionando con
 * el contenido local y el progreso guardado en el dispositivo. Las partidas que
 * no se puedan enviar quedan en una cola y se reintentan más tarde.
 */
import { CATEGORIES } from "./data";
import type { Category, GameResult, Localized, Mode } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

const QUEUE_KEY = "mk-cola-partidas";
const CONTENT_KEY = "mk-contenido";
const TIMEOUT_MS = 6000;

export interface Jugador {
  id: string;
  nombre: string;
  avatar: string;
}

export interface Sesion {
  token: string;
  jugador: Jugador;
  /** Solo al registrarse: código de reingreso, se muestra una única vez. */
  codigo?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

/** fetch con timeout: si la API no está, no bloquea la interfaz del niño. */
async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(body?.message) ? body.message[0] : body?.message;
      throw new ApiError(msg ?? `Error ${res.status}`, res.status);
    }
    return body as T;
  } finally {
    clearTimeout(timer);
  }
}

// ---------- Participantes ----------

export const comprobarNombre = (nombre: string) =>
  request<{ disponible: boolean; motivo?: string }>(
    `/jugadores/disponible?nombre=${encodeURIComponent(nombre)}`
  );

export const registrarJugador = (nombre: string, avatar: string) =>
  request<Sesion>("/jugadores", { method: "POST", body: JSON.stringify({ nombre, avatar }) });

/** Reingreso desde otro dispositivo: el apodo es público, el código no. */
export const entrarJugador = (nombre: string, codigo: string) =>
  request<Sesion>("/jugadores/entrar", { method: "POST", body: JSON.stringify({ nombre, codigo }) });

export const ranking = () =>
  request<
    { xp: number; mejorPuntaje: number; victorias: number; partidas: number; usuario: { nombre: string; avatar: string } }[]
  >("/ranking");

/** ¿Hay API disponible? Se usa para mostrar u ocultar funciones en línea. */
export async function apiViva(): Promise<boolean> {
  try {
    await request("/jugadores/disponible?nombre=__ping__");
    return true;
  } catch (e) {
    return e instanceof ApiError; // respondió (aunque sea con error) = está viva
  }
}

// ---------- Partidas (con cola offline) ----------

const DIFICULTAD: Record<Mode, string> = { easy: "FACIL", normal: "NORMAL", hard: "DIFICIL" };

interface PartidaPendiente {
  token: string;
  cuerpo: Record<string, unknown>;
  intentos: number;
}

const leerCola = (): PartidaPendiente[] => {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "[]");
  } catch {
    return [];
  }
};

const guardarCola = (cola: PartidaPendiente[]) => {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(cola.slice(-50))); // tope de seguridad
  } catch {
    /* almacenamiento lleno: se descarta la cola */
  }
};

export const partidasPendientes = () => leerCola().length;

/**
 * Envía la partida a la API; si falla (sin conexión, API caída), la encola.
 * Nunca lanza: el juego no debe romperse por un problema de red.
 */
export async function enviarPartida(token: string, resultado: GameResult): Promise<"enviada" | "encolada"> {
  const cuerpo = {
    categoriaSlug: resultado.categoryId,
    dificultad: DIFICULTAD[resultado.mode],
    ganada: resultado.won,
    puntaje: resultado.score,
    estrellas: resultado.stars,
    parejas: resultado.pairs,
    errores: resultado.errors,
    intentos: resultado.attempts,
    adivinanzasOk: resultado.riddlesOk,
    adivinanzasTot: resultado.riddlesTotal,
    segundos: resultado.timeUsed,
  };
  try {
    await request("/partidas", { method: "POST", body: JSON.stringify(cuerpo) }, token);
    return "enviada";
  } catch {
    guardarCola([...leerCola(), { token, cuerpo, intentos: 0 }]);
    return "encolada";
  }
}

/** Reintenta las partidas encoladas. Devuelve cuántas se enviaron. */
export async function vaciarCola(): Promise<number> {
  const cola = leerCola();
  if (cola.length === 0) return 0;

  const pendientes: PartidaPendiente[] = [];
  let enviadas = 0;
  for (const item of cola) {
    try {
      await request("/partidas", { method: "POST", body: JSON.stringify(item.cuerpo) }, item.token);
      enviadas++;
    } catch (e) {
      // 401 (token inválido) o 404 (categoría borrada) no se recuperan reintentando
      const permanente = e instanceof ApiError && [400, 401, 403, 404].includes(e.status);
      if (!permanente && item.intentos < 10) {
        pendientes.push({ ...item, intentos: item.intentos + 1 });
      }
    }
  }
  guardarCola(pendientes);
  return enviadas;
}

// ---------- Cuenta de familia (adulto con correo y contraseña) ----------

export interface CuentaAdulto {
  id: string;
  nombre: string;
  email: string | null;
  rol: "NINO" | "PADRE" | "ADMIN";
}

export interface PerfilFamiliar {
  id: string;
  nombre: string;
  avatar: string;
  creadoEn: string;
  estadistica: { partidas: number; victorias: number; xp: number; monedas: number; mejorPuntaje: number } | null;
}

interface SesionAdulto {
  token: string;
  usuario: CuentaAdulto & { esInvitado: boolean };
}

export const registrarCuenta = (email: string, password: string, nombre: string) =>
  request<SesionAdulto>("/auth/registro", { method: "POST", body: JSON.stringify({ email, password, nombre }) });

export const iniciarSesionCuenta = (email: string, password: string) =>
  request<SesionAdulto>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

export const resumenCuenta = (token: string) =>
  request<{ cuenta: CuentaAdulto; perfiles: PerfilFamiliar[] }>("/cuenta", {}, token);

export const crearPerfilFamiliar = (token: string, nombre: string, avatar: string) =>
  request<PerfilFamiliar>("/cuenta/perfiles", { method: "POST", body: JSON.stringify({ nombre, avatar }) }, token);

/** Token con el que juega ese hijo (lo pide el adulto autenticado). */
export const sesionDePerfil = (token: string, perfilId: string) =>
  request<Sesion>(`/cuenta/perfiles/${perfilId}/sesion`, { method: "POST" }, token);

export const eliminarPerfilFamiliar = (token: string, perfilId: string) =>
  request<{ eliminado: boolean }>(`/cuenta/perfiles/${perfilId}`, { method: "DELETE" }, token);

// ---------- Progreso completo (sincronización entre dispositivos) ----------

/** Instantánea del progreso local que viaja al servidor. */
export interface Instantanea {
  stats: Record<string, unknown>;
  shop: Record<string, unknown>;
  missions: Record<string, unknown>;
}

export const bajarProgreso = (token: string) =>
  request<{ datos: Instantanea; actualizadoEn: string } | null>("/progreso", {}, token);

export const subirProgreso = (
  token: string,
  cuerpo: { datos: Instantanea; resumen: Record<string, number>; logros: string[] }
) => request<{ guardado: boolean }>("/progreso", { method: "PUT", body: JSON.stringify(cuerpo) }, token);

// ---------- Contenido (categorías administrables) ----------

interface CategoriaRemota {
  slug: string;
  nombre: string;
  emoji: string;
  nivelRequisito: number;
  gradiente: string;
  cartas: { id: string; etiqueta: string; cara: string }[];
  adivinanzas: {
    id: string;
    pregunta: string;
    explicacion: string;
    respuestas: { texto: string; emoji: string; esCorrecta: boolean }[];
  }[];
}

/**
 * Traducciones del contenido local, para no perderlas al usar la API.
 * La base de datos guarda el contenido solo en español (ver §9 de la
 * documentación técnica), así que el inglés se recupera de aquí cuando el
 * texto coincide; si no, se muestra el español en los dos idiomas.
 */
const INGLES_CARTAS = new Map(
  CATEGORIES.flatMap((cat) => cat.cards.map((c) => [c.label.toLowerCase(), c.en] as const))
);
const CATEGORIAS_LOCALES = new Map(CATEGORIES.map((cat) => [cat.id, cat] as const));
const ADIVINANZAS_LOCALES = new Map(
  CATEGORIES.flatMap((cat) => cat.riddles.map((rd) => [rd.question.es, rd] as const))
);
const OPCIONES_LOCALES = new Map(
  CATEGORIES.flatMap((cat) =>
    cat.riddles.flatMap((rd) => rd.options.map((o) => [o.text.es.toLowerCase(), o.text.en] as const))
  )
);

/** Mismo texto en los dos idiomas: para contenido creado desde el panel. */
const mismo = (texto: string): Localized => ({ es: texto, en: texto });

function aCategoria(r: CategoriaRemota): Category {
  const local = CATEGORIAS_LOCALES.get(r.slug);

  return {
    id: r.slug,
    name: local?.name ?? mismo(r.nombre),
    emoji: r.emoji,
    unlockLevel: r.nivelRequisito,
    gradient: r.gradiente,
    cards: r.cartas.map((c) => ({
      id: c.id,
      face: c.cara,
      label: c.etiqueta,
      en: INGLES_CARTAS.get(c.etiqueta.toLowerCase()) ?? c.etiqueta,
    })),
    riddles: r.adivinanzas.map((a) => {
      const localRiddle = ADIVINANZAS_LOCALES.get(a.pregunta);
      return {
        question: localRiddle?.question ?? mismo(a.pregunta),
        explanation: localRiddle?.explanation ?? mismo(a.explicacion),
        options: a.respuestas.map((res) => ({
          emoji: res.emoji,
          text: { es: res.texto, en: OPCIONES_LOCALES.get(res.texto.toLowerCase()) ?? res.texto },
        })),
        correct: Math.max(0, a.respuestas.findIndex((res) => res.esCorrecta)),
      };
    }),
  };
}

/**
 * Descarga las categorías del servidor y las guarda en caché.
 * Devuelve null si la API no responde o los datos no son utilizables
 * (el llamador se queda entonces con el contenido local).
 */
export async function descargarContenido(): Promise<Category[] | null> {
  try {
    const remotas = await request<CategoriaRemota[]>("/categorias");
    // Una categoría necesita al menos 12 cartas (modo difícil) y 1 adivinanza
    const validas = remotas.filter((r) => r.cartas.length >= 12 && r.adivinanzas.length > 0).map(aCategoria);
    if (validas.length === 0) return null;
    localStorage.setItem(CONTENT_KEY, JSON.stringify(validas));
    return validas;
  } catch {
    return null;
  }
}

/** Contenido cacheado de la última descarga (para arrancar sin esperar a la red). */
export function contenidoEnCache(): Category[] | null {
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Category[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}
