# 📘 Memoria Kids — Documentación Funcional

> Qué hace la aplicación, pantalla por pantalla y regla por regla.
> Audiencia: producto, diseño, QA, docentes y cualquier persona no técnica.
> Para la arquitectura y el código, ver la [Documentación Técnica](DOCUMENTACION-TECNICA.md).

---

> **Idiomas**: toda la aplicación está disponible en **español e inglés** (menús, adivinanzas, logros, misiones, frases de la mascota, narración por voz y política de privacidad). Se cambia en Configuración → Idioma y afecta también al atributo `lang` del documento y al título de la pestaña.

## 1. ¿Qué es Memoria Kids?

Memoria Kids es un juego web educativo para niños de **4 a 10 años** que desarrolla la memoria, la concentración y el vocabulario mediante un juego de encontrar parejas de cartas, combinado con adivinanzas, minijuegos y un sistema de recompensas (puntos, estrellas, monedas, logros y niveles).

Principios de diseño:

- **Colorido y amigable**: gradientes, botones grandes estilo Duolingo, bordes redondeados, emojis como ilustraciones.
- **Cada interacción se siente divertida**: sonidos, confeti, animaciones y una mascota que celebra y anima.
- **Sin frustración**: los errores se tratan como oportunidades ("¡Buen intento! Ahora ya lo sabes 😊"); nunca hay castigos.
- **Funciona sin internet** una vez cargada (PWA instalable) y **sin cuenta**: el progreso se guarda solo en el dispositivo.

---

## 2. Mapa de pantallas

| Pantalla | Ruta | Qué contiene |
| --- | --- | --- |
| Inicio | `/` | Logo, perfil activo, nivel y monedas, menú principal, misiones del día, mascota, acceso a Zona de padres |
| Elegir juego | `/play` | Rejilla de 10 categorías (con candados por nivel) → dificultad + variantes |
| Partida | `/play/game` | El tablero de memoria con marcador, cronómetro, power-ups y mascota |
| Minijuegos | `/games` | Menú con El Intruso y Simon Dice, con récords personales |
| El Intruso | `/games/intruso` | 8 rondas de "cuál no pertenece al grupo" |
| Simon Dice | `/games/simon` | Repetir secuencias de sonidos y colores (10 niveles) |
| Tienda | `/shop` | Mascotas, fondos y reversos de carta comprables con monedas |
| Progreso | `/progress` | Estadísticas, gráficos por categoría y colección de pegatinas |
| Logros | `/achievements` | 12 medallas (conseguidas y bloqueadas) |
| Perfiles | `/profiles` | Elegir jugador, crear nuevos, borrar |
| Cuenta de familia | `/cuenta` | Registro/inicio de sesión del adulto y gestión de los perfiles de sus hijos |
| Zona de padres | `/parents` | Protegida por puerta matemática: límites de tiempo y resumen por hijo |
| Configuración | `/settings` | Sonido, música, modo oscuro, narración, contraste, inglés, restablecer |
| Privacidad | `/privacidad` | Política de privacidad pública (requisito de Google Play) |
| Panel admin | `/admin` | Solo administradores: contenido, métricas, ranking, usuarios |

---

## 3. El juego principal: Memoria (Memory Match)

### 3.1 Flujo de una partida

1. El niño elige **categoría** → **variantes opcionales** (2 jugadores, modo sonido) → **dificultad**.
2. **Vista previa**: todas las cartas se muestran boca arriba durante **5 segundos** con una cuenta regresiva ("👀 ¡Memoriza las cartas!").
3. Las cartas se voltean y comienza la partida: el niño toca dos cartas por turno.
   - **Pareja encontrada**: animación de celebración, sonido alegre, confeti, puntos, y aparece una **adivinanza**.
   - **Pareja incorrecta**: sonido suave de error, las cartas se voltean de nuevo tras 1 segundo, la mascota anima ("¡Tú puedes!").
4. La partida termina al encontrar todas las parejas (**victoria**) o al agotarse el tiempo (**derrota**, solo en modos con cronómetro).
5. Pantalla de resultado: estrellas animadas, puntos, adivinanzas acertadas, errores, tiempo, misiones completadas y logros nuevos. Botones "Otra vez" e "Inicio".

