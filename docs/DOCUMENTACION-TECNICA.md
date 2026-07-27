# 🛠 Memoria Kids — Documentación Técnica

> Arquitectura, código, API, base de datos y operación.
> Audiencia: desarrolladores. Para las reglas del producto, ver la [Documentación Funcional](DOCUMENTACION-FUNCIONAL.md).

---

## 1. Visión general

Monorepo con dos aplicaciones y una base de datos:

```
┌─────────────────────────┐         ┌──────────────────────────┐
│  Frontend  (Next.js 15) │  HTTP   │  Backend  (NestJS 11)    │
│  puerto 3000            │ ──────► │  puerto 4000  /api       │
│  · Juego (offline-first)│  JSON   │  · Auth JWT              │
│  · Panel admin /admin   │  +JWT   │  · Contenido / Partidas  │
└─────────────────────────┘         └───────────┬──────────────┘
        │ localStorage                          │ Prisma 6
        ▼                                       ▼
  Progreso local por perfil          ┌──────────────────────────┐
  (Zustand persist, migrable)        │ PostgreSQL 16 (Docker)   │
                                     │ contenedor memoria-kids-db│
                                     └──────────────────────────┘
```

Decisión clave: **el juego es offline-first**. Todo el gameplay funciona sin backend (contenido embebido + localStorage). El backend aporta identidad de participantes, ranking, métricas y administración de contenido. La sincronización es **oportunista**: si la API responde se usa; si no, el juego sigue con lo local (§4).

### Stack

| Capa | Tecnología | Versión |
| --- | --- | --- |
| UI | Next.js (App Router) / React / TypeScript | 15.1 / 19 / 5.7 |
| Estilos | TailwindCSS (dark mode por clase) | 3.4 |
| Animación | Framer Motion | 11 |
| Estado | Zustand + middleware `persist` | 5 |
| Efectos | canvas-confetti, Web Audio API, SpeechSynthesis | — |
| API | NestJS + class-validator | 11 |
| ORM | Prisma | 6 |
| BD | PostgreSQL (Docker, `postgres:16-alpine`) | 16 |
| Auth | JWT (`@nestjs/jwt`), bcryptjs | HS256, 7 días |
| Pruebas | Vitest (jsdom en el frontend, node en el backend) | 2 |

---

## 2. Estructura del repositorio

```
memoria/
├─ docker-compose.yml          # servicio db (PostgreSQL 16 + volumen pgdata)
├─ brand/                      # arte fuente (SVG) + assets de la ficha de Play
├─ android/twa-manifest.json   # plantilla de empaquetado TWA (Bubblewrap)
├─ scripts/
│  ├─ generar-iconos.mjs      # SVG → PNG (npm run iconos)
│  └─ capturar-pantallas.mjs  # capturas de la ficha de Play por CDP (npm run capturas)
├─ vitest.config.ts           # pruebas del frontend (jsdom)
├─ tests/                     # contenido, i18n y progreso (36 pruebas)
├─ package.json                # frontend; script dev:all orquesta todo
├─ tailwind.config.ts          # darkMode:"class", animaciones float/wiggle/pop
├─ public/                     # manifest.json, sw.js, icon.svg  (PWA)
├─ src/
│  ├─ app/                     # rutas (App Router, todas client components)
│  │  ├─ page.tsx              # Inicio
│  │  ├─ play/page.tsx         # selector categoría → variantes → dificultad
│  │  ├─ play/game/page.tsx    # lee query params y monta GameBoard
│  │  ├─ games/{page,intruso,simon}
│  │  ├─ shop/ progress/ achievements/ profiles/ parents/ settings/ privacidad/
│  │  ├─ cuenta/page.tsx       # cuenta de familia: login del adulto + perfiles
│  │  └─ admin/page.tsx        # panel admin (consume la API)
│  ├─ components/
│  │  ├─ GameBoard.tsx         # máquina de estados del juego principal
│  │  ├─ MemoryCard.tsx        # carta con volteo 3D (CSS) y reverso equipable
│  │  ├─ RiddleModal.tsx       # adivinanza modal
│  │  ├─ Mascot.tsx  Stars.tsx  BigButton.tsx  MissionsPanel.tsx
│  │  └─ AppShell.tsx          # tema, fondo equipado, SW, música
│  └─ lib/
│     ├─ types.ts              # tipos compartidos del dominio (incl. Localized)
│     ├─ i18n.ts               # diccionario ES/EN de la interfaz + useT()
│     ├─ data.ts               # ⭐ contenido base (cats/adivinanzas/tienda/misiones/logros)
│     ├─ store.ts              # estado persistente por perfil + migraciones
│     ├─ api.ts                # cliente API: participantes, partidas (cola offline), progreso, contenido
│     ├─ sync.ts               # orquestador: fusión por XP, subida agrupada, disparadores
│     ├─ cuenta.ts             # sesión del adulto (aparte del token de juego)
│     ├─ useCategories.ts      # contenido con estrategia caché → servidor → local
│     ├─ audio.ts              # SFX sintetizados, música, voz
│     └─ confetti.ts
├─ backend/
│  ├─ .env                     # DATABASE_URL, JWT_SECRET, API_PORT, FRONTEND_ORIGIN
│  ├─ vitest.config.ts         # pruebas del backend (node)
│  ├─ tests/                   # identidad y familia (18 pruebas)
│  ├─ prisma/
│  │  ├─ schema.prisma         # 14 modelos (§5.1)
│  │  ├─ migrations/
│  │  └─ seed.ts               # importa contenido desde ../../src/lib/data.ts
│  └─ src/
│     ├─ main.ts               # prefijo /api, CORS, ValidationPipe global
│     ├─ app.module.ts         # JwtModule global + módulos
│     ├─ prisma/               # PrismaService global
│     ├─ auth/                 # controller/service/DTOs + guards
│     ├─ players/              # participantes: apodo único, alta y reingreso con código
│     ├─ family/               # cuentas de familia: adulto + perfiles de sus hijos
│     ├─ progress/             # instantánea completa del progreso + totales derivados
│     ├─ content/              # categorías/cartas/adivinanzas (público + CRUD admin)
│     ├─ games/                # partidas, estadística agregada, ranking
│     └─ admin/                # métricas y usuarios
└─ docs/                       # esta documentación
```

