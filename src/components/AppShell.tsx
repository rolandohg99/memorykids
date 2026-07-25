"use client";

import { useEffect } from "react";
import { startMusic } from "@/lib/audio";
import { iniciarSincronizacion } from "@/lib/sync";
import { useBackgroundColors, useStore } from "@/lib/store";

/**
 * Aplica el tema (oscuro / alto contraste), el fondo equipado de la tienda,
 * registra el Service Worker (PWA) y arranca la música tras la primera
 * interacción del usuario (los navegadores bloquean el audio automático).
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const dark = useStore((s) => s.settings.dark);
  const highContrast = useStore((s) => s.settings.highContrast);
  const bgColors = useBackgroundColors();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("contrast", highContrast);
  }, [dark, highContrast]);

  // Fondo comprado en la tienda (el modo oscuro conserva su paleta nocturna)
  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.style.removeProperty("--bg-from");
      root.style.removeProperty("--bg-via");
      root.style.removeProperty("--bg-to");
    } else {
      root.style.setProperty("--bg-from", bgColors[0]);
      root.style.setProperty("--bg-via", bgColors[1]);
      root.style.setProperty("--bg-to", bgColors[2]);
    }
  }, [bgColors, dark]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* PWA opcional: continuar sin soporte offline */
      });
    }
    const onFirstTouch = () => {
      startMusic();
      window.removeEventListener("pointerdown", onFirstTouch);
    };
    window.addEventListener("pointerdown", onFirstTouch);

    // Fusiona el progreso con el servidor y lo mantiene sincronizado
    const detenerSincronizacion = iniciarSincronizacion();

    return () => {
      window.removeEventListener("pointerdown", onFirstTouch);
      detenerSincronizacion();
    };
  }, []);

  return <>{children}</>;
}
