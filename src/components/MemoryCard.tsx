"use client";

import { motion } from "framer-motion";
import { useT } from "@/lib/i18n";
import type { ShopCardBack } from "@/lib/types";

interface Props {
  face: string;
  label: string;
  flipped: boolean;
  matched: boolean;
  disabled: boolean;
  onFlip: () => void;
  isText: boolean; // letras y números se muestran como texto grande
  back: ShopCardBack; // reverso equipado desde la tienda
  golden?: boolean; // pareja dorada sorpresa: puntos dobles
  isAudio?: boolean; // modo sonido: la carta suena en vez de mostrar dibujo
}

/** Carta del juego de memoria con volteo 3D. */
export default function MemoryCard({
  face,
  label,
  flipped,
  matched,
  disabled,
  onFlip,
  isText,
  back,
  golden = false,
  isAudio = false,
}: Props) {
  const { t } = useT();

  return (
    <motion.button
      type="button"
      className="flip-scene aspect-square w-full focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300 rounded-2xl"
      onClick={() => !disabled && !flipped && onFlip()}
      whileTap={!disabled && !flipped ? { scale: 0.93 } : undefined}
      animate={matched ? { scale: [1, 1.15, 1], rotate: [0, 4, -4, 0] } : undefined}
      transition={{ duration: 0.5 }}
      aria-label={flipped ? (isAudio ? t.game.soundCard(label) : label) : t.game.cardFaceDown}
      disabled={disabled && !flipped}
    >
      <div className={`flip-inner ${flipped ? "flipped" : ""}`}>
        {/* Reverso (equipable en la tienda) */}
        <div className={`flip-face bg-gradient-to-br ${back.gradient} shadow-lg border-4 border-white/60`}>
          <span className="text-3xl md:text-4xl select-none" aria-hidden>
            {back.emoji}
          </span>
        </div>
        {/* Cara con el dibujo o el altavoz (modo sonido) */}
        <div
          className={`flip-face flip-back border-4 shadow-lg ${
            matched
              ? "bg-gradient-to-br from-emerald-200 to-green-300 border-emerald-400"
              : golden
                ? "bg-gradient-to-br from-yellow-100 to-amber-200 border-yellow-400 ring-4 ring-yellow-300"
                : "bg-white border-amber-300 dark:bg-slate-100"
          }`}
        >
          {golden && (
            <span className="absolute right-1 top-1 text-base md:text-xl" aria-hidden>
              ✨
            </span>
          )}
          <span
            className={`select-none ${
              isText && !isAudio ? "text-3xl md:text-5xl font-black text-violet-600" : "text-3xl md:text-5xl"
            }`}
            aria-hidden
          >
            {isAudio && !matched ? "🔊" : face}
          </span>
        </div>
      </div>
    </motion.button>
  );
}
