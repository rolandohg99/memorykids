"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Stars from "@/components/Stars";
import { MODES, levelForXp } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useActiveStats } from "@/lib/store";
import { useCategories } from "@/lib/useCategories";
import type { Category } from "@/lib/types";

/** Selección de categoría, modo de juego y variantes (sonido / 2 jugadores). */
export default function PlayPage() {
  const router = useRouter();
  const stats = useActiveStats();
  const { categories } = useCategories();
  const level = levelForXp(stats.xp);
  const [selected, setSelected] = useState<Category | null>(null);
  const [twoPlayers, setTwoPlayers] = useState(false);
  const [soundMode, setSoundMode] = useState(false);

  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-base font-black shadow-md transition-all ${
      active ? "bg-yellow-300 text-yellow-900 scale-105" : "bg-white/70 text-slate-500 dark:bg-slate-800 dark:text-slate-300"
    }`;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label="Volver al inicio"
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">
          {selected ? "Elige la dificultad" : "Elige una categoría"}
        </h1>
      </div>

      {!selected ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
          {categories.map((cat, i) => {
            const locked = level < cat.unlockLevel;
            const catStars = stats.starsByCategory[cat.id] ?? 0;
            return (
              <motion.button
                key={cat.id}
                type="button"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileTap={!locked ? { scale: 0.94 } : undefined}
                onClick={() => {
                  if (locked) {
                    sfx.wrong();
                    return;
                  }
                  sfx.click();
                  setSelected(cat);
                }}
                className={`btn-3d flex flex-col items-center gap-1 bg-gradient-to-br px-4 py-6 ${cat.gradient} ${
                  locked ? "opacity-60 grayscale" : ""
                }`}
                aria-label={locked ? `${cat.name}, se desbloquea en el nivel ${cat.unlockLevel}` : `Jugar ${cat.name}`}
              >
                <span className="text-5xl md:text-6xl" aria-hidden>
                  {locked ? "🔒" : cat.emoji}
                </span>
                <span className="text-xl font-black md:text-2xl">{cat.name}</span>
                {locked ? (
                  <span className="rounded-full bg-black/30 px-3 py-0.5 text-sm font-bold">
                    Nivel {cat.unlockLevel}
                  </span>
                ) : (
                  <Stars count={catStars} size="text-base" animated={false} />
                )}
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="kids-panel flex items-center gap-3 self-center px-6 py-3 text-2xl font-black text-slate-700"
          >
            <span className="text-4xl" aria-hidden>{selected.emoji}</span> {selected.name}
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setSelected(null);
              }}
              className="ml-2 rounded-full bg-slate-200 px-3 py-1 text-sm font-bold text-slate-600 hover:bg-slate-300"
            >
              Cambiar
            </button>
          </motion.div>

          {/* Variantes de juego */}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className={chip(twoPlayers)}
              onClick={() => {
                sfx.click();
                setTwoPlayers((v) => !v);
              }}
              aria-pressed={twoPlayers}
            >
              👥 2 jugadores {twoPlayers ? "✓" : ""}
            </button>
            <button
              type="button"
              className={chip(soundMode)}
              onClick={() => {
                sfx.click();
                setSoundMode((v) => !v);
              }}
              aria-pressed={soundMode}
            >
              🔊 Modo sonido {soundMode ? "✓" : ""}
            </button>
          </div>
          {twoPlayers && (
            <p className="text-center text-sm font-bold text-white/90">
              Modo fiesta: por turnos en el mismo dispositivo, sin cronómetro. ¡Gana quien encuentre más parejas!
            </p>
          )}
          {soundMode && (
            <p className="text-center text-sm font-bold text-white/90">
              Las cartas 🔊 dicen su nombre en voz alta: une cada sonido con su dibujo.
            </p>
          )}

          {MODES.map((m, i) => (
            <motion.button
              key={m.id}
              type="button"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                sfx.click();
                const extra = `${twoPlayers ? "&players=2" : ""}${soundMode ? "&sound=1" : ""}`;
                router.push(`/play/game?cat=${selected.id}&mode=${m.id}${extra}`);
              }}
              className={`btn-3d flex items-center justify-between bg-gradient-to-r px-6 py-5 ${m.gradient}`}
              aria-label={`Modo ${m.name}: ${m.description}`}
            >
              <span className="flex items-center gap-3 text-2xl font-black md:text-3xl">
                <span className="text-4xl" aria-hidden>{m.emoji}</span> {m.name}
              </span>
              <span className="text-right text-sm font-bold opacity-90 md:text-base">{m.description}</span>
            </motion.button>
          ))}
        </div>
      )}
    </main>
  );
}
