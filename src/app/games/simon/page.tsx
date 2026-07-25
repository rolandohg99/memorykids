"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Mascot from "@/components/Mascot";
import { ACHIEVEMENTS, CATEGORIES, mascotPhrase } from "@/lib/data";
import { sfx, simonTone } from "@/lib/audio";
import { bigCelebration } from "@/lib/confetti";
import { missionText, useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { Mission } from "@/lib/types";

const MAX_LEVEL = 10;
const BUTTON_STYLES = [
  "from-rose-400 to-red-500",
  "from-amber-300 to-yellow-500",
  "from-green-400 to-emerald-600",
  "from-sky-400 to-blue-600",
];

type Phase = "idle" | "showing" | "input" | "over" | "win";

/** Minijuego Simon Dice: repite la secuencia de sonidos y colores. */
export default function SimonPage() {
  const recordMinigame = useStore((s) => s.recordMinigame);
  const { t, tl, locale } = useT();
  const [faces, setFaces] = useState<string[]>([]);
  const [seq, setSeq] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [active, setActive] = useState<number | null>(null);
  const [playerPos, setPlayerPos] = useState(0);
  const [mascotMsg, setMascotMsg] = useState("");
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [doneMissions, setDoneMissions] = useState<Mission[]>([]);
  const timeouts = useRef<ReturnType<typeof setTimeout>[]>([]);
  const recorded = useRef(false);

  const level = seq.length; // nivel actual = largo de la secuencia
  const completed = phase === "win" ? MAX_LEVEL : Math.max(0, level - 1);
  const score = completed * 40;

  const clearTimers = () => {
    timeouts.current.forEach(clearTimeout);
    timeouts.current = [];
  };

  const setup = useCallback(() => {
    clearTimers();
    const cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    setFaces([...cat.cards].sort(() => Math.random() - 0.5).slice(0, 4).map((cd) => cd.face));
    setSeq([]);
    setPhase("idle");
    setActive(null);
    setPlayerPos(0);
    setNewAchievements([]);
    setDoneMissions([]);
    setMascotMsg(t.minigames.watchAndRepeat);
    recorded.current = false;
  }, []);

  useEffect(() => {
    setup();
    return clearTimers;
  }, [setup]);

  /** Reproduce la secuencia iluminando los botones con su tono. */
  const playSequence = (sequence: number[]) => {
    setPhase("showing");
    setPlayerPos(0);
    sequence.forEach((btn, i) => {
      timeouts.current.push(
        setTimeout(() => {
          setActive(btn);
          simonTone(btn);
          timeouts.current.push(setTimeout(() => setActive(null), 380));
        }, 700 * i + 600)
      );
    });
    timeouts.current.push(
      setTimeout(() => {
        setPhase("input");
        setMascotMsg(t.minigames.yourTurn);
      }, 700 * sequence.length + 650)
    );
  };

  const nextLevel = (current: number[]) => {
    const extended = [...current, Math.floor(Math.random() * 4)];
    setSeq(extended);
    setMascotMsg(t.minigames.levelMusic(extended.length));
    playSequence(extended);
  };

  const start = () => {
    sfx.click();
    nextLevel([]);
  };

  const finish = (won: boolean) => {
    if (recorded.current) return;
    recorded.current = true;
    const finalCompleted = won ? MAX_LEVEL : Math.max(0, seq.length - 1);
    const outcome = recordMinigame({
      game: "simon",
      score: finalCompleted * 40,
      won,
      best: finalCompleted,
    });
    setNewAchievements(outcome.newAchievements);
    setDoneMissions(outcome.completedMissions);
    setPhase(won ? "win" : "over");
    if (won) {
      sfx.win();
      bigCelebration();
      setMascotMsg(t.minigames.perfectMemory);
    } else {
      sfx.lose();
      setMascotMsg(mascotPhrase(locale, "almost"));
    }
  };

  const press = (i: number) => {
    if (phase !== "input") return;
    setActive(i);
    simonTone(i);
    setTimeout(() => setActive(null), 250);

    if (seq[playerPos] !== i) {
      finish(false);
      return;
    }
    const nextPos = playerPos + 1;
    if (nextPos < seq.length) {
      setPlayerPos(nextPos);
      return;
    }
    // Secuencia completa
    if (seq.length >= MAX_LEVEL) {
      finish(true);
      return;
    }
    setPhase("showing");
    setMascotMsg(mascotPhrase(locale, "keepGoing"));
    timeouts.current.push(setTimeout(() => nextLevel(seq), 900));
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-6 md:px-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <Link
          href="/games"
          className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg"
          aria-label={t.minigames.backToGames}
          onClick={() => sfx.click()}
        >
          ⬅
        </Link>
        <h1 className="text-2xl font-black text-white drop-shadow-md md:text-3xl">🎵 {t.minigames.simonName}</h1>
        <div className="kids-panel px-3 py-2 text-lg font-black text-violet-500">
          {t.common.level(Math.max(level, 1))}
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-sm grid-cols-2 gap-3">
        {faces.map((face, i) => (
          <motion.button
            key={i}
            type="button"
            onClick={() => press(i)}
            whileTap={phase === "input" ? { scale: 0.92 } : undefined}
            animate={active === i ? { scale: 1.08 } : { scale: 1 }}
            className={`flex aspect-square items-center justify-center rounded-3xl bg-gradient-to-br text-6xl shadow-xl border-4 transition-all md:text-7xl ${BUTTON_STYLES[i]} ${
              active === i ? "border-white brightness-125 ring-4 ring-yellow-300" : "border-white/50"
            } ${phase !== "input" ? "cursor-default" : ""}`}
            aria-label={t.minigames.buttonAria(i + 1)}
            disabled={phase !== "input"}
          >
            <span aria-hidden className="drop-shadow-lg">{face}</span>
          </motion.button>
        ))}
      </div>

      {phase === "idle" && (
        <button
          type="button"
          onClick={start}
          className="btn-3d mx-auto mt-6 bg-gradient-to-r from-green-400 to-emerald-500 px-10 py-4 text-2xl"
        >
          {t.minigames.start}
        </button>
      )}

      <div className="mt-5 flex justify-center md:justify-start">
        <Mascot message={mascotMsg} size="sm" />
      </div>

      {(phase === "over" || phase === "win") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.5, y: 80 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            className="kids-panel w-full max-w-md p-8 text-center"
            role="dialog"
            aria-modal="true"
          >
            <div className="text-7xl animate-float" aria-hidden>
              {phase === "win" ? "🏆" : "🎵"}
            </div>
            <h2 className="mt-2 text-3xl font-black text-violet-600 dark:text-violet-300">
              {phase === "win" ? t.minigames.maxLevel : t.minigames.gameOver}
            </h2>
            <p className="mt-2 text-xl font-black text-slate-600 dark:text-slate-200">
              {t.minigames.reached(completed, score)}
            </p>

            {doneMissions.length > 0 && (
              <div className="mt-4 rounded-2xl bg-gradient-to-r from-green-100 to-emerald-100 p-3 dark:from-green-900/40 dark:to-emerald-900/40">
                <p className="font-black text-emerald-700 dark:text-emerald-200">{t.game.missionDone}</p>
                {doneMissions.map((m) => (
                  <p key={m.id} className="font-bold text-emerald-600 dark:text-emerald-300">
                    {m.emoji} {missionText(t, m)} · +{m.reward} 🪙
                  </p>
                ))}
              </div>
            )}
            {newAchievements.length > 0 && (
              <div className="mt-4 rounded-2xl bg-gradient-to-r from-yellow-100 to-amber-100 p-3 dark:from-yellow-900/40 dark:to-amber-900/40">
                <p className="font-black text-amber-700 dark:text-amber-200">{t.game.newAchievement}</p>
                {newAchievements.map((id) => {
                  const a = ACHIEVEMENTS.find((x) => x.id === id);
                  return (
                    <p key={id} className="font-bold text-amber-600 dark:text-amber-300">
                      {a?.emoji} {a ? tl(a.name) : id}
                    </p>
                  );
                })}
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setup();
                }}
                className="btn-3d bg-gradient-to-r from-green-400 to-emerald-500 px-4 py-3 text-xl"
              >
                🔄 {t.common.playAgain}
              </button>
              <Link
                href="/games"
                onClick={() => sfx.click()}
                className="btn-3d flex items-center justify-center bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-3 text-xl"
              >
                🎲 {t.common.menu}
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
}
