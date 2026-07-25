/**
 * Capturas de pantalla para la ficha de Google Play.
 *
 * Abre el juego REAL en Chrome sin interfaz, lo lleva a cada escena
 * (inicio, partida, adivinanza, victoria, tienda...), captura la pantalla y
 * compone la imagen final 1080x1920 con fondo y titular.
 *
 * Requisitos: el juego corriendo en http://localhost:3000 (npm run dev:all)
 * y Google Chrome instalado. Ejecutar con: npm run capturas
 *
 * Las capturas son del juego funcionando de verdad: Play prohíbe imágenes que
 * no representen la aplicación.
 */
import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SALIDA = join(RAIZ, "brand", "capturas");
const JUEGO = process.env.URL_JUEGO ?? "http://localhost:3000";
const PUERTO_CDP = 9333;

const CHROME = [
  `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
  `${process.env["ProgramFiles(x86)"]}\\Google\\Chrome\\Application\\chrome.exe`,
  `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
].find((r) => r && existsSync(r));

if (!CHROME) {
  console.error("No se encontró Chrome. Instálalo o ajusta la ruta en este script.");
  process.exit(1);
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/** Estado de progreso realista para que las capturas no salgan "vacías". */
const PROGRESO_DEMO = {
  nombre: "DinoVeloz",
  emoji: "🦖",
  stats: {
    games: 24, wins: 19, losses: 5, pairs: 148, riddlesOk: 61, riddlesTotal: 78,
    errors: 44, attempts: 192, best: 1480, currentStreak: 4, bestStreak: 7,
    timePlayed: 2280, perfectGames: 3, fastWins: 5, hardPerfect: 1,
    xp: 1180, coins: 320,
    categoriesPlayed: { animales: 7, frutas: 5, vehiculos: 4, letras: 3, numeros: 2, colores: 3 },
    starsByCategory: { animales: 3, frutas: 3, vehiculos: 2, letras: 2, numeros: 1, colores: 3 },
    stickers: ["animales", "frutas", "colores"],
    achievements: ["first-game", "ten-games", "fifty-pairs", "no-errors", "speedy", "first-purchase"],
    purchases: 2, intrusoBest: 7, simonBest: 5, dayStreak: 5,
    lastPlayed: new Date().toISOString().slice(0, 10),
    secondsToday: 300, secondsDate: new Date().toISOString().slice(0, 10),
  },
  shop: {
    ownedAvatars: ["buho", "perrito", "dino"], ownedBackgrounds: ["default", "oceano"],
    ownedCardBacks: ["default", "estrella"], avatar: "dino", background: "default", cardBack: "estrella",
  },
};

// ---------- Cliente mínimo de Chrome DevTools Protocol ----------

class Cdp {
  #ws;
  #id = 0;
  #pendientes = new Map();

  static async conectar(url) {
    const cdp = new Cdp();
    cdp.#ws = new WebSocket(url);
    await new Promise((res, rej) => {
      cdp.#ws.addEventListener("open", res, { once: true });
      cdp.#ws.addEventListener("error", rej, { once: true });
    });
    cdp.#ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      const p = cdp.#pendientes.get(msg.id);
      if (p) {
        cdp.#pendientes.delete(msg.id);
        msg.error ? p.rej(new Error(msg.error.message)) : p.res(msg.result);
      }
    });
    return cdp;
  }

  enviar(method, params = {}) {
    const id = ++this.#id;
    this.#ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => {
      this.#pendientes.set(id, { res, rej });
      setTimeout(() => rej(new Error(`Sin respuesta de ${method}`)), 30000);
    });
  }

  async evaluar(expression) {
    const r = await this.enviar("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "error en la página");
    return r.result?.value;
  }

  cerrar() {
    this.#ws.close();
  }
}

// ---------- Escenas ----------