---

## 3. Frontend

### 3.1 Rutas y renderizado

Todas las páginas son **client components** prerenderizadas estáticamente (`○ Static` en el build; 16 rutas, First Load JS ≈ 105–171 kB). No hay data-fetching en servidor: el estado vive en el cliente. `play/game` lee `useSearchParams` (envuelto en `<Suspense>`): `?cat=<slug>&mode=<easy|normal|hard>&players=2&sound=1`.

### 3.2 Estado global (`src/lib/store.ts`)

Zustand con `persist` en `localStorage`, clave **`memoria-kids`**, `version: 2`.

```ts
Store = {
  settings: { locale, sound, music, dark, narration, highContrast, bilingual, sessionLimitMin },
  profiles: Profile[],          // multi-perfil
  activeId: string,
}
Profile = {
  id, name, emoji,
  apiId?, token?, codigo?,      // vínculo con el participante del servidor y su código de reingreso
  stats: Stats,                 // 25+ contadores (games, wins, xp, coins, dayStreak…)
  shop:  { ownedAvatars[], ownedBackgrounds[], ownedCardBacks[], avatar, background, cardBack },
  missions: { date: 'YYYY-MM-DD', missions: Mission[] },
}
```

Puntos importantes:

- **Migración**: `migrate(persisted, version)` convierte el formato v0/v1 (`{settings, stats}` sin perfiles) en un perfil "Jugador 1" conservando todo. Al subir de versión de esquema, incrementar `version` y extender `migrate`.
- **Acciones con retorno**: `recordGame(result)` y `recordMinigame(result)` devuelven `{ newAchievements, completedMissions }` para que la UI muestre los toasts en la pantalla de resultado. Internamente: actualizan stats, racha de días (`touchDay`), progreso de misiones (`applyMissionProgress`, abona monedas al completar) y reevalúan logros (`evaluateAchievements`, funciones puras sobre `Stats`).
- **Selectores/hooks**: `useActiveProfile`, `useActiveStats`, `useActiveShop`, `useMascotEmoji`, `useBackgroundColors`, `useCardBack`, `useSessionLimitReached`, `usePlayerLevel`.
- **Hidratación**: las páginas que leen el store montan tras un `useEffect(() => setMounted(true))` para evitar mismatch SSR/cliente (el HTML estático se genera con el estado inicial).

### 3.3 GameBoard: máquina de estados

Fases: `preview → playing → won | lost` (modo sonido arranca directo en `playing`).

- El mazo se baraja **en el cliente dentro de `setupGame()`** (nunca en render: evita mismatch de hidratación). Cada `DeckCard = { key, cardId, face, label, en, isAudio }`.
- Comparación de pareja por `cardId`; `checking` (ref) bloquea clics durante la resolución; tiempos: match 350 ms → adivinanza a los 650 ms; mismatch voltea a los 1000 ms.
- El cronómetro es un `setInterval` de 1 s activo solo en `playing` sin adivinanza abierta.
- `finishGame` es idempotente (ref `recorded`) y calcula bonus, estrellas, `fastWin` y llama a `recordGame` (excepto en 2 jugadores, que no registra).
- Pareja dorada: `goldenId` se elige en `setupGame`; puntos = `(golden ? 100 : 50) + streak*10`.
- Power-ups usan `spendCoins()` del store (transaccional: devuelve `false` si no alcanza).

### 3.4 Audio (`src/lib/audio.ts`)

Sin archivos de audio: todo se **sintetiza con Web Audio API** (osciladores + envolventes). `sfx.{flip,click,match,wrong,riddleOk,win,lose}`, `simonTone(i)` (4 notas), música de fondo procedural (`startMusic`/`stopMusic`, arranca tras el primer `pointerdown` por la política de autoplay). Voz con SpeechSynthesis: `speak()` respeta el ajuste de narración; `say(text, lang)` es incondicional porque es mecánica de juego (modo sonido, inglés `en-US`). Los ajustes se leen del localStorage persistido para no acoplar el módulo al store.

### 3.5 Estilos y tema

