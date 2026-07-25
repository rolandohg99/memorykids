"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ACHIEVEMENTS } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { useT } from "@/lib/i18n";
import { useActiveStats } from "@/lib/store";

/** Pantalla de logros con medallas animadas. */
export default function AchievementsPage() {
  const unlocked = useActiveStats().achievements;
  const { t, tl } = useT();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="min-h-dvh" />;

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
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">
          {t.achievements.title(unlocked.length, ACHIEVEMENTS.length)}
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {ACHIEVEMENTS.map((a, i) => {
          const has = unlocked.includes(a.id);
          const nombre = tl(a.name);
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06, type: "spring", stiffness: 220, damping: 16 }}
              className={`kids-panel flex flex-col items-center p-5 text-center ${has ? "" : "opacity-60"}`}
            >
              <motion.span
                className={`text-6xl ${has ? "drop-shadow-lg" : "grayscale opacity-40"}`}
                animate={has ? { rotate: [0, -8, 8, 0], scale: [1, 1.1, 1] } : undefined}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                role="img"
                aria-label={has ? t.achievements.medalGot(nombre) : t.achievements.medalLocked(nombre)}
              >
                {has ? a.emoji : "🔒"}
              </motion.span>
              <p className="mt-2 text-lg font-black text-slate-700 dark:text-white">{nombre}</p>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">{tl(a.description)}</p>
              {has && (
                <span className="mt-2 rounded-full bg-green-100 px-3 py-0.5 text-sm font-black text-green-600 dark:bg-green-900/50 dark:text-green-300">
                  {t.achievements.got}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>
    </main>
  );
}