const guion = [
  {
    id: "1-inicio",
    titulo: "Aprende jugando,\ncada día",
    url: "/",
    espera: 2600,
  },
  {
    id: "2-categorias",
    titulo: "10 categorías\npara descubrir",
    url: "/play",
    espera: 2200,
  },
  {
    id: "3-partida",
    titulo: "Encuentra\nlas parejas",
    url: "/play/game?cat=animales&mode=normal",
    espera: 6800,
    guionJs: `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const cartas = () => Array.from(document.querySelectorAll('.flip-scene'));
      const caras = cartas().map(c => c.querySelector('.flip-back span:last-child')?.textContent);
      const pares = {}; caras.forEach((f, i) => { (pares[f] ||= []).push(i); });
      const grupos = Object.values(pares);
      // Deja dos parejas resueltas y una carta girada: tablero "en juego"
      for (const [a, b] of grupos.slice(0, 2)) {
        cartas()[a].click(); await wait(350);
        cartas()[b].click(); await wait(1500);
        const cont = Array.from(document.querySelectorAll('[role=dialog] button')).find(x => x.textContent.includes('Continuar'));
        const ops = Array.from(document.querySelectorAll('[role=dialog] button')).filter(x => !x.textContent.includes('Continuar'));
        if (ops.length) { ops[0].click(); await wait(800); }
        const c2 = Array.from(document.querySelectorAll('[role=dialog] button')).find(x => x.textContent.includes('Continuar'));
        (c2 || cont)?.click(); await wait(700);
      }
      if (grupos[2]) { cartas()[grupos[2][0]].click(); await wait(600); }
      return 'listo';
    })()`,
  },
  {
    id: "4-adivinanza",
    titulo: "Adivinanzas que\nenseñan de verdad",
    url: "/play/game?cat=animales&mode=easy",
    espera: 6600,
    guionJs: `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const cartas = () => Array.from(document.querySelectorAll('.flip-scene'));
      const caras = cartas().map(c => c.querySelector('.flip-back span:last-child')?.textContent);
      const pares = {}; caras.forEach((f, i) => { (pares[f] ||= []).push(i); });
      const [a, b] = Object.values(pares)[0];
      cartas()[a].click(); await wait(350);
      cartas()[b].click(); await wait(1800);
      return 'adivinanza abierta';
    })()`,
  },
  {
    id: "5-victoria",
    titulo: "Gana estrellas\ny recompensas",
    url: "/play/game?cat=frutas&mode=easy",
    espera: 6600,
    guionJs: `(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const cartas = () => Array.from(document.querySelectorAll('.flip-scene'));
      const caras = cartas().map(c => c.querySelector('.flip-back span:last-child')?.textContent);
      const pares = {}; caras.forEach((f, i) => { (pares[f] ||= []).push(i); });
      const dlg = () => Array.from(document.querySelectorAll('[role=dialog] button'));
      for (const [a, b] of Object.values(pares)) {
        cartas()[a].click(); await wait(320);
        cartas()[b].click(); await wait(1600);
        const ops = dlg().filter(x => !x.textContent.includes('Continuar'));
        if (ops.length) { ops[0].click(); await wait(800); }
        dlg().find(x => x.textContent.includes('Continuar'))?.click(); await wait(650);
      }
      await wait(1400);
      return 'victoria';
    })()`,
  },
  {
    id: "6-tienda",
    titulo: "Gasta tus monedas\nen la tienda",
    url: "/shop",
    espera: 2200,
  },
  {
    id: "7-progreso",
    titulo: "Los papás siguen\nsu progreso",
    url: "/progress",
    espera: 2600,
  },
];

// ---------- Composición de la imagen final ----------

const ANCHO = 1080;
const ALTO = 1920;
const MARGEN_SUP = 290;
const ANCHO_CAPTURA = 900;
// 900x1600 mantiene el 9:16 exacto de la captura: así no se recorta nada abajo
const ALTO_CAPTURA = 1600;

const escaparXml = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function fondoSvg(titulo) {
  const lineas = titulo.split("\n");
  const textos = lineas
    .map(
      (linea, i) =>
        `<text x="${ANCHO / 2}" y="${125 + i * 78}" font-family="Verdana, DejaVu Sans, sans-serif" font-size="64" font-weight="bold" fill="#ffffff" text-anchor="middle">${escaparXml(linea)}</text>`
    )
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7c3aed"/><stop offset="55%" stop-color="#c026d3"/><stop offset="100%" stop-color="#f472b6"/>
      </linearGradient>
    </defs>
    <rect width="${ANCHO}" height="${ALTO}" fill="url(#g)"/>
    <circle cx="90" cy="${ALTO - 120}" r="46" fill="#ffffff" opacity="0.16"/>
    <circle cx="${ANCHO - 80}" cy="${ALTO - 220}" r="30" fill="#ffffff" opacity="0.14"/>
    ${textos}
  </svg>`);
}

const mascaraRedondeada = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO_CAPTURA}" height="${ALTO_CAPTURA}">
     <rect width="${ANCHO_CAPTURA}" height="${ALTO_CAPTURA}" rx="46" ry="46" fill="#fff"/>
   </svg>`
);

async function componer(bufferCaptura, titulo, destino) {
  const pantalla = await sharp(bufferCaptura)
    .resize(ANCHO_CAPTURA, ALTO_CAPTURA, { fit: "cover", position: "top" })
    .composite([{ input: mascaraRedondeada, blend: "dest-in" }])
    .png()
    .toBuffer();

  await sharp(fondoSvg(titulo))
    .composite([{ input: pantalla, top: MARGEN_SUP, left: (ANCHO - ANCHO_CAPTURA) / 2 }])
    .flatten({ background: "#7c3aed" })
    .png({ compressionLevel: 9 })
    .toFile(destino);
}

