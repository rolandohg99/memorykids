# 📱 Publicar Memoria Kids en Google Play

> Guía operativa: del proyecto local a la ficha publicada, usando **TWA** (la PWA
> empaquetada como app Android). Marca cada casilla al completarla.
>
> Aviso: incluye requisitos legales para apps infantiles. No es asesoramiento
> jurídico; haz revisar la política de privacidad antes de publicar.

---

## 0. Qué ya está hecho en el repositorio

- [x] PWA instalable con Service Worker y funcionamiento sin conexión
- [x] Iconos PNG `192`, `512` y **maskable** (`npm run iconos` los regenera desde `brand/`)
- [x] `manifest.json` completo (`id`, `scope`, `categories`, `display_override`, iconos)
- [x] Gráfico destacado 1024×500 y icono 512×512 para la ficha (`brand/play-*.png`)
- [x] 7 capturas de teléfono 1080×1920 con titulares (`brand/capturas/play-*.png`)
- [x] Página pública de privacidad en `/privacidad`, enlazada desde la Zona de padres
- [x] Registro por **apodo** (nunca nombre real) con aviso para adultos
- [x] Plantillas de `android/twa-manifest.json` y `public/.well-known/assetlinks.json`
- [x] Sin anuncios, sin compras, sin analítica de terceros, sin chat entre usuarios

Lo que falta es de tu lado: dominio, hosting, cuenta de Play y textos legales definitivos.

---

## 1. Publicar la web (requisito previo)

La TWA no empaqueta el juego: **muestra tu web real**, así que necesita HTTPS público.

| Pieza | Opción recomendada | Notas |
| --- | --- | --- |
| Juego (Next.js) | Vercel | Gratis, HTTPS y dominio automáticos |
| API (NestJS) | Railway / Render / Fly.io | Necesita Node 20+ |
| PostgreSQL | Neon / Supabase | Sustituye al contenedor local |

- [ ] Desplegar la API y anotar su URL (`https://api.tudominio.com`)
- [ ] Ejecutar `npx prisma migrate deploy` y `npx prisma db seed` contra la base de datos de producción
- [ ] Configurar variables: `DATABASE_URL`, `JWT_SECRET` (obligatorio, ≥32 caracteres: sin él la API no arranca), `API_PORT`, `FRONTEND_ORIGIN`
- [ ] **Restringir CORS**: basta con poner tu dominio en `FRONTEND_ORIGIN` (el código ya lo aplica)
- [ ] **Anotar la contraseña del admin** que imprime el seed (o fijar `SEED_ADMIN_PASSWORD`) y cambiarla desde `/admin` → 🔐 Cuenta
- [ ] Desplegar el juego con `NEXT_PUBLIC_API_URL=https://api.tudominio.com/api`
- [ ] Comprobar en el móvil: se instala desde el navegador y funciona en modo avión

Verificación rápida de que la PWA cumple: Chrome → DevTools → Lighthouse → categoría *Progressive Web App*.

---

## 2. Cuenta de Google Play

