"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import BigButton from "@/components/BigButton";
import Mascot from "@/components/Mascot";
import MissionsPanel from "@/components/MissionsPanel";
import { levelForXp, xpProgress, XP_PER_LEVEL, randomPhrase, MASCOT_PHRASES } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useActiveProfile } from "@/lib/store";
import { useEffect, useState } from "react";

const FLOATING = ["🐶", "🍎", "🚗", "⭐", "🦖", "🎨", "🌍", "🔢"];

export default function HomePage() {
  const profile = useActiveProfile();
  const [mounted, setMounted] = useState(false);
  // La frase arranca fija y se aleatoriza al montar: si se sorteara durante el
  // render, el HTML generado en el build no coincidiría con el del navegador
  // (error de hidratación).
  const [phrase, setPhrase] = useState(MASCOT_PHRASES.welcome[0]);

  useEffect(() => {
    setMounted(true);
    setPhrase(randomPhrase(MASCOT_PHRASES.welcome));
  }, []);

  const stats = profile.stats;
  const level = levelForXp(stats.xp);
  const progress = (xpProgress(stats.xp) / XP_PER_LEVEL) * 100;

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-4 overflow-hidden px-6 py-8">
      {/* Emojis flotantes decorativos */}
      {FLOATING.map((e, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute text-4xl opacity-40 select-none"
          style={{ left: `${(i * 13 + 5) % 90}%`, top: `${(i * 23 + 8) % 85}%` }}
          animate={{ y: [0, -18, 0], rotate: [0, i % 2 ? 12 : -12, 0] }}
          transition={{ duration: 3.5 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        >
          {e}
        </motion.span>
      ))}

      {/* Perfil activo */}
      {mounted && (
        <Link
          href="/profiles"
          onClick={() => sfx.click()}
          className="kids-panel z-10 flex items-center gap-2 self-center px-5 py-2 text-lg font-black text-slate-700"
          aria-label={`Perfil actual: ${profile.name}. Toca para cambiar de jugador`}
        >
          <span className="text-2xl" aria-hidden>{profile.emoji}</span>
          {profile.name}
          <span className="text-sm font-bold text-violet-500">▾ cambiar</span>
        </Link>
      )}

      {/* Logo */}
      <motion.div
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
        className="kids-panel relative z-10 w-full px-8 py-5 text-center"
      >
        <div className="text-5xl md:text-6xl" aria-hidden>
          🧠✨
        </div>
        <h1 className="mt-1 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 bg-clip-text text-4xl font-black text-transparent md:text-5xl">
          Memoria Kids
        </h1>
        <p className="mt-1 text-base font-bold text-slate-500 dark:text-slate-300">
          ¡Juega, aprende y diviértete!
        </p>

        {/* Nivel del jugador */}
        {mounted && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-sm font-black text-violet-600 dark:text-violet-300">
              <span>Nivel {level}</span>
              <span>🪙 {stats.coins}</span>
            </div>
            <div
              className="mt-1 h-4 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progreso del nivel ${level}`}
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>
        )}
      </motion.div>

      {/* Menú principal */}
      <div className="z-10 flex w-full flex-col gap-3">
        <BigButton href="/play" className="bg-gradient-to-r from-green-400 to-emerald-500" ariaLabel="Jugar memoria">
          ▶️ ¡Jugar!
        </BigButton>
        <div className="grid grid-cols-2 gap-3">
          <BigButton href="/games" className="bg-gradient-to-r from-rose-400 to-pink-500" ariaLabel="Minijuegos">
            🎲 Minijuegos
          </BigButton>
          <BigButton href="/shop" className="bg-gradient-to-r from-yellow-400 to-amber-500" ariaLabel="Tienda">
            🏪 Tienda
          </BigButton>
          <BigButton href="/progress" className="bg-gradient-to-r from-sky-400 to-blue-500" ariaLabel="Ver progreso">
            ⭐ Progreso
          </BigButton>
          <BigButton href="/achievements" className="bg-gradient-to-r from-amber-400 to-orange-500" ariaLabel="Ver logros">
            🏆 Logros
          </BigButton>
        </div>
        <BigButton href="/settings" className="bg-gradient-to-r from-violet-500 to-fuchsia-500" ariaLabel="Configuración">
          ⚙️ Configuración
        </BigButton>
      </div>

      {/* Misiones diarias */}
      {mounted && (
        <div className="z-10 w-full">
          <MissionsPanel />
        </div>
      )}

      <div className="z-10 flex w-full items-end justify-between">
        <Mascot message={phrase} size="sm" />
        <Link
          href="/parents"
          onClick={() => sfx.click()}
          className="rounded-full bg-white/50 px-4 py-2 text-sm font-bold text-slate-600 shadow hover:bg-white/80 dark:bg-slate-800/60 dark:text-slate-300"
        >
          👨‍👩‍👧 Zona de padres
        </Link>
      </div>
    </main>
  );
}
