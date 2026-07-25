"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { levelForXp } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";

const LIMITES = [0, 15, 30, 60];

/**
 * Zona de padres con "puerta anti-niños": una multiplicación simple
 * que un peque de 4-10 años normalmente no resuelve al instante.
 */
export default function ParentsPage() {
  const profiles = useStore((s) => s.profiles);
  const sessionLimitMin = useStore((s) => s.settings.sessionLimitMin);
  const setSetting = useStore((s) => s.setSetting);
  const { t, locale } = useT();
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

  const fmtTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.round((secs % 3600) / 60);
    if (locale === "en") return h > 0 ? `${h}h ${m}min` : `${m} min`;
    return h > 0 ? `${h}h ${m}min` : `${m} min`;
  };

  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label={t.common.backHome}
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{t.parents.title}</h1>
      </div>

      {!unlocked ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="kids-panel mx-auto max-w-sm p-6 text-center"
        >
          <div className="text-5xl" aria-hidden>
            🔐
          </div>
          <p className="mt-2 text-lg font-black text-slate-700 dark:text-white">{t.parents.onlyAdults}</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">{t.parents.solve(gate.a, gate.b)}</p>
          <input
            type="number"
            inputMode="numeric"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="mt-3 w-full rounded-2xl border-4 border-violet-200 bg-white px-4 py-3 text-center text-2xl font-black text-slate-700 outline-none focus:border-violet-400 dark:bg-slate-800 dark:text-white"
            aria-label={t.parents.solveAria(gate.a, gate.b)}
          />
          {failed && <p className="mt-2 text-sm font-bold text-rose-500">{t.parents.wrong}</p>}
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
            {t.parents.enter}
          </button>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Límite de tiempo */}
          <div className="kids-panel p-5">
            <h2 className="text-xl font-black text-slate-700 dark:text-white">{t.parents.limitTitle}</h2>
            <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-300">{t.parents.limitNote}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {LIMITES.map((valor) => (
                <button
                  key={valor}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setSetting("sessionLimitMin", valor);
                  }}
                  className={`rounded-full px-4 py-2 text-base font-black shadow transition ${
                    sessionLimitMin === valor
                      ? "bg-violet-500 text-white scale-105"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200"
                  }`}
                  aria-pressed={sessionLimitMin === valor}
                >
                  {valor === 0 ? t.parents.noLimit : t.parents.minutes(valor)}
                </button>
              ))}
            </div>
          </div>

          {/* Resumen por perfil */}
          <div className="kids-panel p-5">
            <h2 className="mb-3 text-xl font-black text-slate-700 dark:text-white">{t.parents.perPlayer}</h2>
            <div className="flex flex-col gap-3">
              {profiles.map((p) => {
                const s = p.stats;
                const accuracy = s.attempts > 0 ? Math.round((s.pairs / s.attempts) * 100) : 0;
                const riddleAcc = s.riddlesTotal > 0 ? Math.round((s.riddlesOk / s.riddlesTotal) * 100) : 0;
                return (
                  <div key={p.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                    <p className="text-lg font-black text-slate-700 dark:text-white">
                      {p.emoji} {p.name} · {t.common.level(levelForXp(s.xp))}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm font-bold text-slate-600 dark:text-slate-300 sm:grid-cols-3">
                      <span>{t.parents.games(s.games)}</span>
                      <span>{t.parents.wins(s.wins)}</span>
                      <span>{t.parents.accuracy(accuracy)}</span>
                      <span>{t.parents.riddles(riddleAcc)}</span>
                      <span>{t.parents.totalTime(fmtTime(s.timePlayed))}</span>
                      <span>{t.parents.daysStreak(s.dayStreak)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-center text-sm font-bold text-white/80">{t.parents.resetNote}</p>
          <Link
            href="/privacidad"
            onClick={() => sfx.click()}
            className="mx-auto rounded-full bg-white/60 px-5 py-2 text-sm font-bold text-slate-700 shadow hover:bg-white/90 dark:bg-slate-800/70 dark:text-slate-200"
          >
            {t.parents.privacy}
          </Link>
        </div>
      )}
    </main>
  );
}