- Tokens en `globals.css`: variables `--bg-from/via/to` para el gradiente de fondo; la clase `.dark` (en `<html>`) las redefine. El **fondo comprado** se aplica como estilo inline sobre `:root` solo en modo claro (AppShell), para que el modo oscuro conserve su paleta.
- Utilidades propias: `.btn-3d` (botón con "grosor" tipo Duolingo), `.kids-panel` (panel translúcido), `.flip-scene/.flip-inner/.flip-face` (volteo 3D por CSS).
- `prefers-reduced-motion: reduce` desactiva animaciones y transiciones.

### 3.6 Internacionalización (español / inglés)

Sin librería de i18n: el volumen no lo justifica y así no hay dependencia extra ni ficheros JSON sueltos.

- **Interfaz** (`src/lib/i18n.ts`): diccionario tipado `STRINGS = { es, en }`. `en` se declara como `typeof es`, así **el compilador obliga a traducir cada clave nueva**. Los textos con datos son funciones (`level: (n) => ...`), no plantillas sueltas por el código.
- **Contenido** (`src/lib/data.ts`): categorías, adivinanzas, logros, tienda y modos usan el tipo `Localized = { es, en }`; las cartas guardan `label` (es) + `en`. Helpers compactos `L()`, `c()` y `r()` mantienen legible el fichero pese a las 80 adivinanzas bilingües.
- **Hook**: `useT()` devuelve `{ t, tl, locale, voiceLang }` — `t` es el diccionario de UI, `tl(x)` resuelve un `Localized`. Durante el primer render fuerza español (igual que el HTML del build) y cambia al idioma real tras montar: **sin error de hidratación**.
- **Misiones**: guardan la clave (`key`), no el texto, y `missionText()` traduce al vuelo (tolera misiones guardadas por versiones anteriores, que llevaban `description` en español).
- **Voz**: `VOICE_LANG` mapea el idioma a `es-ES`/`en-US`; el modo bilingüe pronuncia la palabra en ambos.
- **Documento**: `AppShell` sincroniza `document.documentElement.lang` y `document.title` con el idioma (los metadatos de Next se generan en el build y no pueden ser dinámicos por cliente).
- **Contenido del panel admin**: la base de datos guarda una sola lengua (español). Al descargar contenido, `api.ts` recupera el inglés del contenido local cuando el texto coincide y, si no, muestra el español en ambos idiomas.

### 3.7 PWA y assets de marca

`public/manifest.json` con `id`, `scope`, `categories`, `display_override` e iconos PNG **192**, **512** y **maskable 512** (requisito de Android/Play) además del SVG. `public/sw.js` registrado en AppShell: cache **network-first con fallback a caché** del mismo origen, versionada (`memoria-kids-v2` — subir la versión al cambiar assets críticos). Instalable en Android/iOS/escritorio y funcional sin conexión tras la primera visita.

**Generación de iconos**: el arte vive en [`brand/`](../brand) como SVG de formas puras (sin texto ni emojis: los rasterizadores no incorporan fuentes de emoji y saldrían cuadros vacíos). `npm run iconos` ([scripts/generar-iconos.mjs](../scripts/generar-iconos.mjs)) los convierte con **sharp** a todos los PNG de `public/`, más el icono 512 y el gráfico destacado 1024×500 de la ficha de Play. Es la única fuente: no edites los PNG a mano.

`public/.well-known/assetlinks.json` (plantilla) queda servido por Next desde `public/` — verificado con `curl`; es lo que valida el dominio para la TWA.

### 3.8 Sincronización con la API (`src/lib/api.ts`)

Toda la comunicación con el backend vive aquí y sigue una regla: **nunca romper el juego**. `request()` aplica `AbortController` con timeout de 6 s y lanza `ApiError` (con `status`) solo cuando el servidor respondió; un fallo de red es un error distinto, y eso permite diferenciar "nombre repetido" (409) de "no hay servidor".

| Función | Uso |
| --- | --- |
| `comprobarNombre`, `registrarJugador`, `entrarJugador`, `listarJugadores` | Alta y reingreso de participantes |
| `apiViva()` | Detecta si hay backend para adaptar la UI |
| `enviarPartida(token, resultado)` | Envía la partida al histórico; si falla la **encola** en `localStorage['mk-cola-partidas']` |
| `vaciarCola()` | Reintenta la cola; descarta permanentes (400/401/403/404) y respeta un máximo de 10 intentos y 50 items |
| `bajarProgreso` / `subirProgreso` | Instantánea completa del jugador (stats, tienda, misiones, logros) |
| `descargarContenido()` / `contenidoEnCache()` | Categorías del panel admin, cacheadas en `localStorage['mk-contenido']` |
| `ranking()` | Top de jugadores para la pantalla de progreso |

Detalles de diseño:

- **Mapeo remoto → dominio**: `aCategoria()` traduce el modelo en español de la BD (`cartas`, `adivinanzas`, `respuestas`) al tipo `Category` del juego, recuperando las **traducciones al inglés** desde el contenido local por etiqueta (la BD aún no las guarda).
- **Filtro de calidad**: solo se aceptan categorías con ≥ 12 cartas y ≥ 1 adivinanza, para que una categoría a medio crear en el panel no rompa el modo difícil.
- **Dónde se dispara**: `GameBoard.finishGame` llama a `enviarPartida` si el perfil activo tiene `token` (lee el store con `useStore.getState()`, sin suscribirse); `useCategories()` refresca el contenido en cada carga; la sincronización del progreso la orquesta `sync.ts` (§3.9).
- El modo 2 jugadores no se sincroniza (es modo fiesta y no escribe estado).

