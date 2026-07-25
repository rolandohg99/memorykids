"use client";

import confetti from "canvas-confetti";

/** Ráfaga pequeña: pareja encontrada o adivinanza correcta. */
export function smallBurst() {
  confetti({
    particleCount: 40,
    spread: 70,
    origin: { y: 0.6 },
    scalar: 0.9,
    colors: ["#f59e0b", "#ec4899", "#8b5cf6", "#22c55e", "#3b82f6"],
  });
}

/** Celebración grande: victoria. */
export function bigCelebration() {
  const end = Date.now() + 1800;
  const colors = ["#f59e0b", "#ec4899", "#8b5cf6", "#22c55e", "#3b82f6", "#ef4444"];
  (function frame() {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0 }, colors });
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, scalar: 1.1, colors });
}
