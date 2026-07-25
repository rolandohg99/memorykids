"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { levelForXp, xpProgress, XP_PER_LEVEL } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useT } from "@/lib/i18n";
import { useActiveProfile, useActiveStats } from "@/lib/store";
import { useCategories } from "@/lib/useCategories";
import { ranking as fetchRanking } from "@/lib/api";

function StatTile({ emoji, label, value, color }: { emoji: string; label: string; value: string; color: string }) {
  return (
    <div className={`rounded-3xl p-4 shadow-lg ${color}`}>
      <p className="text-3xl" aria-hidden>
        {emoji}
      </p>
      <p className="mt-1 text-2xl font-black text-white">{value}</p>
      <p className="text-sm font-bold text-white/90">{label}</p>
    </div>
  );
}

/** Pantalla de progreso: estadísticas con gráficos sencillos. */
export default function ProgressPage() {
  const stats = useActiveStats();
  const profile = useActiveProfile();
  const { categories } = useCategories();
  const { t, tl } = useT();
  const [mounted, setMounted] = useState(false);
  const [top, setTop] = useState<Awaited<ReturnType<typeof fetchRanking>> | null>(null);

  useEffect(() => setMounted(true), []);

  // El ranking solo tiene sentido para jugadores registrados en el servidor
  useEffect(() => {
    if (!profile.token) return;
    fetchRanking()
      .then(setTop)
      .catch(() => setTop(null));
  }, [profile.token]);

  if (!mounted) return <div className="min-h-dvh" />;

  const level = levelForXp(stats.xp);
  const progress = (xpProgress(stats.xp) / XP_PER_LEVEL) * 100;
  const accuracy = stats.attempts > 0 ? Math.round((stats.pairs / stats.attempts) * 100) : 0;
  const riddleAccuracy = stats.riddlesTotal > 0 ? Math.round((stats.riddlesOk / stats.riddlesTotal) * 100) : 0;
  const avgTime = stats.games > 0 ? Math.round(stats.timePlayed / stats.games) : 0;
  const maxPlays = Math.max(1, ...Object.values(stats.categoriesPlayed));
  const favorite = categories.reduce(
    (best, cat) =>
      (stats.categoriesPlayed[cat.id] ?? 0) > (stats.categoriesPlayed[best?.id ?? ""] ?? -1) ? cat : best,
    undefined as (typeof categories)[number] | undefined
  );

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
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{t.progress.title}</h1>
      </div>

      {/* Nivel */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="kids-panel mb-4 p-5">
        <div className="flex items-center justify-between">
          <p className="text-2xl font-black text-violet-600 dark:text-violet-300">🎖 {t.common.level(level)}</p>
          <p className="text-xl font-black text-amber-500">{t.progress.coins(stats.coins)}</p>
        </div>
        <div
          className="mt-2 h-5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.progress.progressToNextAria}
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>
        <p className="mt-1 text-sm font-bold text-slate-500 dark:text-slate-300">
          {t.progress.xpToNext(xpProgress(stats.xp), XP_PER_LEVEL, level + 1)}
        </p>
      </motion.div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatTile emoji="🎮" label={t.progress.gamesPlayed} value={`${stats.games}`} color="bg-gradient-to-br from-sky-400 to-blue-500" />
        <StatTile emoji="🏆" label={t.progress.wins} value={`${stats.wins}`} color="bg-gradient-to-br from-green-400 to-emerald-500" />
        <StatTile emoji="🎯" label={t.progress.accuracy} value={`${accuracy}%`} color="bg-gradient-to-br from-amber-400 to-orange-500" />
        <StatTile emoji="🧠" label={t.progress.riddles} value={`${riddleAccuracy}%`} color="bg-gradient-to-br from-violet-400 to-purple-500" />
        <StatTile emoji="🔥" label={t.progress.currentStreak} value={`${stats.currentStreak}`} color="bg-gradient-to-br from-rose-400 to-red-500" />
        <StatTile emoji="👑" label={t.progress.bestScore} value={`${stats.best}`} color="bg-gradient-to-br from-fuchsia-400 to-pink-500" />
        <StatTile emoji="⏱" label={t.progress.avgTime} value={`${avgTime}s`} color="bg-gradient-to-br from-teal-400 to-cyan-500" />
        <StatTile emoji="🃏" label={t.progress.pairsFound} value={`${stats.pairs}`} color="bg-gradient-to-br from-indigo-400 to-blue-600" />
        <StatTile
          emoji="❤️"
          label={t.progress.favorite}
          value={favorite && (stats.categoriesPlayed[favorite.id] ?? 0) > 0 ? favorite.emoji : "—"}
          color="bg-gradient-to-br from-orange-400 to-amber-500"
        />
      </div>

      {/* Gráfico de partidas por categoría */}
      <div className="kids-panel mt-4 p-5">
        <h2 className="mb-3 text-xl font-black text-slate-700 dark:text-white">{t.progress.byCategory}</h2>
        <div className="flex flex-col gap-2">
          {categories.map((cat) => {
            const plays = stats.categoriesPlayed[cat.id] ?? 0;
            return (
              <div key={cat.id} className="flex items-center gap-2">
                <span className="w-8 text-2xl" aria-hidden>
                  {cat.emoji}
                </span>
                <div className="h-6 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                  <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${cat.gradient}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(plays / maxPlays) * 100}%` }}
                    transition={{ duration: 0.7 }}
                    aria-label={t.progress.categoryGames(tl(cat.name), plays)}
                  />
                </div>
                <span className="w-8 text-right font-black text-slate-600 dark:text-slate-200">{plays}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ranking global (solo jugadores registrados) */}
      {profile.token && top && top.length > 0 && (
        <div className="kids-panel mt-4 p-5">
          <h2 className="mb-3 text-xl font-black text-slate-700 dark:text-white">{t.progress.topPlayers}</h2>
          <ol className="grid gap-2">
            {top.slice(0, 10).map((r, i) => {
              const soyYo = r.usuario.nombre === profile.name;
              return (
                <li
                  key={`${r.usuario.nombre}-${i}`}
                  className={`flex items-center justify-between rounded-2xl px-4 py-2 ${
                    soyYo ? "bg-yellow-100 ring-2 ring-yellow-400 dark:bg-yellow-900/40" : "bg-slate-50 dark:bg-slate-800"
                  }`}
                >
                  <span className="font-black text-slate-700 dark:text-white">
                    {["🥇", "🥈", "🥉"][i] ?? `${i + 1}.`} {r.usuario.avatar} {r.usuario.nombre}
                    {soyYo && t.progress.you}
                  </span>
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-300">⭐ {r.xp} XP</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Pegatinas coleccionadas */}
      <div className="kids-panel mt-4 mb-8 p-5">
        <h2 className="mb-3 text-xl font-black text-slate-700 dark:text-white">
          {t.progress.stickers(stats.stickers.length, categories.length)}
        </h2>
        <p className="mb-3 text-sm font-bold text-slate-500 dark:text-slate-300">{t.progress.stickersNote}</p>
        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <span
              key={cat.id}
              className={`text-4xl transition ${
                stats.stickers.includes(cat.id) ? "animate-pop drop-shadow-lg" : "opacity-25 grayscale"
              }`}
              role="img"
              aria-label={
                stats.stickers.includes(cat.id)
                  ? t.progress.stickerGot(tl(cat.name))
                  : t.progress.stickerLocked(tl(cat.name))
              }
            >
              {cat.emoji}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