// ---------- Ejecución ----------

const perfilTmp = join(tmpdir(), `mk-chrome-${Date.now()}`);
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PUERTO_CDP}`,
    `--user-data-dir=${perfilTmp}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--hide-scrollbars",
    "--mute-audio",
    "--disable-gpu",
    "--window-size=540,960",
    "about:blank",
  ],
  { stdio: "ignore" }
);

const limpiar = async () => {
  chrome.kill();
  await rm(perfilTmp, { recursive: true, force: true }).catch(() => {});
};

try {
  await mkdir(SALIDA, { recursive: true });

  // Esperar a que Chrome levante el puerto de depuración
  let ficha = null;
  for (let i = 0; i < 40 && !ficha; i++) {
    await esperar(300);
    ficha = await fetch(`http://127.0.0.1:${PUERTO_CDP}/json/version`).then((r) => r.json()).catch(() => null);
  }
  if (!ficha) throw new Error("Chrome no abrió el puerto de depuración");
  console.log(`Chrome listo (${ficha.Browser})`);

  const destino = await fetch(`http://127.0.0.1:${PUERTO_CDP}/json/new?about:blank`, { method: "PUT" }).then((r) =>
    r.json()
  );
  const cdp = await Cdp.conectar(destino.webSocketDebuggerUrl);
  await cdp.enviar("Page.enable");
  await cdp.enviar("Runtime.enable");
  await cdp.enviar("Emulation.setDeviceMetricsOverride", {
    width: 540,
    height: 960,
    deviceScaleFactor: 2, // captura final a 1080x1920
    mobile: true,
  });

  // Progreso de ejemplo para que las pantallas muestren la app "viva"
  await cdp.enviar("Page.navigate", { url: JUEGO });
  await esperar(2500);
  await cdp.evaluar(`(() => {
    const p = ${JSON.stringify(PROGRESO_DEMO)};
    const hoy = new Date().toISOString().slice(0, 10);
    const estado = {
      state: {
        settings: { sound: false, music: false, dark: false, narration: false, highContrast: false, english: false, sessionLimitMin: 0 },
        profiles: [{
          id: 'p-demo', name: p.nombre, emoji: p.emoji, stats: p.stats, shop: p.shop,
          missions: { date: hoy, missions: [
            { id: hoy + '-0', type: 'pairs', emoji: '🃏', description: 'Encuentra 10 parejas', target: 10, progress: 7, done: false, reward: 40 },
            { id: hoy + '-1', type: 'riddles', emoji: '🧠', description: 'Acierta 5 adivinanzas', target: 5, progress: 5, done: true, reward: 40 },
            { id: hoy + '-2', type: 'win', emoji: '🏆', description: 'Gana una partida', target: 1, progress: 0, done: false, reward: 30 }
          ] }
        }],
        activeId: 'p-demo'
      },
      version: 2
    };
    localStorage.setItem('memoria-kids', JSON.stringify(estado));
    return 'progreso de ejemplo cargado';
  })()`);

  for (const escena of guion) {
    await cdp.enviar("Page.navigate", { url: JUEGO + escena.url });
    await esperar(escena.espera);
    // El indicador de desarrollo de Next no debe aparecer en la ficha de la tienda
    await cdp.evaluar(`(() => {
      const est = document.createElement('style');
      est.textContent = 'nextjs-portal,[data-nextjs-dev-tools-button],#__next-build-watcher{display:none !important}';
      document.head.appendChild(est);
      return 'indicador oculto';
    })()`);
    if (escena.guionJs) {
      try {
        await cdp.evaluar(escena.guionJs);
      } catch (e) {
        console.warn(`  ⚠ ${escena.id}: el guion falló (${e.message}); se captura igualmente`);
      }
      await esperar(900);
    }
    const { data } = await cdp.enviar("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const bruta = Buffer.from(data, "base64");
    await writeFile(join(SALIDA, `bruta-${escena.id}.png`), bruta);
    const destinoPng = join(SALIDA, `play-${escena.id}.png`);
    await componer(bruta, escena.titulo, destinoPng);
    const meta = await sharp(destinoPng).metadata();
    console.log(`✔ ${escena.id} → ${meta.width}×${meta.height}`);
  }

  cdp.cerrar();
  console.log(`\nCapturas en ${SALIDA}`);
  console.log("  play-*.png   → subir a la ficha de Google Play (1080×1920)");
  console.log("  bruta-*.png  → captura sin marco, por si prefieres otro montaje");
} finally {
  await limpiar();
}
