"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sfx, speak } from "@/lib/audio";
import { smallBurst } from "@/lib/confetti";
import { useT } from "@/lib/i18n";
import type { Riddle } from "@/lib/types";

interface Props {
  riddle: Riddle;
  onClose: (correct: boolean) => void;
}

/** Modal de adivinanza que aparece al encontrar una pareja. */
export default function RiddleModal({ riddle, onClose }: Props) {
  const [chosen, setChosen] = useState<number | null>(null);
  const { t, tl, voiceLang } = useT();
  const answered = chosen !== null;
  const correct = chosen === riddle.correct;

  useEffect(() => {
    speak(t.riddle.speechIntro(tl(riddle.question)), voiceLang);
    // Solo al abrir la adivinanza: no debe repetirse al cambiar de idioma
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riddle]);

  const choose = (i: number) => {
    if (answered) return;
    setChosen(i);
    if (i === riddle.correct) {
      sfx.riddleOk();
      smallBurst();
      speak(t.riddle.speechCorrect, voiceLang);
    } else {
      sfx.wrong();
      speak(
        t.riddle.speechWrong(tl(riddle.options[riddle.correct].text), tl(riddle.explanation)),
        voiceLang
      );
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="dialog"
        aria-modal="true"
        aria-label={t.riddle.dialogAria}
      >
        <motion.div
          className="kids-panel w-full max-w-md p-6 text-center"
          initial={{ scale: 0.5, y: 60 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          <div className="mb-2 text-5xl animate-wiggle" aria-hidden>
            🤔
          </div>
          <h2 className="mb-1 text-xl font-black text-violet-600 dark:text-violet-300">{t.riddle.title}</h2>
          <p className="mb-5 text-lg font-semibold leading-snug text-slate-700 dark:text-slate-200">
            {tl(riddle.question)}
          </p>

          <div className="grid gap-3">
            {riddle.options.map((opt, i) => {
              let style = "bg-gradient-to-r from-sky-400 to-blue-500";
              if (answered) {
                if (i === riddle.correct) style = "bg-gradient-to-r from-green-400 to-emerald-500 ring-4 ring-green-300";
                else if (i === chosen) style = "bg-gradient-to-r from-rose-400 to-red-500 opacity-80";
                else style = "bg-slate-400 opacity-50";
              }
              return (
                <motion.button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  whileTap={!answered ? { scale: 0.95 } : undefined}
                  className={`btn-3d min-h-[56px] px-4 py-3 text-lg md:text-xl ${style}`}
                  disabled={answered}
                >
                  <span className="mr-2 text-2xl" aria-hidden>
                    {opt.emoji}
                  </span>
                  {tl(opt.text)}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {answered && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4">
                {correct ? (
                  <p className="text-xl font-black text-green-600 dark:text-green-400">{t.riddle.correct}</p>
                ) : (
                  <div className="rounded-2xl bg-amber-100 p-3 text-slate-700 dark:bg-amber-900/40 dark:text-amber-100">
                    <p className="font-black">
                      {t.riddle.answerWas(
                        riddle.options[riddle.correct].emoji,
                        tl(riddle.options[riddle.correct].text)
                      )}
                    </p>
                    <p className="mt-1 text-sm font-semibold">{tl(riddle.explanation)}</p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onClose(correct);
                  }}
                  className="btn-3d mt-4 w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-xl"
                >
                  {t.riddle.continueBtn}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