- [ ] Crear cuenta de desarrollador (**25 USD**, pago único) en [play.google.com/console](https://play.google.com/console)
- [ ] Elegir tipo: **personal** u **organización**

> ⚠️ Las cuentas **personales** creadas recientemente deben superar una prueba
> cerrada con **al menos 12 testers durante 14 días seguidos** antes de poder
> publicar en producción. Planifica ese tiempo. Las cuentas de organización
> (requieren D-U-N-S) no tienen ese requisito.

---

## 3. Generar el paquete Android (TWA)

Requisitos locales: JDK 17 y Android SDK (Bubblewrap los instala si le dejas).

```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://tudominio.com/manifest.json
```

Responde con los valores de [`android/twa-manifest.json`](../android/twa-manifest.json) (ya preparados: colores, nombre, atajos). Luego:

```bash
bubblewrap build
```

Salida: `app-release-bundle.aab` (lo que se sube a Play) y `app-release-signed.apk` (para probar en un móvil).

- [ ] Guardar `android.keystore` y su contraseña **en un gestor de contraseñas**: si se pierden, no podrás actualizar la app nunca más
- [ ] Probar el APK en un móvil real (`adb install app-release-signed.apk`)

---

## 4. Verificar el dominio (Digital Asset Links)

Sin esto, la app abre con la barra del navegador visible y Play puede rechazarla.

1. En Play Console → *Configuración → Integridad de la aplicación*, copia la huella **SHA-256** del certificado de firma de la app.
2. Edita [`public/.well-known/assetlinks.json`](../public/.well-known/assetlinks.json) con tu `package_name` y esa huella.
3. Vuelve a desplegar la web y comprueba que responde:

```bash
curl https://tudominio.com/.well-known/assetlinks.json
```

- [ ] Archivo accesible y con la huella de **Play App Signing** (no solo la de tu keystore local)

---

## 5. Ficha de la tienda

| Recurso | Requisito | Estado |
| --- | --- | --- |
| Icono | PNG 512×512 | ✅ `brand/play-icono-512.png` |
| Gráfico destacado | PNG 1024×500 | ✅ `brand/play-grafico-destacado.png` |
| Capturas de teléfono | Mínimo 2, máximo 8; 16:9 o 9:16; lado de 320 a 3840 px | ✅ 7 en `brand/capturas/play-*.png` (1080×1920) |
| Título | Máx. 30 caracteres | «Memoria Kids: juega y aprende» |
| Descripción corta | Máx. 80 caracteres | «Juego de memoria y adivinanzas para niños de 4 a 10 años.» |
| Descripción completa | Máx. 4000 caracteres | Ver plantilla abajo |
| Política de privacidad | URL pública | `https://tudominio.com/privacidad` |

### Regenerar las imágenes

```bash
npm run iconos     # icono, maskable, favicon y gráfico destacado (desde brand/*.svg)
npm run capturas   # capturas del juego real (requiere el juego en marcha)
```

`npm run capturas` abre Chrome sin interfaz, carga un progreso de ejemplo, recorre las escenas (inicio, categorías, partida, adivinanza, victoria, tienda, progreso), captura a 1080×1920 y compone cada imagen con su titular. Genera además `bruta-*.png` (la captura sin marco) por si prefieres otro montaje. Oculta el indicador de desarrollo de Next para que no salga en la tienda.

> Las capturas son del juego funcionando de verdad, con datos de ejemplo verosímiles: Play prohíbe imágenes que no representen la aplicación.

**Capturas generadas** (súbelas en este orden):

1. `play-1-inicio` — «Aprende jugando, cada día»
2. `play-2-categorias` — «10 categorías para descubrir»
3. `play-3-partida` — «Encuentra las parejas»
4. `play-4-adivinanza` — «Adivinanzas que enseñan de verdad»
5. `play-5-victoria` — «Gana estrellas y recompensas»
6. `play-6-tienda` — «Gasta tus monedas en la tienda»
7. `play-7-progreso` — «Los papás siguen su progreso»

Para la ficha de **tablet** (opcional, mejora la visibilidad en esos dispositivos): cambia `setDeviceMetricsOverride` en `scripts/capturar-pantallas.mjs` a 800×1280 y vuelve a ejecutar el script.

**Descripción completa (plantilla):**

```
Memoria Kids es un juego educativo para niños de 4 a 10 años que entrena la
memoria, la concentración y el vocabulario mientras se divierten.

🃏 Encuentra las parejas
Tres niveles de dificultad, desde 4 parejas sin tiempo hasta 12 contrarreloj.

🧠 Adivinanzas educativas
Cada pareja encontrada trae una adivinanza con explicación, para aprender algo
nuevo incluso cuando fallan.

🎮 10 categorías y minijuegos
Animales, frutas, vehículos, letras, números, colores, dinosaurios, espacio,
países y objetos. Además, «El Intruso» y «Simon Dice».

⭐ Recompensas que motivan
Estrellas, monedas, niveles, pegatinas, logros y misiones diarias.

👨‍👩‍👧 Pensado para las familias
- Sin anuncios y sin compras dentro de la aplicación
- Zona de padres con límite de tiempo de juego diario
- Varios perfiles: cada hijo con su propio progreso
- Funciona sin conexión a internet
- Modo de aprendizaje de inglés y narración por voz

Los jugadores se identifican con un apodo elegido por un adulto; nunca pedimos
el nombre real, la edad ni ningún dato de contacto del niño.
```

---

## 6. Cuestionarios obligatorios (aquí se decide todo en apps infantiles)

- [ ] **Público objetivo y contenido**: marcar el rango de edad infantil → activa la **Política para Familias**
- [ ] **Clasificación de contenido (IARC)**: cuestionario; esta app debería salir «Para todos»
- [ ] **Seguridad de los datos**: declarar exactamente lo que dice `/privacidad`:
  - Se recogen: *identificadores de usuario* (el apodo) y *datos de la app* (progreso del juego)
  - Se transmiten cifrados: sí
  - Se pueden solicitar borrado: sí (indicar el correo de contacto)
  - No se comparten con terceros para publicidad
- [ ] **Anuncios**: declarar que la app **no contiene anuncios**
- [ ] **Política para Familias**: confirmar que no hay SDK de publicidad ni analítica no certificada

> Puntos que Google revisa con lupa en apps infantiles y que esta app respeta:
> apodo en vez de nombre real, sin chat, sin enlaces externos accesibles al niño,
> puerta parental antes de la zona de ajustes sensibles, y sin recogida de
> identificadores publicitarios.

---

## 7. Publicación

- [ ] Subir el `.aab` a **Prueba interna** y comprobar la instalación desde Play
- [ ] Pasar a **Prueba cerrada** (12 testers × 14 días si la cuenta es personal)
- [ ] Enviar a revisión de producción (suele tardar de días a un par de semanas en apps infantiles)

**Actualizaciones posteriores**: si solo cambia la web, se despliega y ya está — la app muestra la web nueva sin pasar por Play. Solo hace falta subir un `.aab` nuevo (subiendo `appVersionCode`) si cambian el icono, el nombre, los permisos o el nivel de API objetivo exigido por Google.

---

## 8. Riesgos conocidos antes de enviar

1. **Nivel de API objetivo**: Play exige apuntar a una versión reciente de Android; comprueba el requisito vigente en el momento de publicar y regenera con Bubblewrap si hiciera falta.
2. **Apodos ofensivos**: cualquiera puede registrar un apodo visible en el ranking. Si crece el uso, conviene añadir una lista de palabras bloqueadas y poder renombrar desde el panel admin.
3. **Pérdida del código de reingreso**: no hay recuperación (no se pide correo). El progreso sigue en el dispositivo original, pero no se puede migrar a otro.
4. **El progreso lo declara el cliente**: un usuario técnico podría inflar su XP. Irrelevante sin premios; si el ranking importa, valida en servidor.
5. **Coste del servidor**: la web sola es gratis en Vercel; la API y la base de datos tienen coste si superan la capa gratuita. Alternativa: publicar solo la parte offline (sin registro ni ranking) y el juego funciona igual.