### 3.9 Orquestador de sincronización (`src/lib/sync.ts`)

**Modelo mental**: el cliente es el motor del juego (calcula puntos, misiones y logros), así que es la **fuente de verdad**; el servidor guarda su instantánea y deriva los totales para el ranking.

- **Fusión por XP**: `sincronizarPerfil()` baja la instantánea remota; si `remoto.stats.xp > local.stats.xp` la aplica al store (`applyRemoteProgress`), si no sube la local. Regla simple, determinista y explicable ("gana el progreso más avanzado"). El caso "dispositivo nuevo" (local 0) cae naturalmente en el primer camino.
- **Subida agrupada**: `programarSubida()` debouncea 2,5 s, de modo que una partida que dispara stats + misiones + logros produce **una sola** petición.
- **Anti-bucle**: `ultimaSubida` guarda la huella (`JSON.stringify`) de lo último enviado; si la instantánea no cambió no se reenvía, así aplicar un snapshot remoto no dispara una subida infinita.
- **Disparadores** (`iniciarSincronizacion()`, montado en `AppShell`): al arrancar (vaciar cola + fusionar), en cada cambio de `profiles` vía `useStore.subscribe`, en el evento `online`, y en `visibilitychange → hidden` (última oportunidad antes de cerrar la pestaña).
- **Cambio de jugador**: `reiniciarSincronizacion()` limpia la huella y vuelve a fusionar (la pantalla de perfiles lo llama al crear, entrar y cambiar de perfil).
- `applyRemoteProgress` rellena huecos con los valores iniciales (tolerante a instantáneas de versiones anteriores) y **regenera las misiones** si la instantánea no es de hoy.

### 3.10 Panel admin (`src/app/admin/page.tsx`)

Cliente puro contra la API (`NEXT_PUBLIC_API_URL`, default `http://localhost:4000/api`). Token JWT en `localStorage['mk-admin-token']`; verifica `usuario.rol === 'ADMIN'` en el login. Helper `api(path, options, token)` con manejo de errores uniforme. Pestañas: Resumen, Contenido (CRUD cartas/adivinanzas), Ranking, Usuarios.

---

## 4. Backend (NestJS)

### 4.1 Bootstrap y transversales

`main.ts`: `dotenv/config` (primera importación), **CORS restringido** a los orígenes de `FRONTEND_ORIGIN` (por defecto `http://localhost:3000`; admite lista separada por comas), prefijo global **`/api`**, `ValidationPipe({ whitelist: true, transform: true })` — los DTOs con `class-validator` rechazan campos extra y castean tipos. Puerto: **`API_PORT`** (no `PORT`: esa variable puede venir heredada del entorno del frontend y provocar `EADDRINUSE`).

### 4.2 Autenticación y autorización

- `JwtModule.register({ global: true, secret: JWT_SECRET, expiresIn: '7d' })`. **`JWT_SECRET` es obligatorio y de ≥32 caracteres**: `exigirSecretoJwt()` lanza en la definición del módulo, así que sin él la API no arranca. No hay valor por defecto a propósito — uno conocido permitiría fabricarse un token de administrador.
- Payload: `{ sub: usuarioId, rol, nombre }`.
- **`JwtAuthGuard`**: extrae `Authorization: Bearer`, `verifyAsync`, adjunta `req.user`; 401 si falta/expira.
- **`AdminGuard`** (se usa *después* del anterior): 403 si `rol !== 'ADMIN'`.
- **`AdultoGuard`**: 403 si el rol no es `PADRE` ni `ADMIN`. Protege la gestión de la familia (§4.5) para que un token de perfil infantil no pueda administrarla aunque sea válido.
- Contraseñas con `bcryptjs` (salt 10), mínimo 10 caracteres tanto al registrarse como al cambiarlas. Los perfiles infantiles no tienen contraseña: usan código de reingreso (§4.4) o cuelgan de una cuenta de adulto (§4.5).

### 4.3 Endpoints

