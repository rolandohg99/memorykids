/**
 * Genera todos los PNG de la app a partir del arte vectorial de `brand/`.
 * Ejecutar con: npm run iconos
 *
 * Salidas (en public/ salvo el gráfico de la ficha de Play, que va a brand/):
 *  - icon-192.png / icon-512.png        → manifest de la PWA
 *  - icon-maskable-512.png              → icono adaptativo de Android
 *  - apple-touch-icon.png (180)         → iOS
 *  - favicon-32.png                     → pestaña del navegador
 *  - brand/play-icono-512.png           → icono de la ficha de Google Play
 *  - brand/play-grafico-destacado.png   → gráfico destacado 1024x500
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const brand = join(raiz, "brand");
const publico = join(raiz, "public");

const salidas = [
  { origen: "icono.svg", destino: join(publico, "icon-192.png"), tam: 192 },
  { origen: "icono.svg", destino: join(publico, "icon-512.png"), tam: 512 },
  { origen: "icono.svg", destino: join(publico, "apple-touch-icon.png"), tam: 180 },
  { origen: "icono.svg", destino: join(publico, "favicon-32.png"), tam: 32 },
  { origen: "icono.svg", destino: join(brand, "play-icono-512.png"), tam: 512 },
  { origen: "icono-maskable.svg", destino: join(publico, "icon-maskable-512.png"), tam: 512 },
];

await mkdir(publico, { recursive: true });

for (const { origen, destino, tam } of salidas) {
  const svg = await readFile(join(brand, origen));
  await sharp(svg, { density: 384 })
    .resize(tam, tam, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(destino);
  console.log(`✔ ${destino.replace(raiz, ".")} (${tam}×${tam})`);
}

// Gráfico destacado de la ficha de Play (1024 × 500, sin transparencia)
const banner = await readFile(join(brand, "grafico-destacado.svg"));
const destinoBanner = join(brand, "play-grafico-destacado.png");
await sharp(banner, { density: 192 })
  .resize(1024, 500, { fit: "cover" })
  .flatten({ background: "#a5b4fc" })
  .png({ compressionLevel: 9 })
  .toFile(destinoBanner);
console.log(`✔ ${destinoBanner.replace(raiz, ".")} (1024×500)`);

// Comprobación: Play y Android exigen PNG opacos y del tamaño exacto
for (const ruta of [join(publico, "icon-512.png"), join(brand, "play-icono-512.png"), destinoBanner]) {
  const meta = await sharp(ruta).metadata();
  console.log(`   ${ruta.split(/[\\/]/).pop()} → ${meta.width}×${meta.height} ${meta.format}`);
}

await writeFile(
  join(brand, "LEEME.txt"),
  [
    "Arte de marca de Memoria Kids",
    "",
    "icono.svg / icono-maskable.svg / grafico-destacado.svg son las FUENTES.",
    "Los PNG se regeneran con: npm run iconos",
    "",
    "Para la ficha de Google Play necesitas además capturas de pantalla:",
    "mínimo 2 (recomendado 4-8) en formato teléfono, 16:9 o 9:16,",
    "entre 320 y 3840 px de lado. Se toman del juego ya publicado.",
    "",
  ].join("\n"),
  "utf8"
);
console.log("✔ ./brand/LEEME.txt");
