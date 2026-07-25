"use client";

/**
 * Sesión del adulto (cuenta de familia).
 *
 * Vive aparte del store del juego: el token del adulto no es el token con el
 * que juegan los niños, y no debe viajar en las peticiones de progreso.
 */
const CLAVE = "mk-cuenta";

export interface SesionGuardada {
  token: string;
  nombre: string;
  email: string | null;
}

export function guardarSesion(sesion: SesionGuardada) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    /* almacenamiento no disponible */
  }
}

export function leerSesion(): SesionGuardada | null {
  try {
    const raw = localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as SesionGuardada) : null;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    /* almacenamiento no disponible */
  }
}