| Método y ruta | Auth | Descripción |
| --- | --- | --- |
| `POST /api/auth/registro` | — | `{email, password(≥6), nombre}` → `{token, usuario}` (409 si el correo existe) |
| `POST /api/auth/login` | — | → `{token, usuario}` (401 credenciales) |
| `POST /api/auth/invitado` | — | `{nombre?, avatar?}` → cuenta invitado + token |
| `GET /api/auth/perfil` | JWT | Perfil + estadística + logros |
| `GET /api/jugadores/disponible?nombre=` | — | `{disponible, motivo?}` — validación en vivo del apodo |
| `POST /api/jugadores` | — | Registra participante → `{token, jugador, codigo}`; el código solo viaja aquí (409 si el apodo existe, 400 si no cumple) |
| `POST /api/jugadores/entrar` | — | Reingreso con apodo **+ código** → `{token, jugador}` (401 con el mismo mensaje para apodo o código erróneos) |
| `POST /api/auth/cambiar-password` | JWT | Rota la contraseña de una cuenta con correo (exige la actual, mínimo 10 caracteres) |
| `GET /api/cuenta` | JWT + adulto | Datos del adulto y perfiles de sus hijos con estadísticas |
| `POST /api/cuenta/perfiles` | JWT + adulto | Crea un perfil infantil bajo su cuenta (apodo único) |
| `POST /api/cuenta/perfiles/:id/sesion` | JWT + adulto | Token de juego de ese hijo (403 si no es suyo) |
| `DELETE /api/cuenta/perfiles/:id` | JWT + adulto | Borra el perfil y su progreso (403 si no es suyo) |
| `GET /api/categorias` | — | Categorías activas con cartas y adivinanzas (respuestas ordenadas) |
| `POST /api/categorias` · `PATCH/DELETE /api/categorias/:id` | ADMIN | CRUD categoría |
| `POST /api/categorias/:id/cartas` · `PATCH/DELETE /api/cartas/:id` | ADMIN | CRUD carta (`etiqueta`, `cara`, `imagenUrl?`, `audioUrl?`) |
| `POST /api/categorias/:id/adivinanzas` · `PATCH/DELETE /api/adivinanzas/:id` | ADMIN | CRUD adivinanza con respuestas anidadas (2–4; exactamente una correcta, si no 400) |
| `POST /api/partidas` | JWT | Guarda la partida en el **histórico** (por `categoriaSlug`). No toca `Estadistica` |
| `GET /api/progreso` | JWT | Instantánea completa guardada (o `null`) |
| `PUT /api/progreso` | JWT | Guarda instantánea + escribe `Estadistica` (ranking) + registra logros conseguidos |
| `GET /api/partidas/mias` | JWT | Últimas 50 partidas propias |
| `GET /api/ranking` | — | Top 20 por XP (excluye ADMIN) |
| `GET /api/admin/resumen` | ADMIN | Totales + partidas por categoría + últimos 7 días |
| `GET /api/admin/usuarios` · `DELETE /api/admin/usuarios/:id` | ADMIN | Gestión de usuarios (un admin no puede autoborrarse) |

### 4.4 Participantes: apodo público + código de reingreso (`PlayersService`)

Identidad pensada para niños: **sin contraseña que memorizar**, un apodo que nadie más puede usar y un **código de reingreso** de 8 caracteres entregado una única vez al registrarse. La interfaz pide explícitamente un apodo inventado (no el nombre real) por las políticas de apps infantiles; el modelo de datos lo llama `nombre` por compatibilidad.

**Por qué el apodo no puede ser la credencial**: es público (aparece en el ranking), así que si bastara para entrar, cualquiera podría suplantar a cualquier niño y leer o borrar su progreso. El código lo impide:

- Se genera con `crypto.randomInt` sobre un alfabeto sin caracteres confundibles (sin I, L, O, 0, 1) y se guarda **solo su hash bcrypt** (`Usuario.codigoHash`).
- Viaja en claro una sola vez, en la respuesta del registro. La app lo muestra en un aviso que el adulto debe confirmar y lo guarda en el perfil local para poder consultarlo después (botón «Ver código»).
- `entrar` acepta el código con guiones, espacios o minúsculas (`normalizarCodigo`), y filtra por `rol: "NINO"` y `codigoHash != null`: las cuentas con correo entran por `/auth/login`, nunca por aquí.
- Devuelve **el mismo error** para apodo inexistente y código incorrecto, para no confirmar qué apodos están registrados.

- `Usuario.nombreClave` (columna `TEXT UNIQUE`, nullable) guarda el nombre **normalizado**: `trim` → espacios colapsados → minúsculas → `normalize("NFD")` sin marcas diacríticas. Así "Sofía", "sofia" y "SOFIA" colisionan; el `nombre` original se conserva para mostrarlo tal cual lo escribió el niño.
- Es nullable a propósito: las cuentas con correo y el admin no participan de este espacio de nombres (el índice único de Postgres ignora los `NULL`).
- Validación del DTO: 2–20 caracteres y regex Unicode `^[\p{L}\p{N} '´-]+$` (letras con acentos/ñ, números, espacios; nada de símbolos ni etiquetas HTML).
- El token que emite es el mismo JWT del resto de la API (`rol: NINO`), así `POST /api/partidas` funciona sin código especial.

### 4.5 Cuentas de familia (`FamilyService`)

Segundo camino de identidad, pensado para quien prefiere no depender de un código: el adulto se registra con correo y contraseña (rol `PADRE`) y de su cuenta cuelgan los perfiles de sus hijos mediante la autorrelación `Usuario.padreId` (borrado en cascada).

- **Aislamiento entre familias**: `exigirHijo()` comprueba `hijo.padreId === req.user.sub` antes de dar la sesión de un perfil o borrarlo; sin esa comprobación cualquier adulto autenticado podría manipular los hijos de otra familia (IDOR). Cubierto por `backend/tests/familia.test.ts`.
- **`AdultoGuard`**: los tokens de perfil infantil (`rol: NINO`) no pueden administrar la familia, aunque sean válidos.
- El token de juego de cada hijo se emite bajo demanda (`POST /cuenta/perfiles/:id/sesion`) y es el mismo tipo de JWT que usa el resto del juego, así que la sincronización de progreso funciona sin código especial.
- El registro con correo **normaliza a minúsculas** el email en alta y login, para que no existan dos cuentas que solo difieren en mayúsculas.

