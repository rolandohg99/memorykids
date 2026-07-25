"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Mascot from "@/components/Mascot";
import { ACHIEVEMENTS, CATEGORIES, cardLabel, mascotPhrase } from "@/lib/data";
import { sfx } from "@/lib/audio";
import { bigCelebration, smallBurst } from "@/lib/confetti";
import { missionText, STRINGS, useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import type { Locale, Mission } from "@/lib/types";

const TOTAL_ROUNDS = 8;

interface Round {
  categoryName: { es: string; en: string };
  options: { face: string; label: string; en: string; isIntruder: boolean }[];
}

function pick<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

/** Genera una ronda: 5 cartas de una categoría + 1 intrusa de otra. */
function makeRound(): Round {
  const catA = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
  const facesA = new Set(catA.cards.map((c) => c.face));
  let intruder: (typeof catA.cards)[number] | null = null;
  while (!intruder) {
    const catB = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    if (catB.id === catA.id) continue;
    const candidate = catB.cards[Math.floor(Math.random() * catB.cards.length)];
    if (!facesA.has(candidate.face)) intruder = candidate;
  }
  const options = [
    ...pick(catA.cards, 5).map((c) => ({ face: c.face, label: c.label, en: c.en, isIntruder: false })),
    { face: intruder.face, label: intruder.label, en: intruder.en, isIntruder: true },
  ].sort(() => Math.random() - 0.5);
  return { categoryName: catA.name, options };
}

/** Minijuego: encuentra el dibujo que no pertenece al grupo. */
export default function IntrusoPage() {
  const recordMinigame = useStore((s) => s.recordMinigame);
  const { t, tl, locale } = useT();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [current, setCurrent] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [mascotMsg, setMascotMsg] = useState("");
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [doneMissions, setDoneMissions] = useState<Mission[]>([]);

  const setup = useCallback(
    (idioma: Locale) => {
      setRounds(Array.from({ length: TOTAL_ROUNDS }, makeRound));
      setCurrent(0);
      setCorrect(0);
      setScore(0);
      setChosen(null);
      setFinished(false);
      setNewAchievements([]);
      setDoneMissions([]);
      setMascotMsg(STRINGS[idioma].minigames.findIntruder);
    },
    []
  );

  useEffect(() => setup(locale), [setup, locale]);

  const round = rounds[current];

  const choose = (i: number) => {
    if (chosen !== null || !round) return;
    setChosen(i);
    const hit = round.options[i].isIntruder;
    const newCorrect = correct + (hit ? 1 : 0);
    const newScore = score + (hit ? 50 : 0);
    if (hit) {
      sfx.match();
      smallBurst();
      setCorrect(newCorrect);
      setScore(newScore);
      setMascotMsg(mascotPhrase(locale, "detective"));
    } else {
      sfx.wrong();
      const intruso = round.options.find((o) => o.isIntruder);
      setMascotMsg(t.minigames.itWas(intruso ? cardLabel(intruso, locale) : ""));
    }

    setTimeout(() => {
      if (current + 1 >= TOTAL_ROUNDS) {
        const won = newCorrect >= 6;
        const outcome = recordMinigame({ game: "intruso", score: newScore, won, best: newCorrect });
        setNewAchievements(outcome.newAchievements);
        setDoneMissions(outcome.completedMissions);
        setFinished(true);
        if (won) {
          sfx.win();
          bigCelebration();
        } else {
          sfx.lose();
        }
      } else {
        setCurrent((cIdx) => cIdx + 1);
        setChosen(null);
      }
    }, 1400);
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
        <h1 className="text-2xl font-black text-white drop-shadow-md md:text-3xl">🕵️ {t.minigames.intrusoName}</h1>
        <div className="kids-panel px-3 py-2 text-lg font-black text-amber-500">🏆 {score}</div>
      </div>

      {round && !finished && (
        <>
          <div className="kids-panel mb-4 p-4 text-center">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-300">
              {t.minigames.round(current + 1, TOTAL_ROUNDS)}
            </p>
            <p className="text-xl font-black text-slate-700 dark:text-white">
              {t.minigames.whichIsNot(tl(round.categoryName))}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {round.options.map((opt, i) => {
              let style = "bg-white dark:bg-slate-100";
              if (chosen !== null) {
                if (opt.isIntruder) style = "bg-gradient-to-br from-emerald-200 to-green-300 ring-4 ring-green-400";
                else if (i === chosen) style = "bg-gradient-to-br from-rose-200 to-red-300 opacity-70";
                else style = "bg-white opacity-50 dark:bg-slate-100";
              }
              return (
                <motion.button
                  key={`${current}-${i}`}
                  type="button"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06, type: "spring", stiffness: 260, damping: 18 }}
                  whileTap={chosen === null ? { scale: 0.92 } : undefined}
                  onClick={() => choose(i)}
                  className={`flex aspect-square items-center justify-center rounded-3xl border-4 border-amber-300 text-5xl shadow-lg md:text-6xl ${style}`}
                  aria-label={cardLabel(opt, locale)}
                  disabled={chosen !== null}
                >
                  <span aria-hidden>{opt.face}</span>
                </motion.button>
              );
            })}
          </div>
        </>
      )}

      <div className="mt-5 flex justify-center md:justify-start">
        <Mascot message={mascotMsg} size="sm" />
      </div>

      {finished && (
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
              {correct >= 6 ? "🎉" : "🕵️"}
            </div>
            <h2 className="mt-2 text-3xl font-black text-violet-600 dark:text-violet-300">
              {correct === TOTAL_ROUNDS
                ? t.minigames.perfect
                : correct >= 6
                  ? t.minigames.veryGood
                  : t.minigames.goodTry}
            </h2>
            <p className="mt-2 text-xl font-black text-slate-600 dark:text-slate-200">
              {t.minigames.hits(correct, TOTAL_ROUNDS, score)}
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
                  setup(locale);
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
