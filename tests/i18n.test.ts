import { describe, expect, it } from "vitest";
import { STRINGS, VOICE_LANG, missionText } from "@/lib/i18n";
import { MASCOT_PHRASES } from "@/lib/data";
import type { Mission } from "@/lib/types";

/** Recorre el diccionario y devuelve las rutas de todas sus claves. */
function rutas(objeto: Record<string, unknown>, prefijo = ""): string[] {
  return Object.entries(objeto).flatMap(([clave, valor]) => {
    const ruta = prefijo ? `${prefijo}.${clave}` : clave;
    return valor && typeof valor === "object" && !Array.isArray(valor)
      ? rutas(valor as Record<string, unknown>, ruta)
      : [ruta];
  });
}

describe("diccionario de la interfaz", () => {
  it("español e inglés tienen exactamente las mismas claves", () => {
    const es = rutas(STRINGS.es).sort();
    const en = rutas(STRINGS.en).sort();
    expect(en.filter((k) => !es.includes(k)), "sobran en inglés").toEqual([]);
    expect(es.filter((k) => !en.includes(k)), "faltan en inglés").toEqual([]);
  });

  it("ningún texto está vacío y las funciones devuelven texto", () => {
    for (const idioma of ["es", "en"] as const) {
      const recorrer = (objeto: Record<string, unknown>, prefijo = "") => {
        for (const [clave, valor] of Object.entries(objeto)) {
          const ruta = prefijo ? `${prefijo}.${clave}` : clave;
          if (typeof valor === "string") {
            expect(valor.trim(), `${idioma}.${ruta}`).not.toBe("");
          } else if (typeof valor === "function") {
            // Se invoca con valores plausibles: debe producir texto, no "undefined"
            const salida = String((valor as (...args: unknown[]) => string)(1, 2, 3));
            expect(salida.trim(), `${idioma}.${ruta}`).not.toBe("");
            expect(salida, `${idioma}.${ruta} deja un hueco sin rellenar`).not.toContain("undefined");
          } else if (valor && typeof valor === "object") {
            recorrer(valor as Record<string, unknown>, ruta);
          }
        }
      };
      recorrer(STRINGS[idioma]);
    }
  });

  it("cada idioma tiene su código de voz", () => {
    expect(VOICE_LANG.es).toMatch(/^es/);
    expect(VOICE_LANG.en).toMatch(/^en/);
  });
});

describe("frases de la mascota", () => {
  it("los dos idiomas cubren los mismos grupos y ninguno está vacío", () => {
    const gruposEs = Object.keys(MASCOT_PHRASES.es).sort();
    const gruposEn = Object.keys(MASCOT_PHRASES.en).sort();
    expect(gruposEn).toEqual(gruposEs);
    for (const idioma of ["es", "en"] as const) {
      for (const [grupo, frases] of Object.entries(MASCOT_PHRASES[idioma])) {
        expect(frases.length, `${idioma}/${grupo}`).toBeGreaterThan(0);
        for (const f of frases) expect(f.trim(), `${idioma}/${grupo}`).not.toBe("");
      }
    }
  });
});

describe("missionText", () => {
  const base: Mission = {
    id: "x",
    type: "pairs",
    key: "pairs",
    emoji: "🃏",
    target: 10,
    progress: 0,
    done: false,
    reward: 40,
  };

  it("traduce por clave en ambos idiomas", () => {
    expect(missionText(STRINGS.es, base)).toContain("10");
    expect(missionText(STRINGS.en, base)).toContain("10");
    expect(missionText(STRINGS.es, base)).not.toBe(missionText(STRINGS.en, base));
  });

  it("tolera misiones antiguas sin clave, usando su descripción guardada", () => {
    const antigua = { ...base, key: undefined, description: "Encuentra 10 parejas" } as unknown as Mission & {
      description: string;
    };
    // `type` sigue estando: se usa como respaldo de la clave
    expect(missionText(STRINGS.es, antigua)).toContain("10");

    const sinNada = { ...antigua, type: undefined } as unknown as Mission & { description: string };
    expect(missionText(STRINGS.es, sinNada)).toBe("Encuentra 10 parejas");
  });
});