### 4.6 Progreso y separación de responsabilidades

Dos endpoints escriben cosas distintas, y esa separación es deliberada para **no contar dos veces** el mismo resultado:

| Escribe | Quién | Contenido |
| --- | --- | --- |
| `Partida` (histórico) | `POST /api/partidas` | Una fila por partida de memoria: categoría, dificultad, puntaje, tiempo. Alimenta el gráfico por categoría y las métricas temporales. **No** muta agregados |
| `Progreso` + `Estadistica` + `LogroUsuario` | `PUT /api/progreso` | Instantánea JSON íntegra + totales normalizados (XP, monedas, victorias, rachas…) + logros por slug |

Consecuencia visible: en el panel, "partidas" del Resumen (histórico, solo memoria) y "partidas" de Usuarios (total del jugador, incluye minijuegos) son **cifras distintas por diseño**; las etiquetas de la interfaz lo explicitan.

`ProgressService.guardar` hace `progreso.upsert` + `estadistica.upsert` en una transacción, y `logroUsuario.createMany({ skipDuplicates: true })` fuera de ella (idempotente por PK compuesta).

---

## 5. Base de datos

### 5.1 Modelos (backend/prisma/schema.prisma)

| Modelo | Rol | Relaciones clave |
| --- | --- | --- |
| `Usuario` | Cuentas y perfiles (enum `Rol`: NINO/PADRE/ADMIN; `nombreClave` único y `codigoHash` para participantes; `googleId` reservado) | **Autorrelación `padreId` → `hijos`** (familia, cascade); 1-1 `Estadistica`, `Configuracion`, `Progreso`; 1-N `Partida`; N-M logros/recompensas |
| `Categoria` | Temática (slug único, `nivelRequisito`, `orden`, `activa`) | 1-N `Carta`, `Adivinanza` (cascade) |
| `Carta` | Carta del memory (`cara` emoji o texto, `imagenUrl/audioUrl` opcionales) | N-1 `Categoria` |
| `Adivinanza` / `Respuesta` | Pregunta + 2-4 opciones (`esCorrecta`, `orden`) | cascade |
| `Partida` | Historial (enum `Dificultad`; índice `[usuarioId, jugadaEn]`) | N-1 usuario y categoría |
| `Estadistica` | Agregado 1-1 por usuario (fuente del ranking); lo escribe `PUT /api/progreso` | — |
| `Progreso` | Instantánea 1-1 del estado del cliente (`datos JSONB` + `actualizadoEn`) | cascade desde `Usuario` |
| `Logro` / `LogroUsuario` | Catálogo + tabla puente con PK compuesta | — |
| `Nivel` | Tabla de XP requerido por nivel | — |
| `Configuracion` | Ajustes por usuario (para sincronización futura) | — |
| `Recompensa` / `RecompensaUsuario` | Catálogo de tienda + propiedad | — |

Son **14 modelos**. Convención: nombres de modelo y campo **en español**, ids `cuid()`, borrado en cascada desde el agregado padre (borrar la cuenta de un adulto borra los perfiles de sus hijos y todo su progreso).

### 5.2 Seed (`backend/prisma/seed.ts`)

Importa directamente `CATEGORIES`, `ACHIEVEMENTS`, `SHOP_*` y `XP_PER_LEVEL` **desde `src/lib/data.ts` del frontend** (fuente única de contenido; el archivo es TS puro sin dependencias de React). Corre con `ts-node -P prisma/tsconfig.seed.json`. Idempotente: upserts por slug; las categorías existentes se omiten (no pisa ediciones del panel) y **nunca toca la contraseña de un admin ya creado**. Crea: admin (correo de `SEED_ADMIN_EMAIL`, contraseña de `SEED_ADMIN_PASSWORD` o aleatoria impresa una sola vez), 10 categorías (120 cartas, 80 adivinanzas), 12 logros, 20 niveles, 16 recompensas.

### 5.3 Docker

`docker-compose.yml` levanta `postgres:16-alpine` como `memoria-kids-db`: puerto 5432, credenciales `memoria/memoria123`, BD `memoria_kids`, volumen `pgdata` (los datos sobreviven reinicios), healthcheck `pg_isready`, `restart: unless-stopped`.

---

## 6. Configuración (variables de entorno)

| Variable | Dónde | Default | Uso |
| --- | --- | --- | --- |
| `DATABASE_URL` | `backend/.env` | `postgresql://memoria:memoria123@localhost:5432/memoria_kids?schema=public` | Prisma |
| `JWT_SECRET` | `backend/.env` | **sin valor por defecto** | Firma de tokens. Obligatorio, ≥32 caracteres: la API no arranca sin él |
| `API_PORT` | `backend/.env` | 4000 | Puerto de la API |
| `FRONTEND_ORIGIN` | `backend/.env` | `http://localhost:3000` | Orígenes permitidos por CORS (lista separada por comas) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | `backend/.env` | correo por defecto / contraseña aleatoria | Admin del seed. Sin contraseña definida se genera una al azar y se imprime **una sola vez** |
| `NEXT_PUBLIC_API_URL` | frontend (build) | `http://localhost:4000/api` | Base de la API para el panel admin |

