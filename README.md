# 🧠✨ Memoria Kids

Juego educativo de memoria para niños de **4 a 10 años**: encuentra parejas de cartas, responde adivinanzas, gana estrellas, monedas, pegatinas y logros — con una mascota guía (Lulo el búho 🦉), sonidos, confeti y animaciones.

📚 **Documentación completa**: [Documentación Funcional](docs/DOCUMENTACION-FUNCIONAL.md) (pantallas, reglas de juego, gamificación — para producto/QA) · [Documentación Técnica](docs/DOCUMENTACION-TECNICA.md) (arquitectura, API, base de datos, operación — para desarrolladores) · [Publicar en Google Play](docs/PUBLICAR-EN-GOOGLE-PLAY.md) (checklist de tienda, TWA y requisitos legales para apps infantiles).

## 🚀 Ejecutar

**Todo con un comando** (base de datos + API + juego):

```bash
npm run dev:all
```

Levanta PostgreSQL en Docker, la API en `http://localhost:4000/api` y el juego en `http://localhost:3000`, con logs de ambos procesos etiquetados `[api]` y `[web]`. Requiere haber corrido antes la instalación inicial (abajo) y tener Docker Desktop abierto.

**O por partes — Frontend (el juego funciona solo, sin backend):**

```bash
npm install
npm run dev        # desarrollo → http://localhost:3000
npm run build && npm start   # producción (detén antes el dev server: comparten .next)
npm test                     # 36 pruebas (Vitest); en backend/ hay otras 18
```

**Backend + base de datos (API, ranking y panel admin):**

```bash
docker compose up -d db          # PostgreSQL 16 en Docker
cd backend
npm install
npx prisma migrate dev           # crea las tablas
npx prisma db seed               # contenido + admin (imprime UNA vez una contraseña aleatoria)
npm run build && npm start      # API → http://localhost:4000/api
```

Panel administrativo: `http://localhost:3000/admin` (inicia sesión con la cuenta admin y **cambia la contraseña** desde 🔐 Cuenta).

## 🎮 Qué incluye (Fase 1 — frontend completo y jugable)

| Área | Detalle |
| --- | --- |
| **Modos** | Fácil (4 parejas, sin tiempo), Normal (8 parejas, 2 min, estrellas), Difícil (12 parejas, contrarreloj, bonus de rapidez) |
| **Variantes** | 👥 **2 jugadores** (modo fiesta por turnos en el mismo dispositivo) y 🔊 **Modo sonido** (las cartas dicen su nombre: unir sonido con dibujo) |
| **Mecánica** | Vista previa de 5 s, volteo 3D, rachas, cronómetro pausado durante adivinanzas, **pareja dorada ✨** con puntos dobles |
| **Power-ups** | 👁 Pista (revela el tablero 1,5 s, 15 🪙) y ❄️ +15 s (solo modos con tiempo, 20 🪙) |
| **Adivinanzas** | ~8 por categoría; +100 puntos si acierta, explicación educativa si falla |
| **Categorías** | 10: Animales, Frutas, Vehículos, Letras, Números, Colores, Dinosaurios, Espacio, Países, Objetos — desbloqueables por nivel |
| **Minijuegos** | 🕵️ El Intruso (encuentra el que no pertenece, 8 rondas) y 🎵 Simon Dice (repite secuencias de sonidos, 10 niveles) — dan XP, monedas y misiones |
| **Gamificación** | Puntos, estrellas (0–3), XP y niveles, monedas, pegatinas, 12 logros con medallas animadas, rachas de victorias y **racha de días** 🔥 |
| **Tienda** | 6 mascotas equipables, 5 fondos de pantalla y 5 reversos de carta comprables con monedas |
| **Misiones diarias** | 3 misiones nuevas cada día (parejas, adivinanzas, victorias…) con recompensa automática en monedas |
| **Perfiles** | Varios niños en el mismo dispositivo, cada uno con su progreso, compras y misiones |
| **Zona de padres** | Puerta matemática anti-niños, límite de juego diario (15/30/60 min) y resumen de progreso por hijo |
| **Inglés** | Ajuste "Aprender inglés": al encontrar una pareja muestra y pronuncia la palabra en español e inglés |
| **Mascota** | Guía equipable (búho, perrito, gatito, dino, robot, unicornio) que habla con globos de texto |
| **Sonido** | Efectos sintetizados con Web Audio (voltear, acertar, fallar, ganar, perder) + música de fondo procedural — sin descargar archivos |
| **Estadísticas** | Partidas, victorias, precisión, adivinanzas, racha, mejor puntuación, tiempo promedio, categoría favorita, gráficos de barras |
| **Idiomas** | App completa en **español e inglés** (menús, adivinanzas, logros, misiones, mascota, voz y política de privacidad), con cambio instantáneo |
| **Configuración** | Idioma, sonido, música, modo oscuro, narración por voz, alto contraste, modo bilingüe, restablecer progreso |
| **Accesibilidad** | Botones grandes, `aria-labels`, roles ARIA, foco visible, `prefers-reduced-motion`, narración con síntesis de voz, táctil |
| **PWA** | `manifest.json` + Service Worker (funciona sin conexión, instalable en Android/iOS/escritorio), iconos PNG 192/512/maskable y assets listos para Google Play |
| **Privacidad** | Página pública `/privacidad` (borrador a completar) enlazada desde la Zona de padres |
| **Cuenta de familia** | El adulto se registra con **correo y contraseña** en `/cuenta` y gestiona ahí los perfiles de sus hijos, guardados en la base de datos: entra desde cualquier dispositivo y están todos con su progreso |
| **Participantes** | Registro alternativo sin correo, con **apodo único** (con aviso para adultos de no usar el nombre real) y **código de reingreso** de 8 caracteres mostrado una sola vez; el reingreso desde otro dispositivo exige apodo + código |
| **Sincronización** | Progreso **completo** en la nube (XP, monedas, compras, misiones, logros, récords): se guarda solo tras cada cambio y se recupera en otro dispositivo con 🔑. Sin conexión todo queda en cola y se reintenta. El contenido del panel admin llega al juego con respaldo local |
| **Ranking** | Top 10 de jugadores visible en Progreso, con tu fila resaltada |
| **Persistencia** | Progreso guardado automáticamente en `localStorage` (Zustand persist) |