### 3.2 Dificultades

| Modo | Parejas | Tiempo | Extras |
| --- | --- | --- | --- |
| 🌱 Fácil | 4 | Ilimitado | Sin presión, ideal 4-6 años |
| 🌟 Normal | 8 | 2 minutos | Sistema de estrellas |
| 🔥 Difícil | 12 | 2 min 30 s | Bonus por rapidez |

El cronómetro **se pausa mientras hay una adivinanza abierta** (responder nunca quita tiempo de juego).

### 3.3 Variantes

- **👥 2 jugadores (modo fiesta)** — por turnos en el mismo dispositivo. El que acierta una pareja sigue jugando; el que falla pasa el turno. Marcador 🔴 J1 vs 🔵 J2, sin cronómetro. Gana quien junte más parejas (desempate por puntos). No altera las estadísticas personales.
- **🔊 Modo sonido** — de cada pareja, una carta muestra el dibujo y la otra muestra 🔊 y **dice su nombre en voz alta** al voltearla. No hay vista previa: se descubre escuchando. Entrena la memoria auditiva.

### 3.4 La pareja dorada ✨

En cada partida, una pareja al azar es "dorada" (brillo amarillo y ✨ al descubrirla). Vale **el doble de puntos** y lanza confeti extra. Es una sorpresa: no se sabe cuál es hasta voltearla.

### 3.5 Power-ups (solo 1 jugador)

Se pagan con monedas del jugador y se pueden usar **una vez por partida**:

| Power-up | Efecto | Costo |
| --- | --- | --- |
| 👁 Pista | Muestra todas las cartas durante 1,5 segundos | 15 🪙 |
| ❄️ +15 s | Agrega 15 segundos al cronómetro (solo modos con tiempo) | 20 🪙 |

### 3.6 Adivinanzas

Al encontrar **cada pareja** aparece una adivinanza de la categoría con 3 opciones ilustradas con emojis.

- **Acierto**: +100 puntos, sonido de fanfarria, confeti.
- **Fallo**: se resalta la respuesta correcta y se muestra una **explicación educativa** breve (ej.: "El perro es conocido como el mejor amigo del hombre."). No resta puntos.

Cada categoría tiene ~8 adivinanzas que se barajan y reciclan si la partida es larga. Con la narración activada, la adivinanza se lee en voz alta.

### 3.7 Puntaje

| Acción | Puntos |
| --- | --- |
| Pareja encontrada | 50 (+10 × racha actual) |
| Pareja dorada | 100 (+10 × racha) |
| Adivinanza correcta | +100 |
| Bonus de tiempo (si gana, modos con reloj) | +5 por segundo restante |
| Bonus partida perfecta (0 errores) | +200 |

La **racha** cuenta parejas seguidas sin fallar (🔥 ¡Racha x3!); fallar la reinicia.

### 3.8 Estrellas (0–3)

Al ganar, se otorgan estrellas según la **precisión** (parejas ÷ intentos):

- ⭐⭐⭐ precisión ≥ 60 %
- ⭐⭐ precisión ≥ 40 %
- ⭐ victoria con menos precisión
- Se descuenta 1 estrella si se ganó con 5 segundos o menos en el reloj.
- Derrota = 0 estrellas.

La mejor marca de estrellas queda guardada por categoría y se muestra en el selector.

---

## 4. Categorías (10)

| Categoría | Desbloqueo | Contenido de las cartas |
| --- | --- | --- |
| 🐶 Animales | Nivel 1 | Perro, gato, león, elefante… |
| 🍎 Frutas | Nivel 1 | Manzana, plátano, sandía… |
| 🚗 Vehículos | Nivel 2 | Auto, avión, tren, camión de bomberos… |
| 🔤 Letras | Nivel 2 | A – L (texto grande) |
| 🔢 Números | Nivel 3 | 1 – 12 (texto grande) |
| 🎨 Colores | Nivel 3 | Rojo, azul, verde… |
| 🦖 Dinosaurios | Nivel 4 | T-Rex, cuellilargo, volcán, meteorito… |
| ⭐ Espacio | Nivel 4 | Sol, luna, cohete, astronauta… |
| 🌍 Países | Nivel 5 | Banderas: Perú, México, España… |
| 🏠 Objetos | Nivel 5 | Reloj, pelota, libro, paraguas… |

