"use client";

/**
 * Motor de sonido sintetizado con Web Audio API.
 * No requiere descargar archivos: los efectos se generan al vuelo,
 * lo que mantiene la app ligera y funcional sin conexión.
 */

let ctx: AudioContext | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = "sine", volume = 0.18) {
  const ac = getCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + start);
  gain.gain.linearRampToValueAtTime(volume, ac.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + duration + 0.05);
}

function isSoundOn(): boolean {
  try {
    const raw = localStorage.getItem("memoria-kids");
    if (!raw) return true;
    return JSON.parse(raw)?.state?.settings?.sound !== false;
  } catch {
    return true;
  }
}

export const sfx = {
  flip() {
    if (!isSoundOn()) return;
    tone(600, 0, 0.08, "triangle", 0.12);
    tone(900, 0.04, 0.08, "triangle", 0.08);
  },
  click() {
    if (!isSoundOn()) return;
    tone(500, 0, 0.06, "square", 0.06);
  },
  match() {
    if (!isSoundOn()) return;
    tone(523, 0, 0.12, "triangle");
    tone(659, 0.1, 0.12, "triangle");
    tone(784, 0.2, 0.2, "triangle");
  },
  wrong() {
    if (!isSoundOn()) return;
    tone(300, 0, 0.15, "sawtooth", 0.08);
    tone(220, 0.12, 0.25, "sawtooth", 0.08);
  },
  riddleOk() {
    if (!isSoundOn()) return;
    tone(523, 0, 0.1, "triangle");
    tone(659, 0.08, 0.1, "triangle");
    tone(784, 0.16, 0.1, "triangle");
    tone(1047, 0.24, 0.3, "triangle");
  },
  win() {
    if (!isSoundOn()) return;
    const melody = [523, 587, 659, 784, 880, 1047];
    melody.forEach((f, i) => tone(f, i * 0.12, 0.25, "triangle", 0.2));
    melody.forEach((f, i) => tone(f * 2, i * 0.12 + 0.06, 0.15, "sine", 0.06));
  },
  lose() {
    if (!isSoundOn()) return;
    tone(392, 0, 0.25, "triangle", 0.14);
    tone(330, 0.22, 0.25, "triangle", 0.14);
    tone(262, 0.44, 0.5, "triangle", 0.14);
  },
};

/** Melodía de fondo suave generada proceduralmente. */
export function startMusic() {
  if (musicTimer) return;
  const notes = [262, 330, 392, 330, 294, 349, 440, 349, 262, 330, 392, 523];
  let i = 0;
  musicTimer = setInterval(() => {
    try {
      const raw = localStorage.getItem("memoria-kids");
      const on = raw ? JSON.parse(raw)?.state?.settings?.music !== false : true;
      if (!on) return;
    } catch {
      /* seguir sonando por defecto */
    }
    tone(notes[i % notes.length], 0, 0.5, "sine", 0.035);
    tone(notes[i % notes.length] / 2, 0, 0.6, "sine", 0.02);
    i++;
  }, 600);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

/** Tonos del minijuego Simon: una nota distinta por botón (0-3). */
export function simonTone(index: number) {
  if (!isSoundOn()) return;
  const notes = [330, 392, 494, 587];
  tone(notes[index] ?? 330, 0, 0.35, "triangle", 0.22);
}

/**
 * Voz sin condición de ajustes: es parte de la mecánica
 * (modo sonido, vocabulario en inglés), no una preferencia.
 */
export function say(text: string, lang = "es-ES") {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.95;
    utter.pitch = 1.15;
    window.speechSynthesis.speak(utter);
  } catch {
    /* voz no disponible */
  }
}

/** Narración por voz (accesibilidad) usando la API de síntesis de voz. */
export function speak(text: string) {
  try {
    const raw = localStorage.getItem("memoria-kids");
    const on = raw ? JSON.parse(raw)?.state?.settings?.narration === true : false;
    if (!on || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "es-ES";
    utter.rate = 0.95;
    utter.pitch = 1.15;
    window.speechSynthesis.speak(utter);
  } catch {
    /* narración no disponible */
  }
}