## 🧱 Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **TailwindCSS** (diseño estilo Duolingo: botones 3D, gradientes, bordes redondeados)
- **Framer Motion** (animaciones a 60 FPS)
- **Zustand** (estado + persistencia)
- **canvas-confetti** (celebraciones)

## 📂 Estructura

```
src/
  app/            # rutas: inicio, play, play/game, games (intruso, simon),
                  # shop, profiles, parents, progress, achievements, settings
  components/     # GameBoard, MemoryCard, RiddleModal, Mascot, Stars,
                  # BigButton, MissionsPanel, AppShell
  lib/
    data.ts       # categorías, cartas ES/EN, adivinanzas, tienda, misiones, logros
    store.ts      # estado persistente por perfil (stats, compras, misiones) + migraciones
    audio.ts      # sonidos sintetizados, tonos de Simon, voz ES/EN
    confetti.ts   # celebraciones
prisma/
  schema.prisma   # esquema PostgreSQL para la Fase 2 (backend)
public/
  manifest.json, sw.js, icon.svg   # PWA
```

## 🗄 Backend (Fase 2 — implementado)

API **NestJS + Prisma + PostgreSQL** en [`backend/`](backend/), con el esquema en [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

| Área | Endpoints |
| --- | --- |
| **Auth (JWT)** | `POST /api/auth/registro` (cuenta de adulto), `POST /api/auth/login`, `POST /api/auth/invitado`, `GET /api/auth/perfil`, `POST /api/auth/cambiar-password` |
| **Cuenta de familia** | `GET /api/cuenta`, `POST /api/cuenta/perfiles`, `POST /api/cuenta/perfiles/:id/sesion`, `DELETE /api/cuenta/perfiles/:id` |
| **Participantes** | `GET /api/jugadores/disponible?nombre=`, `POST /api/jugadores` (apodo único → devuelve el código), `POST /api/jugadores/entrar` (apodo + código) |
| **Contenido** | `GET /api/categorias` (público, con cartas y adivinanzas); CRUD admin de categorías, cartas y adivinanzas con respuestas |
| **Partidas** | `POST /api/partidas` (histórico por categoría), `GET /api/partidas/mias` |
| **Progreso** | `GET/PUT /api/progreso` — instantánea completa del jugador + totales para el ranking + logros |
| **Ranking** | `GET /api/ranking` — top 20 jugadores por XP |
| **Admin** | `GET /api/admin/resumen` (métricas de uso), `GET/DELETE /api/admin/usuarios` |

Seguridad: rutas protegidas con guard JWT (401) y guard de rol ADMIN (403). Validación de entrada con `class-validator`. El seed reutiliza `src/lib/data.ts` como fuente única del contenido.

**Panel administrativo** en `/admin` (frontend): login, métricas de uso, CRUD de cartas y adivinanzas por categoría, ranking y gestión de usuarios. Las cartas aceptan `imagenUrl`/`audioUrl` para contenido multimedia propio.

### Próximos pasos sugeridos

1. **Recuperar el código de reingreso** — hoy, si se pierde, no hay forma de migrar la cuenta: correo opcional del adulto para restablecerlo.
2. **Validar el progreso en servidor** — hoy el cliente es la autoridad (recalcular XP desde el histórico si el ranking llega a tener consecuencias).
3. **Subida real de archivos** — endpoint con multer/S3 para imágenes y audios del panel.
4. Nuevos juegos educativos (rompecabezas, matemáticas, lectura) como rutas que reutilizan la gamificación existente.
