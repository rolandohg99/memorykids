"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { levelForXp } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useStore } from "@/lib/store";

const LIMIT_OPTIONS = [
  { value: 0, label: "Sin límite" },
  { value: 15, label: "15 min/día" },
  { value: 30, label: "30 min/día" },
  { value: 60, label: "60 min/día" },
];

const fmtTime = (secs: number) => {
  const h = Math.floor(secs / 3600);
  const m = Math.round((secs % 3600) / 60);
  return h > 0 ? `${h}h ${m}min` : `${m} min`;
};

/**
 * Zona de padres con "puerta anti-niños": una multiplicación simple
 * que un peque de 4-10 años normalmente no resuelve al instante.
 */
export default function ParentsPage() {
  const profiles = useStore((s) => s.profiles);
  const sessionLimitMin = useStore((s) => s.settings.sessionLimitMin);
  const setSetting = useStore((s) => s.setSetting);
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState("");
  const [failed, setFailed] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const gate = useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 6); // 3..8
    const b = 3 + Math.floor(Math.random() * 6);
    return { a, b, result: a * b };
  }, []);

  if (!mounted) return <div className="min-h-dvh" />;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label="Volver al inicio"
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">👨‍👩‍👧 Zona de padres</h1>
      </div>

      {!unlocked ? (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="kids-panel mx-auto max-w-sm p-6 text-center">
          <div className="text-5xl" aria-hidden>🔐</div>
          <p className="mt-2 text-lg font-black text-slate-700 dark:text-white">Solo para adultos</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">
            Resuelve para entrar: ¿cuánto es {gate.a} × {gate.b}?
          </p>
          <input
            type="number"
            inputMode="numeric"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="mt-3 w-full rounded-2xl border-4 border-violet-200 bg-white px-4 py-3 text-center text-2xl font-black text-slate-700 outline-none focus:border-violet-400 dark:bg-slate-800 dark:text-white"
            aria-label={`¿Cuánto es ${gate.a} por ${gate.b}?`}
          />
          {failed && <p className="mt-2 text-sm font-bold text-rose-500">Respuesta incorrecta, intenta de nuevo.</p>}
          <button
            type="button"
            onClick={() => {
              if (Number(answer) === gate.result) {
                sfx.riddleOk();
                setUnlocked(true);
              } else {
                sfx.wrong();
                setFailed(true);
                setAnswer("");
              }
            }}
            className="btn-3d mt-4 w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-xl"
          >
            Entrar
          </button>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Límite de tiempo */}
          <div className="kids-panel p-5">
            <h2 className="text-xl font-black text-slate-700 dark:text-white">⏳ Límite de juego diario</h2>
            <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-300">
              Al alcanzar el límite, la app invita al niño a descansar hasta el día siguiente.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {LIMIT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setSetting("sessionLimitMin", opt.value);
                  }}
                  className={`rounded-full px-4 py-2 text-base font-black shadow transition ${
                    sessionLimitMin === opt.value
                      ? "bg-violet-500 text-white scale-105"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200"
                  }`}
                  aria-pressed={sessionLimitMin === opt.value}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Resumen por perfil */}
          <div className="kids-panel p-5">
            <h2 className="mb-3 text-xl font-black text-slate-700 dark:text-white">📈 Progreso de cada jugador</h2>
            <div className="flex flex-col gap-3">
              {profiles.map((p) => {
                const s = p.stats;
                const accuracy = s.attempts > 0 ? Math.round((s.pairs / s.attempts) * 100) : 0;
                const riddleAcc = s.riddlesTotal > 0 ? Math.round((s.riddlesOk / s.riddlesTotal) * 100) : 0;
                return (
                  <div key={p.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                    <p className="text-lg font-black text-slate-700 dark:text-white">
                      {p.emoji} {p.name} · Nivel {levelForXp(s.xp)}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm font-bold text-slate-600 dark:text-slate-300 sm:grid-cols-3">
                      <span>🎮 {s.games} partidas</span>
                      <span>🏆 {s.wins} victorias</span>
                      <span>🎯 {accuracy}% precisión</span>
                      <span>🧠 {riddleAcc}% adivinanzas</span>
                      <span>⏱ {fmtTime(s.timePlayed)} en total</span>
                      <span>🔥 {s.dayStreak} días seguidos</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-center text-sm font-bold text-white/80">
            Para borrar el progreso de un jugador: Configuración → Restablecer (con su perfil activo).
          </p>
        </div>
      )}
    </main>
  );
}