Cada categoría tiene **12 cartas** (las partidas usan 4/8/12 según dificultad) y **~8 adivinanzas** propias. Las categorías bloqueadas muestran un candado con el nivel requerido.

Todas las cartas tienen su **traducción al inglés** (ver §8, Aprender inglés).

---

## 5. Minijuegos

Dan XP, monedas y cuentan para las misiones de "jugar partidas" y "ganar".

### 🕵️ El Intruso

8 rondas. En cada una se muestran 6 dibujos: 5 de una categoría y 1 intruso de otra ("¿Cuál **NO** es de Animales?"). Acierto: +50 puntos. Fallo: se revela el intruso con su nombre. Resultado final con aciertos/8; **ganar = 6 o más aciertos**. El récord personal (aciertos) queda guardado.

### 🎵 Simon Dice

4 botones grandes de colores con emojis de una categoría al azar, cada uno con una **nota musical distinta**. El juego reproduce una secuencia que crece de 1 en 1; el niño la repite tocando. Un error termina la partida. **Nivel máximo: 10** (victoria). Puntaje: 40 puntos por nivel completado. El récord (nivel alcanzado) queda guardado.

---

## 6. Gamificación

### 6.1 Experiencia y niveles

- Cada partida da XP: puntaje ÷ 10, más 50 por victoria (10 por derrota).
- **Cada 400 XP se sube un nivel.** El nivel desbloquea categorías (ver §4).
- Barra de progreso de nivel visible en Inicio y en Progreso.

### 6.2 Monedas 🪙

Se ganan al jugar (puntaje ÷ 20, + 10 por victoria), al completar **misiones** y se gastan en la **tienda** y en **power-ups**.

### 6.3 Tienda 🏪

| Sección | Artículos (costo) | Efecto |
| --- | --- | --- |
| 🐾 Mascotas | Lulo el búho (gratis), Toby el perrito (200), Michi el gatito (250), Rex el dino (300), Bit el robot (400), Luna la unicornio (500) | Cambia la mascota guía en toda la app |
| 🖼 Fondos | Arcoíris (gratis), Océano, Bosque, Atardecer (150 c/u), Noche estrellada (200) | Cambia los colores de fondo de toda la app |
| 🃏 Reversos | Misterio (gratis), Estrella, Corazón (100 c/u), Cohete, Dino (120 c/u) | Cambia el dorso de las cartas del juego |

Lo comprado queda **en propiedad del perfil** y se puede equipar/cambiar cuando se quiera. Comprar por primera vez desbloquea el logro "Comprador".

### 6.4 Misiones diarias 🎯

Cada día se generan **3 misiones al azar** por perfil, visibles en Inicio con barras de progreso:

| Misión | Meta | Recompensa |
| --- | --- | --- |
| 🃏 Encuentra 10 parejas | 10 | 40 🪙 |
| 🧠 Acierta 5 adivinanzas | 5 | 40 🪙 |
| 🏆 Gana una partida | 1 | 30 🪙 |
| 🎮 Juega 3 partidas | 3 | 50 🪙 |
| 💯 Gana sin cometer errores | 1 | 80 🪙 |

La recompensa se abona **automáticamente** al completar la misión (aparece en la pantalla de resultado). A medianoche se renuevan.

### 6.5 Racha de días 🔥

Jugar al menos una partida al día mantiene la racha ("🔥 5 días seguidos", visible en Inicio). Un día sin jugar la reinicia. A los 7 días se desbloquea el logro "Constancia".

### 6.6 Logros (12 medallas)

| Logro | Cómo se consigue |
| --- | --- |
| 🎮 Primer juego | Completar la primera partida |
| 🔟 Jugador fiel | Jugar 10 partidas |
| 🃏 Cazaparejas | Encontrar 50 parejas |
| 🧠 Sabelotodo | 100 adivinanzas correctas |
| 💯 Sin errores | Ganar una partida perfecta |
| ⚡ Jugador veloz | Ganar con ≥ 40 % del tiempo restante |
| 🏅 Memoria perfecta | Ganar en Difícil sin errores |
| 🎨 Coleccionista | Jugar las 10 categorías |
| 🔥 Constancia | Jugar 7 días seguidos |
| 🛍️ Comprador | Primera compra en la tienda |
| 🕵️ Detective | 8/8 en El Intruso |
| 🎵 Oído musical | Nivel 8 en Simon Dice |

