"use client";

import { motion } from "framer-motion";
import { useT } from "@/lib/i18n";

interface Props {
  count: number; // 0 a 3
  size?: string;
  animated?: boolean;
}

/** Fila de 3 estrellas con animación de aparición. */
export default function Stars({ count, size = "text-5xl", animated = true }: Props) {
  const { t } = useT();

  return (
    <div className={`flex justify-center gap-2 ${size}`} role="img" aria-label={t.play.starsAria(count)}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          initial={animated ? { scale: 0, rotate: -180 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: animated ? 0.3 + i * 0.35 : 0, type: "spring", stiffness: 200, damping: 12 }}
          className={i < count ? "drop-shadow-lg" : "opacity-30 grayscale"}
        >
          ⭐
        </motion.span>
      ))}
    </div>
  );
}