`backend/.env` está en `.gitignore`; versionar solo `.env.example`.

---

## 7. Desarrollo y operación

### Comandos

| Comando (desde la raíz) | Qué hace |
| --- | --- |
| `npm run dev:all` | **Todo**: Docker db + API watch (`[api]`) + Next dev (`[web]`) vía concurrently |
| `npm run dev` / `npm run build && npm start` | Solo frontend (dev / prod) |
| `cd backend && npm run start:dev` | Solo API con recarga |
| `cd backend && npm run build && npm start` | API en producción (`dist/main.js`) |
| `cd backend && npx prisma migrate dev` | Crear/aplicar migraciones (interactivo; en entornos no interactivos: escribir el SQL en `prisma/migrations/<ts>_<nombre>/migration.sql` y aplicar con `npx prisma migrate deploy`) |
| `cd backend && npx prisma db seed` | Poblar contenido + admin |
| `cd backend && npx prisma studio` | Explorador visual de la BD |
| `npm run iconos` | Regenera todos los PNG (app + ficha de Play) desde `brand/*.svg` |
| `npm test` / `cd backend && npm test` | Suite de Vitest del frontend (36) y del backend (18) |

### Advertencias operativas

1. **No ejecutar `next build` con `next dev` corriendo**: comparten `.next/` y el build de producción corrompe el estado del dev server (chunks 404, la página deja de hidratarse). Detener el dev server primero.
2. El tsconfig raíz **excluye `backend/`**; el del backend excluye `prisma/` del build de Nest (el seed tiene su propio tsconfig). No "unificarlos".
3. La API usa `API_PORT`, no `PORT` (ver §4.1).
4. `docker compose down -v` borra el volumen de datos; recuperación: `migrate dev` + `db seed`.

### Despliegue (guía corta)

- **Frontend**: `next build` — hoy es 100 % estático; cualquier hosting Node/estático sirve (Vercel, etc.). Configurar `NEXT_PUBLIC_API_URL`.
- **Backend**: `nest build` + `node dist/main.js` detrás de un proxy TLS; restringir CORS al dominio del frontend; `JWT_SECRET` fuerte; `prisma migrate deploy` en el pipeline.
- **BD**: PostgreSQL gestionado o el contenedor con backups del volumen.

---

## 8. Calidad, pruebas y limitaciones

**Verificación realizada** (manual, navegador + API): flujo completo del juego (preview, aciertos/fallos, adivinanzas, victoria, persistencia), tienda (compra/equipamiento/monedas), misiones y logros (auto-otorgados), perfiles (creación/cambio/migración v1→v2), zona de padres (puerta y límite), minijuegos completos, API end-to-end (registro/invitado/login, partida → estadística → ranking → métricas, guards 401/403), panel admin (login, CRUD real contra PostgreSQL).

Sobre la sincronización y los participantes se verificó además: nombre duplicado rechazado en exacto, en minúsculas y con acentos (`Sofía`/`sofia`/`SOFÍA`, `Nicolás`/`nicolas`); validación en vivo en la UI con bloqueo del botón; nombres con símbolos rechazados (400); partida ganada en el juego → aparece en ranking y métricas admin; carta creada por API → visible en el contenido del juego con el inglés preservado; **cola offline**: con `/partidas` bloqueado la partida se encola y al recargar se envía sola (cola a 0, partida contabilizada).

**Sincronización completa del progreso**, verificada de punta a punta: una jugadora registrada generó progreso variado (partida de memoria + minijuego + compra en la tienda) y la instantánea subió sola con XP, monedas, récord del minijuego, reversos comprados, progreso de las 3 misiones y logros (también materializados en `LogroUsuario`). Se **borró todo el almacenamiento local** para simular un dispositivo nuevo y, al entrar con 🔑 escribiendo el nombre en minúsculas, se recuperó íntegro (131 XP, 28 monedas, 3 logros, compras con el reverso equipado, récord del Intruso y misiones del día). Después, un minijuego jugado en el "dispositivo nuevo" volvió a subir solo (141 XP en servidor y ranking). Se comprobó la ausencia de doble conteo: histórico = 1 fila (solo memoria), totales = 3 partidas (incluye minijuegos).

**Cuentas de familia**, verificadas de extremo a extremo contra la API: alta de adulto con rol `PADRE`, rechazo de contraseñas cortas (400), creación de perfiles, listado desde la base, token de juego de un hijo y sincronización de su progreso (que sigue ahí al volver a iniciar sesión), y el aislamiento entre familias — pedir la sesión de un hijo ajeno o borrarlo devuelve **403**, y un token de perfil infantil no puede administrar la familia (**403**). Comprobado también en la interfaz: registro, alta de un hijo y botón «Jugar», que activa ese perfil en el dispositivo.

