"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useActiveProfile, useStore } from "@/lib/store";
import { todayKey } from "@/lib/data";

/** Panel de misiones diarias con barras de progreso (se renuevan cada día). */
export default function MissionsPanel() {
  const profile = useActiveProfile();
  const refreshMissions = useStore((s) => s.refreshMissions);

  useEffect(() => {
    refreshMissions();
  }, [refreshMissions]);

  const missions = profile.missions.date === todayKey() ? profile.missions.missions : [];
  if (missions.length === 0) return null;

  return (
    <div className="kids-panel w-full p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-700 dark:text-white">🎯 Misiones de hoy</h2>
        {profile.stats.dayStreak > 1 && (
          <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-black text-orange-600 dark:bg-orange-900/50 dark:text-orange-300">
            🔥 {profile.stats.dayStreak} días seguidos
          </span>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {missions.map((m) => (
          <div key={m.id} className="flex items-center gap-2">
            <span className="w-8 text-2xl" aria-hidden>
              {m.done ? "✅" : m.emoji}
            </span>
            <div className="flex-1">
              <div className="flex justify-between text-sm font-bold text-slate-600 dark:text-slate-300">
                <span className={m.done ? "line-through opacity-60" : ""}>{m.description}</span>
                <span>
                  {m.done ? `+${m.reward} 🪙` : `${m.progress}/${m.target}`}
                </span>
              </div>
              <div
                className="mt-0.5 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                role="progressbar"
                aria-valuenow={m.progress}
                aria-valuemin={0}
                aria-valuemax={m.target}
                aria-label={m.description}
              >
                <motion.div
                  className={`h-full rounded-full ${
                    m.done ? "bg-gradient-to-r from-green-400 to-emerald-500" : "bg-gradient-to-r from-amber-400 to-orange-500"
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(m.progress / m.target) * 100}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