Las medallas bloqueadas se ven en gris con candado; las conseguidas tienen animación.

### 6.7 Pegatinas 🎟

Ganar **3 estrellas** en una categoría otorga su pegatina. La colección (0–10) se ve en Progreso.

---

## 7. Perfiles, estadísticas y familia

### 7.1 Perfiles y registro de participantes

Varios niños pueden compartir el dispositivo. Cada perfil tiene nombre, un animalito identificador y **su propio progreso completo** (XP, monedas, compras, misiones, logros, estadísticas). Se cambia de jugador desde el chip superior del Inicio. No se puede borrar el último perfil.

**Registro con apodo único.** Al crear un jugador (➕ Nuevo jugador), el apodo se reserva en el servidor:

- La pantalla muestra un **aviso para adultos**: usad un apodo inventado ("DinoVeloz"), nunca el nombre y apellidos reales, porque otros jugadores lo ven en el ranking. Es un requisito de las políticas para apps infantiles y de protección de datos de menores.
- Mientras se escribe, la app comprueba en vivo si está libre: **✅ ¡Ese apodo está libre!** o **❌ Ese apodo ya está en uso** (y el botón de crear se bloquea).
- La comparación **ignora mayúsculas y acentos**: "Sofía", "sofia" y "SOFIA" serían el mismo participante, así no hay duplicados disfrazados.
- Reglas del apodo: 2 a 20 caracteres, solo letras (con ñ y acentos), números y espacios.

**🔑 Código secreto.** Al terminar el registro, la app muestra **una sola vez** un código de 8 caracteres (por ejemplo `RTD4-C96B`) y pide al adulto que lo apunte. Hace falta para recuperar la cuenta en otro dispositivo: el apodo por sí solo no vale, porque es público (aparece en el ranking) y cualquiera podría suplantar al niño. El código queda guardado en el dispositivo y se puede consultar en la lista de jugadores con **🔑 Ver código**.

### Dos formas de guardar el progreso en la nube

| Opción | Cómo funciona | Para quién |
| --- | --- | --- |
| **☁️ Cuenta de familia** (recomendada) | Un adulto se registra con **correo y contraseña**. Desde `/cuenta` crea los perfiles de sus hijos, que se guardan en la base de datos. Entrando con su correo desde cualquier dispositivo aparecen todos, con su progreso | Familias con más de un dispositivo, o que quieran no depender de un código |
| **🔑 Apodo + código** | Registro rápido desde el juego, sin correo: apodo único y un código de 8 caracteres que hay que apuntar | Quien no quiera dar un correo |

Ambas conviven: un perfil creado desde la cuenta de familia juega y sincroniza igual que uno creado con apodo y código.

**🔑 Ya me registré.** Para recuperar la cuenta en otra tablet o móvil se escriben **apodo y código**. Se admite con o sin guion y en minúsculas. Si alguno de los dos no es correcto, el mensaje es el mismo («El apodo o el código no son correctos»), para no revelar qué apodos existen.

> Si se pierde el código no hay forma de recuperar la cuenta desde otro dispositivo: el progreso sigue intacto en el dispositivo donde se creó.

**Indicadores del listado**: ☁️ = registrado en el servidor (sus partidas suman al ranking) · 📴 = perfil solo local (creado sin conexión). El juego funciona igual en ambos casos.

### 7.2 Sincronización y ranking

Los jugadores registrados (☁️) tienen **todo su progreso guardado en el servidor**: XP y nivel, monedas, partidas, victorias, precisión, rachas, récords de los minijuegos, compras de la tienda (con lo que llevan equipado), misiones del día y logros.

