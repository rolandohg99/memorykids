"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMascotEmoji } from "@/lib/store";
import { useEffect, useState } from "react";

interface Props {
  message: string;
  size?: "sm" | "lg";
}

/** La mascota guía (equipable en la tienda) que habla con globos de texto. */
export default function Mascot({ message, size = "lg" }: Props) {
  const emoji = useMascotEmoji();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const emojiSize = size === "lg" ? "text-7xl md:text-8xl" : "text-5xl";

  return (
    <div className="flex items-end gap-2" aria-live="polite">
      <motion.div
        className={`${emojiSize} drop-shadow-lg animate-float`}
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 15 }}
        role="img"
        aria-label="Tu mascota guía"
      >
        {mounted ? emoji : "🦉"}
      </motion.div>
      {/*
        Sin `mode="wait"`: con esa opción el globo nuevo espera a que termine la
        animación de salida del anterior y, si esa salida se interrumpe (por
        ejemplo al cambiar de idioma justo tras montar), el mensaje se queda
        congelado en el anterior.
      */}
      <AnimatePresence initial={false}>
        <motion.div
          key={message}
          initial={{ opacity: 0, scale: 0.6, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative mb-4 max-w-[240px] rounded-3xl rounded-bl-md bg-white px-4 py-3 text-base font-bold text-slate-700 shadow-lg md:text-lg dark:bg-slate-800 dark:text-white [&:not(:last-child)]:hidden"
        >
          {message}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
