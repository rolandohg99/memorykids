import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, CATEGORIES, MODES, SHOP_AVATARS, SHOP_BACKGROUNDS, SHOP_CARDBACKS } from "@/lib/data";
import type { Localized } from "@/lib/types";

/**
 * El contenido educativo es datos, no código: un error aquí (una adivinanza sin
 * respuesta correcta, una categoría con menos cartas de las que pide el modo
 * difícil, una traducción vacía) rompe la partida en runtime sin que TypeScript
 * lo detecte. Estas comprobaciones son la red de seguridad.
 */
const ambosIdiomas = (texto: Localized, contexto: string) => {
  expect(texto.es.trim(), `${contexto} · español`).not.toBe("");
  expect(texto.en.trim(), `${contexto} · inglés`).not.toBe("");
};

describe("categorías", () => {
  it("hay 10 categorías con identificadores únicos", () => {
    expect(CATEGORIES).toHaveLength(10);
    const ids = CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("cada categoría tiene al menos 12 cartas (las del modo difícil)", () => {
    const parejasMax = Math.max(...MODES.map((m) => m.pairs));
    for (const cat of CATEGORIES) {
      expect(cat.cards.length, `${cat.id}`).toBeGreaterThanOrEqual(parejasMax);
    }
  });

  it("las cartas de una categoría no se repiten", () => {
    for (const cat of CATEGORIES) {
      const caras = cat.cards.map((c) => c.face);
      expect(new Set(caras).size, `${cat.id}: caras duplicadas`).toBe(caras.length);
      const ids = cat.cards.map((c) => c.id);
      expect(new Set(ids).size, `${cat.id}: ids duplicados`).toBe(ids.length);
    }
  });

  it("cada carta tiene nombre en español e inglés", () => {
    for (const cat of CATEGORIES) {
      for (const carta of cat.cards) {
        expect(carta.label.trim(), `${cat.id}/${carta.id} español`).not.toBe("");
        expect(carta.en.trim(), `${cat.id}/${carta.id} inglés`).not.toBe("");
      }
    }
  });

  it("los nombres de categoría están en ambos idiomas", () => {
    for (const cat of CATEGORIES) ambosIdiomas(cat.name, `categoría ${cat.id}`);
  });
});

describe("adivinanzas", () => {
  it("cada categoría tiene al menos una", () => {
    for (const cat of CATEGORIES) {
      expect(cat.riddles.length, `${cat.id}`).toBeGreaterThan(0);
    }
  });

  it("tienen entre 2 y 4 opciones y un índice correcto válido", () => {
    for (const cat of CATEGORIES) {
      cat.riddles.forEach((r, i) => {
        const donde = `${cat.id}#${i}`;
        expect(r.options.length, `${donde}: nº de opciones`).toBeGreaterThanOrEqual(2);
        expect(r.options.length, `${donde}: nº de opciones`).toBeLessThanOrEqual(4);
        expect(r.correct, `${donde}: índice correcto`).toBeGreaterThanOrEqual(0);
        expect(r.correct, `${donde}: índice correcto`).toBeLessThan(r.options.length);
      });
    }
  });

  it("pregunta, explicación y opciones están en ambos idiomas", () => {
    for (const cat of CATEGORIES) {
      cat.riddles.forEach((r, i) => {
        ambosIdiomas(r.question, `${cat.id}#${i} pregunta`);
        ambosIdiomas(r.explanation, `${cat.id}#${i} explicación`);
        r.options.forEach((o, j) => ambosIdiomas(o.text, `${cat.id}#${i} opción ${j}`));
      });
    }
  });

  it("no repiten el texto de una opción dentro de la misma adivinanza", () => {
    for (const cat of CATEGORIES) {
      cat.riddles.forEach((r, i) => {
        const textos = r.options.map((o) => o.text.es.toLowerCase());
        expect(new Set(textos).size, `${cat.id}#${i}: opciones repetidas`).toBe(textos.length);
      });
    }
  });
});

describe("logros y tienda", () => {
  it("los logros tienen id único y textos en ambos idiomas", () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of ACHIEVEMENTS) {
      ambosIdiomas(a.name, `logro ${a.id} nombre`);
      ambosIdiomas(a.description, `logro ${a.id} descripción`);
    }
  });

  it("cada sección de la tienda tiene un artículo gratuito de partida", () => {
    for (const [nombre, lista] of [
      ["avatares", SHOP_AVATARS],
      ["fondos", SHOP_BACKGROUNDS],
      ["reversos", SHOP_CARDBACKS],
    ] as const) {
      expect(lista.some((x) => x.cost === 0), `${nombre}: ninguno gratuito`).toBe(true);
      for (const item of lista) {
        ambosIdiomas(item.name, `${nombre}/${item.id}`);
        expect(item.cost, `${nombre}/${item.id}: costo negativo`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("los modos declaran parejas y tiempo coherentes", () => {
    for (const m of MODES) {
      expect(m.pairs).toBeGreaterThan(0);
      ambosIdiomas(m.name, `modo ${m.id} nombre`);
      ambosIdiomas(m.description, `modo ${m.id} descripción`);
      if (m.time !== null) expect(m.time).toBeGreaterThan(0);
    }
  });
});