- **Se guarda solo**: unos segundos después de cada cambio (terminar una partida, comprar algo, completar una misión) y también al cerrar o cambiar de aplicación.
- **Se recupera solo**: al entrar con 🔑 Ya me registré en otro dispositivo, el niño encuentra su progreso tal cual lo dejó.
- **Regla de fusión**: si el progreso del dispositivo y el del servidor no coinciden, **gana el que tenga más experiencia (XP)**. Así nunca se pierde el avance más reciente por el orden en que se conecten los dispositivos.
- **Sin conexión**: el juego funciona igual y guarda todo en el dispositivo; en cuanto hay red, sube lo pendiente (incluidas las partidas encoladas). El niño nunca ve un error de conexión.

En la pantalla de Progreso, los jugadores registrados ven **🏆 Mejores jugadores**: el top 10 por experiencia, con su propia fila resaltada ("¡tú!"). Es el incentivo social del registro.

> El modo 2 jugadores sigue sin contar para nada (es modo fiesta). Los minijuegos sí suman al progreso y al ranking, pero no aparecen en el histórico por categoría del panel (no tienen categoría).

### 7.3 Progreso (pantalla del niño)

Muestra con tarjetas y gráficos sencillos: nivel y XP, monedas, partidas, victorias, precisión, % de adivinanzas, racha, mejor puntuación, tiempo promedio, parejas encontradas, categoría favorita, partidas por categoría (barras) y pegatinas.

### 7.4 Zona de padres

Protegida por una **puerta matemática** (una multiplicación simple, ej. "¿Cuánto es 6 × 8?") que un niño pequeño no resuelve al instante.

- **Límite de juego diario**: Sin límite / 15 / 30 / 60 min. Al alcanzarlo, el juego muestra "🌙 ¡Hora de descansar!" y no permite iniciar partidas hasta el día siguiente.
- **Resumen por hijo**: nivel, partidas, victorias, precisión, adivinanzas, tiempo total y racha de días de cada perfil.
- **🔒 Política de privacidad**: enlace a `/privacidad`, donde se explica qué datos se tratan y cómo pedir su borrado.

---

## 8. Configuración y accesibilidad

| Ajuste | Efecto |
| --- | --- |
| 🔊 Sonidos | Efectos del juego (activado por defecto) |
| 🎵 Música | Melodía suave de fondo |
| 🌙 Modo oscuro | Paleta nocturna en toda la app |
| 🌐 Idioma | **Español o inglés**: cambia toda la app (menús, adivinanzas, logros, misiones, mascota y voz) al instante |
| 🗣 Narración por voz | Lee adivinanzas y resultados en voz alta, en el idioma elegido |
| 🔆 Alto contraste | Colores más intensos |
| 🌍 Modo bilingüe | Al encontrar una pareja, muestra y pronuncia la palabra en los **dos** idiomas ("¡Perro! 🇬🇧 Dog"), sea cual sea el idioma de la app |
| 🗑 Restablecer | Borra todo el progreso **del perfil activo** (con confirmación) |

Accesibilidad incorporada siempre: botones grandes aptos para dedos pequeños, texto grande, etiquetas para lectores de pantalla, foco visible al navegar con teclado, y respeto de la preferencia del sistema "reducir movimiento" (desactiva animaciones).

---

## 9. La mascota guía

Acompaña todas las pantallas de juego con globos de texto: da la bienvenida, celebra parejas y respuestas correctas, anima tras los errores y comenta la victoria o derrota. La mascota es **equipable** en la tienda (búho por defecto). Ejemplos de frases: "¡Muy bien!", "¡Excelente memoria!", "¡Tú puedes!", "✨ ¡PAREJA DORADA!".

---

## 10. Panel administrativo (`/admin`)

Herramienta para el equipo que opera la app (requiere cuenta con rol **ADMIN**). El seed crea la cuenta con una contraseña **aleatoria que se imprime una sola vez** por consola —o la de `SEED_ADMIN_PASSWORD` si la defines—; cámbiala desde 🔐 Cuenta tras la instalación.

