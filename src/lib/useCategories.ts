"use client";

import { useEffect, useState } from "react";
import { contenidoEnCache, descargarContenido } from "./api";
import { CATEGORIES } from "./data";
import type { Category } from "./types";

/**
 * Categorías del juego con estrategia offline-first:
 * 1. Arranca con la caché de la última descarga (o el contenido local).
 * 2. En segundo plano intenta refrescar desde la API (contenido del panel admin).
 * 3. Si la API no responde, se queda con lo que ya tenía. El juego nunca se queda sin contenido.
 */
export function useCategories(): { categories: Category[]; origen: "local" | "servidor" } {
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [origen, setOrigen] = useState<"local" | "servidor">("local");

  useEffect(() => {
    const cache = contenidoEnCache();
    if (cache) {
      setCategories(cache);
      setOrigen("servidor");
    }
    let vivo = true;
    descargarContenido().then((remotas) => {
      if (vivo && remotas) {
        setCategories(remotas);
        setOrigen("servidor");
      }
    });
    return () => {
      vivo = false;
    };
  }, []);

  return { categories, origen };
}

/** Busca una categoría por slug en la lista dada, con respaldo en el contenido local. */
export const findCategory = (categories: Category[], id: string) =>
  categories.find((c) => c.id === id) ?? CATEGORIES.find((c) => c.id === id);
