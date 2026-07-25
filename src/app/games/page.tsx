"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { sfx } from "@/lib/audio";
import { useT } from "@/lib/i18n";
import { useActiveStats } from "@/lib/store";

/** Menú de minijuegos educativos. */
export default function GamesPage() {
  const stats = useActiveStats();
  const { t } = useT();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const games = [
    {
      href: "/games/intruso",
      emoji: "🕵️",
      name: t.minigames.intrusoName,
      description: t.minigames.intrusoDesc,
      gradient: "from-teal-400 to-cyan-600",
      best: mounted ? t.minigames.intrusoRecord(stats.intrusoBest) : "",
    },
    {
      href: "/games/simon",
      emoji: "🎵",
      name: t.minigames.simonName,
      description: t.minigames.simonDesc,
      gradient: "from-fuchsia-400 to-purple-600",
      best: mounted ? t.minigames.simonRecord(stats.simonBest) : "",
    },
  ];

  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl px-4 py-6 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label={t.common.backHome}
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{t.minigames.title}</h1>
      </div>

      <div className="flex flex-col gap-4">
        {games.map((g, i) => (
          <motion.div key={g.href} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
            <Link
              href={g.href}
              onClick={() => sfx.click()}
              className={`btn-3d flex items-center gap-4 bg-gradient-to-r px-6 py-5 ${g.gradient}`}
            >
              <span className="text-5xl" aria-hidden>
                {g.emoji}
              </span>
              <span className="flex-1 text-left">
                <span className="block text-2xl font-black">{g.name}</span>
                <span className="block text-sm font-bold opacity-90">{g.description}</span>
                {g.best && <span className="block text-xs font-bold opacity-75">{g.best}</span>}
              </span>
              <span className="text-3xl" aria-hidden>
                ▶️
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      <p className="mt-6 text-center text-sm font-bold text-white/80">{t.minigames.note}</p>
    </main>
  );
}