| Pestaña | Funciones |
| --- | --- |
| 📊 Resumen | Jugadores, **partidas de memoria** (histórico con categoría, también de los últimos 7 días), categorías, adivinanzas y partidas por categoría |
| 📚 Contenido | Por categoría: ver/agregar/eliminar **cartas** (nombre + emoji, opcionalmente URL de imagen/audio) y **adivinanzas** (pregunta, explicación y 3 respuestas marcando la correcta) |
| 🏆 Ranking | Top 20 jugadores por experiencia, con victorias y mejor puntuación |
| 👥 Usuarios | Lista de participantes con sus estadísticas (aquí "partidas" incluye **todos los juegos**, minijuegos incluidos); eliminar usuarios |
| 🔐 Cuenta | Cambiar la contraseña del administrador (obligatorio tras la instalación: el seed genera una contraseña aleatoria que se muestra una sola vez) |

> Dos cifras de "partidas" conviven a propósito: en Resumen es el histórico del juego de memoria (lo que permite el gráfico por categoría); en Usuarios es el total de cada jugador, que incluye los minijuegos.

Los cambios de contenido quedan en la base de datos central y **no requieren tocar código**: el juego descarga las categorías del servidor cada vez que se abre y las guarda en caché, así que una carta o adivinanza nueva aparece en la siguiente partida. Si el servidor no está disponible, el juego usa el contenido que ya tenía (nunca se queda sin jugar).

> Requisito para que una categoría del servidor se use en el juego: al menos 12 cartas (las del modo difícil) y 1 adivinanza. Las categorías incompletas se ignoran.

---

## 11. Cuentas y roles

| Rol | Cómo se obtiene | Qué puede hacer |
| --- | --- | --- |
| **Participante** | ➕ Nuevo jugador en el juego: apodo único + código de reingreso | Jugar, sumar al ranking, recuperar su cuenta en otro dispositivo con 🔑 Ya me registré (apodo + código) |
| **Perfil local** | Se crea si no hay servidor disponible | Jugar con todo el progreso guardado en ese dispositivo (sin ranking) |
| **Adulto (PADRE)** | Registro en `/cuenta` con correo y contraseña (mínimo 10 caracteres) | Crear, listar y borrar los perfiles de sus hijos; abrir la sesión de juego de cada uno. No puede ver ni tocar los perfiles de otra familia |
| **ADMIN** | Creado por el seed o por otro admin | Todo lo anterior + panel administrativo |

El juego **no exige registro para jugar**: sin conexión, el progreso vive en el dispositivo. El registro añade identidad única y ranking.

---

## 12. Reglas de negocio destacadas (resumen para QA)

1. La vista previa dura 5 s exactos; en modo sonido no hay vista previa.
2. El cronómetro se pausa con una adivinanza abierta y durante la pantalla de resultado.
3. La adivinanza aparece después de **cada** pareja, incluida la última (el resultado se muestra al cerrar la adivinanza).
4. Las misiones se renuevan si la fecha guardada ≠ hoy; el progreso de misiones solo avanza con partidas de 1 jugador y minijuegos.
5. El modo 2 jugadores no escribe estadísticas, misiones ni logros.
6. Los power-ups fallan con mensaje amable si no alcanzan las monedas; nunca dejan saldo negativo.
7. El límite parental se evalúa al **iniciar** una partida (no corta una partida en curso).
8. Restablecer progreso afecta solo al perfil activo; borra también compras y pegatinas.
9. El progreso antiguo (versión sin perfiles) migra automáticamente al primer perfil al abrir la app.
10. Un apodo de participante no se puede repetir ni cambiando mayúsculas o acentos; el botón de crear queda bloqueado mientras el apodo esté ocupado.
11. Si no hay servidor al crear un jugador, el perfil se crea local (📴) sin bloquear al niño.
12. Una partida que no se pudo enviar se reintenta al abrir la app o al recuperar la conexión; los rechazos definitivos (nombre borrado, datos inválidos) se descartan tras el intento.
13. El progreso se sube unos segundos después de cada cambio, al ocultarse la app y al volver la conexión; si nada cambió, no se reenvía.
14. Al iniciar, cambiar de jugador o entrar con 🔑, se compara el progreso local con el del servidor y **gana el de más XP**.
15. Las misiones recuperadas de otro dispositivo solo se mantienen si son del día de hoy; si no, se generan misiones nuevas.
16. Restablecer progreso borra el perfil local; la próxima subida sobrescribe también lo que había en el servidor.