**Correcciones de seguridad**, verificadas reproduciendo cada ataque: listado público de jugadores eliminado (404), reingreso solo con apodo rechazado sin emitir token, código incorrecto y apodo inexistente indistinguibles (401), token forjado con el antiguo secreto por defecto rechazado (401), credenciales `admin123` inválidas (401) y CORS sin cabecera de permiso para un origen ajeno.

Ambos builds de producción compilan sin errores ni warnings de tipos.

**Suite de tests** (`npm test` en la raíz y en `backend/`): **54 pruebas con Vitest**.

| Fichero | Cubre |
| --- | --- |
| `tests/contenido.test.ts` | Integridad del contenido: 10 categorías con ≥12 cartas sin repetir, adivinanzas con 2-4 opciones e índice correcto válido, textos presentes en ambos idiomas, tienda con artículo gratuito |
| `tests/i18n.test.ts` | Que `es` y `en` tengan **exactamente las mismas claves**, que ningún texto quede vacío ni deje un `undefined` al interpolar, frases de mascota simétricas y `missionText` (incluidas misiones de versiones anteriores) |
| `tests/progreso.test.ts` | El motor del juego: XP y niveles, rachas, pegatinas, logros (incluido "coleccionista"), misiones y sus recompensas, tienda sin saldo negativo, aislamiento entre perfiles y `applyRemoteProgress` |
| `backend/tests/identidad.test.ts` | Normalización de apodo y código, generación del código (alfabeto y unicidad), que se guarde **solo el hash**, y que el reingreso rechace códigos malos sin permitir enumerar apodos |
| `backend/tests/familia.test.ts` | Aislamiento entre familias: no dar sesión ni borrar hijos ajenos |

**Limitaciones conocidas / deuda técnica**:

1. **Faltan pruebas de extremo a extremo del HTTP** (supertest sobre la app Nest) y de los componentes React; lo cubierto hoy es la lógica pura y los servicios con dobles.
2. **La fusión es "todo o nada" por XP**: si un niño juega en dos dispositivos sin sincronizar entre medias, el de menos XP pierde su avance (no hay fusión campo a campo ni CRDT). Es una decisión consciente por simplicidad y previsibilidad; mitigable subiendo al ocultar la app, que ya se hace.
3. **El cliente es la autoridad del progreso**: el servidor acepta los totales que le envía el navegador, así que un usuario técnico podría inflar su XP editando el almacenamiento local. Para un ranking con consecuencias reales habría que validar en servidor a partir del histórico de partidas.
4. Subida de **archivos** (imágenes/audio) no implementada: las cartas aceptan URLs.
4. Google Login pendiente (el esquema ya tiene `googleId`).
5. CORS abierto y contraseña admin por defecto: endurecer antes de exponer a internet.
6. Emojis como arte: dependen de la fuente del SO (Windows/Android/iOS los renderizan distinto).
7. **El código de reingreso se guarda en el dispositivo** junto al perfil (para poder mostrarlo al adulto). Quien tenga acceso al navegador puede leerlo; es el mismo nivel de exposición que el token de sesión.
8. El token del participante vive en `localStorage` (7 días) y no se renueva solo: al expirar, las partidas se encolan y se descartan como permanentes (401). Pendiente: refresco de token o reingreso automático.
9. **Sin recuperación de código** en la vía de apodo + código: si se pierde, no hay forma de migrar esa cuenta a otro dispositivo. La alternativa recomendada es la **cuenta de familia** (§4.5), donde el adulto recupera todos los perfiles con su correo y contraseña. Pendiente: restablecimiento del código por correo para quien eligió la vía sin registro.

---

## 9. Hoja de ruta técnica (siguiente fase)

1. **Refresco del token** (hoy caduca a los 7 días sin renovarse, §8.8) y restablecimiento del código de reingreso por correo (§8.9).
2. **Validar el progreso en servidor** (§8.3) si el ranking llega a tener consecuencias: recalcular XP desde el histórico de partidas en vez de confiar en el cliente.
3. Histórico de minijuegos (`Partida` no encaja: no tienen categoría ni dificultad) → tabla propia o campo `tipo`, para completar el gráfico del panel.
4. Uploads (multer + almacenamiento S3-compatible) para el panel; guardar la traducción al inglés en `Carta` para no depender del contenido local.
5. Ampliar las pruebas: e2e HTTP con supertest sobre la app Nest, componentes React, y ejecutarlas en CI (la base con Vitest ya está, §8).
6. Nuevos juegos educativos reutilizando `recordMinigame` + misiones + tienda (rutas nuevas bajo `/games`); la sincronización los cubre automáticamente al viajar en la instantánea.

---

## 10. Convenciones del proyecto

- **Idioma**: dominio, UI, BD y comentarios en español; código (identificadores técnicos estándar) en inglés donde es idiomático (`store`, `GameBoard`).
- Componentes de página: client components con gate de `mounted` si leen estado persistido.
- El contenido educativo se edita en **un solo lugar**: `src/lib/data.ts` (el seed lo propaga a la BD).
- Barajado y aleatoriedad siempre en efectos/handlers de cliente, nunca en render.
- Sonido: siempre a través de `sfx.*` (respeta ajustes); nunca instanciar AudioContext fuera de `audio.ts`.
- Commits/PRs: no aplicable aún (el directorio no es repo git).
