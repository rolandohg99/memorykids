import type {
  Achievement,
  Category,
  Mission,
  MissionType,
  ModeConfig,
  ShopAvatar,
  ShopBackground,
  ShopCardBack,
} from "./types";

/**
 * Contenido educativo del juego: categorías, cartas (ES/EN), adivinanzas,
 * tienda, misiones y logros. En la fase 2 (backend NestJS + Prisma) este
 * contenido se servirá desde PostgreSQL y será administrable desde el panel.
 */

const c = (face: string, label: string, en: string) => ({
  id: label.toLowerCase().replace(/\s/g, "-"),
  face,
  label,
  en,
});

export const CATEGORIES: Category[] = [
  {
    id: "animales",
    name: "Animales",
    emoji: "🐶",
    unlockLevel: 1,
    gradient: "from-amber-400 to-orange-500",
    cards: [
      c("🐶", "Perro", "Dog"), c("🐱", "Gato", "Cat"), c("🐰", "Conejo", "Rabbit"), c("🦁", "León", "Lion"),
      c("🐘", "Elefante", "Elephant"), c("🐵", "Mono", "Monkey"), c("🦒", "Jirafa", "Giraffe"), c("🐸", "Rana", "Frog"),
      c("🐷", "Cerdo", "Pig"), c("🐮", "Vaca", "Cow"), c("🐔", "Gallina", "Hen"), c("🦉", "Búho", "Owl"),
    ],
    riddles: [
      {
        question: "Tengo cuatro patas, doy muchos ladridos y soy el mejor amigo del hombre.",
        options: [{ emoji: "🐶", text: "Perro" }, { emoji: "🐱", text: "Gato" }, { emoji: "🐰", text: "Conejo" }],
        correct: 0,
        explanation: "El perro es conocido como el mejor amigo del hombre.",
      },
      {
        question: "Soy el rey de la selva y tengo una melena muy elegante.",
        options: [{ emoji: "🐵", text: "Mono" }, { emoji: "🦁", text: "León" }, { emoji: "🐘", text: "Elefante" }],
        correct: 1,
        explanation: "Al león se le llama el rey de la selva por su gran melena y su rugido.",
      },
      {
        question: "Tengo orejas muy largas, salto muy alto y me encantan las zanahorias.",
        options: [{ emoji: "🐰", text: "Conejo" }, { emoji: "🐸", text: "Rana" }, { emoji: "🐔", text: "Gallina" }],
        correct: 0,
        explanation: "El conejo tiene orejas largas y le encanta comer zanahorias.",
      },
      {
        question: "Soy muy grande, tengo una trompa larga y orejas gigantes.",
        options: [{ emoji: "🐮", text: "Vaca" }, { emoji: "🦒", text: "Jirafa" }, { emoji: "🐘", text: "Elefante" }],
        correct: 2,
        explanation: "El elefante usa su trompa para comer, beber y saludar a sus amigos.",
      },
      {
        question: "Hago 'muuu' y doy leche muy rica.",
        options: [{ emoji: "🐮", text: "Vaca" }, { emoji: "🐷", text: "Cerdo" }, { emoji: "🐔", text: "Gallina" }],
        correct: 0,
        explanation: "La vaca nos da la leche con la que se hace el queso y el yogur.",
      },
      {
        question: "Salto de rama en rama y me encantan los plátanos.",
        options: [{ emoji: "🦉", text: "Búho" }, { emoji: "🐵", text: "Mono" }, { emoji: "🐸", text: "Rana" }],
        correct: 1,
        explanation: "El mono trepa por los árboles y come plátanos.",
      },
      {
        question: "Vivo en la granja, pongo huevos y digo co-co-có.",
        options: [{ emoji: "🐔", text: "Gallina" }, { emoji: "🐰", text: "Conejo" }, { emoji: "🐮", text: "Vaca" }],
        correct: 0,
        explanation: "La gallina pone los huevos que comemos en el desayuno.",
      },
      {
        question: "Soy verde, salto en el estanque y digo croac croac.",
        options: [{ emoji: "🐵", text: "Mono" }, { emoji: "🐸", text: "Rana" }, { emoji: "🦒", text: "Jirafa" }],
        correct: 1,
        explanation: "La rana vive cerca del agua y salta muy lejos con sus patas traseras.",
      },
    ],
  },
  {
    id: "frutas",
    name: "Frutas",
    emoji: "🍎",
    unlockLevel: 1,
    gradient: "from-rose-400 to-red-500",
    cards: [
      c("🍎", "Manzana", "Apple"), c("🍌", "Plátano", "Banana"), c("🍇", "Uvas", "Grapes"), c("🍓", "Fresa", "Strawberry"),
      c("🍉", "Sandía", "Watermelon"), c("🍍", "Piña", "Pineapple"), c("🥝", "Kiwi", "Kiwi"), c("🍑", "Durazno", "Peach"),
      c("🍒", "Cerezas", "Cherries"), c("🥭", "Mango", "Mango"), c("🍋", "Limón", "Lemon"), c("🍐", "Pera", "Pear"),
    ],
    riddles: [
      {
        question: "Soy amarillo y alargado, y a los monos les encanto.",
        options: [{ emoji: "🍎", text: "Manzana" }, { emoji: "🍌", text: "Plátano" }, { emoji: "🍇", text: "Uvas" }],
        correct: 1,
        explanation: "El plátano es la fruta favorita de los monos.",
      },
      {
        question: "Soy roja, pequeñita y tengo puntitos por todo mi cuerpo.",
        options: [{ emoji: "🍓", text: "Fresa" }, { emoji: "🍉", text: "Sandía" }, { emoji: "🍋", text: "Limón" }],
        correct: 0,
        explanation: "La fresa es roja con pequeñas semillas que parecen puntitos.",
      },
      {
        question: "Soy verde por fuera, roja por dentro y tengo semillas negras.",
        options: [{ emoji: "🥝", text: "Kiwi" }, { emoji: "🍒", text: "Cerezas" }, { emoji: "🍉", text: "Sandía" }],
        correct: 2,
        explanation: "La sandía es verde por fuera y muy roja y jugosa por dentro.",
      },
      {
        question: "Soy amarillo y muy ácido, ¡si me pruebas harás una cara chistosa!",
        options: [{ emoji: "🍋", text: "Limón" }, { emoji: "🥭", text: "Mango" }, { emoji: "🍐", text: "Pera" }],
        correct: 0,
        explanation: "El limón es tan ácido que nos hace cerrar los ojos al probarlo.",
      },
      {
        question: "Puedo ser morada o verde y crezco en racimos.",
        options: [{ emoji: "🍓", text: "Fresa" }, { emoji: "🍇", text: "Uvas" }, { emoji: "🍑", text: "Durazno" }],
        correct: 1,
        explanation: "Las uvas crecen juntas en racimos y con ellas se hacen las pasas.",
      },
      {
        question: "Tengo una corona de hojas verdes y soy dulce por dentro.",
        options: [{ emoji: "🍍", text: "Piña" }, { emoji: "🍎", text: "Manzana" }, { emoji: "🥝", text: "Kiwi" }],
        correct: 0,
        explanation: "La piña tiene una corona de hojas, ¡parece una reina!",
      },
      {
        question: "Puedo ser roja o verde, soy crujiente y dicen que una al día es muy sana.",
        options: [{ emoji: "🍒", text: "Cerezas" }, { emoji: "🍉", text: "Sandía" }, { emoji: "🍎", text: "Manzana" }],
        correct: 2,
        explanation: "Dicen que una manzana al día mantiene sano al doctor... ¡y a ti!",
      },
      {
        question: "Somos pequeñas y rojas, tenemos palito y siempre vamos de dos en dos.",
        options: [{ emoji: "🍒", text: "Cerezas" }, { emoji: "🍓", text: "Fresa" }, { emoji: "🍇", text: "Uvas" }],
        correct: 0,
        explanation: "Las cerezas suelen venir unidas en parejas por sus tallitos.",
      },
    ],
  },
  {
    id: "vehiculos",
    name: "Vehículos",
    emoji: "🚗",
    unlockLevel: 2,
    gradient: "from-sky-400 to-blue-600",
    cards: [
      c("🚗", "Auto", "Car"), c("🚌", "Autobús", "Bus"), c("🚒", "Camión de bomberos", "Fire truck"), c("🚑", "Ambulancia", "Ambulance"),
      c("🚜", "Tractor", "Tractor"), c("🏍️", "Motocicleta", "Motorcycle"), c("🚲", "Bicicleta", "Bicycle"), c("✈️", "Avión", "Airplane"),
      c("🚁", "Helicóptero", "Helicopter"), c("🚂", "Tren", "Train"), c("🚀", "Cohete", "Rocket"), c("⛵", "Velero", "Sailboat"),
    ],
    riddles: [
      {
        question: "Vuelo por el cielo y llevo a las personas a lugares muy lejanos.",
        options: [{ emoji: "🚗", text: "Auto" }, { emoji: "✈️", text: "Avión" }, { emoji: "🚲", text: "Bicicleta" }],
        correct: 1,
        explanation: "El avión vuela muy alto y puede cruzar océanos enteros.",
      },
      {
        question: "Soy rojo, tengo una sirena muy fuerte y ayudo a apagar incendios.",
        options: [{ emoji: "🚒", text: "Camión de bomberos" }, { emoji: "🚌", text: "Autobús" }, { emoji: "🚜", text: "Tractor" }],
        correct: 0,
        explanation: "El camión de bomberos lleva agua y escaleras para apagar el fuego.",
      },
      {
        question: "Tengo dos ruedas y pedales, y me mueves con la fuerza de tus piernas.",
        options: [{ emoji: "🏍️", text: "Motocicleta" }, { emoji: "🚂", text: "Tren" }, { emoji: "🚲", text: "Bicicleta" }],
        correct: 2,
        explanation: "La bicicleta funciona pedaleando, ¡y además es buen ejercicio!",
      },
      {
        question: "Viajo sobre rieles y hago chu-chuuu.",
        options: [{ emoji: "🚂", text: "Tren" }, { emoji: "🚁", text: "Helicóptero" }, { emoji: "⛵", text: "Velero" }],
        correct: 0,
        explanation: "El tren viaja sobre rieles y puede llevar muchos vagones.",
      },
      {
        question: "Llevo a muchos niños a la escuela cada mañana.",
        options: [{ emoji: "🚑", text: "Ambulancia" }, { emoji: "🚌", text: "Autobús" }, { emoji: "🚀", text: "Cohete" }],
        correct: 1,
        explanation: "El autobús escolar recoge a los niños y los lleva a la escuela.",
      },
      {
        question: "Trabajo en el campo ayudando al granjero a sembrar.",
        options: [{ emoji: "🚜", text: "Tractor" }, { emoji: "🚗", text: "Auto" }, { emoji: "🏍️", text: "Motocicleta" }],
        correct: 0,
        explanation: "El tractor tiene ruedas enormes para trabajar en la tierra.",
      },
      {
        question: "Vuelo con hélices que giran y puedo quedarme quieto en el aire.",
        options: [{ emoji: "✈️", text: "Avión" }, { emoji: "🚁", text: "Helicóptero" }, { emoji: "🚂", text: "Tren" }],
        correct: 1,
        explanation: "El helicóptero puede volar sin moverse del lugar, como un colibrí.",
      },
      {
        question: "Navego por el mar empujado por el viento.",
        options: [{ emoji: "⛵", text: "Velero" }, { emoji: "🚑", text: "Ambulancia" }, { emoji: "🚲", text: "Bicicleta" }],
        correct: 0,
        explanation: "El velero usa sus velas para atrapar el viento y navegar.",
      },
    ],
  },
  {
    id: "letras",
    name: "Letras",
    emoji: "🔤",
    unlockLevel: 2,
    gradient: "from-violet-400 to-purple-600",
    cards: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].map((l) => c(l, `Letra ${l}`, `Letter ${l}`)),
    riddles: [
      {
        question: "Soy la primera letra del abecedario.",
        options: [{ emoji: "🅰️", text: "A" }, { emoji: "🅱️", text: "B" }, { emoji: "©️", text: "C" }],
        correct: 0,
        explanation: "El abecedario empieza con la letra A: A, B, C...",
      },
      {
        question: "Con esta letra empieza la palabra 'Mamá'.",
        options: [{ emoji: "🔵", text: "P" }, { emoji: "🟣", text: "M" }, { emoji: "🟢", text: "S" }],
        correct: 1,
        explanation: "Mamá empieza con la letra M, como Mesa y Mono.",
      },
      {
        question: "Soy la letra con la que empieza la palabra 'Sol'.",
        options: [{ emoji: "🌞", text: "S" }, { emoji: "🌙", text: "L" }, { emoji: "⭐", text: "T" }],
        correct: 0,
        explanation: "Sol empieza con S, como Sapo y Sandía.",
      },
      {
        question: "Con esta letra empiezan 'Perro' y 'Pelota'.",
        options: [{ emoji: "🔴", text: "T" }, { emoji: "🟠", text: "P" }, { emoji: "🟡", text: "R" }],
        correct: 1,
        explanation: "Perro y Pelota empiezan con P, ¡igual que Papá!",
      },
      {
        question: "Soy una vocal redonda como un aro.",
        options: [{ emoji: "⭕", text: "O" }, { emoji: "🔺", text: "A" }, { emoji: "🔷", text: "U" }],
        correct: 0,
        explanation: "La letra O es redonda como una rueda o un aro.",
      },
      {
        question: "Con esta letra empiezan 'Luna' y 'León'.",
        options: [{ emoji: "🌙", text: "L" }, { emoji: "🦁", text: "N" }, { emoji: "⭐", text: "M" }],
        correct: 0,
        explanation: "Luna y León empiezan con la letra L.",
      },
      {
        question: "Soy la última letra del abecedario.",
        options: [{ emoji: "🔤", text: "X" }, { emoji: "💤", text: "Z" }, { emoji: "🔡", text: "Y" }],
        correct: 1,
        explanation: "El abecedario termina con la Z: ... X, Y, Z.",
      },
      {
        question: "Con esta letra empiezan 'Elefante' y 'Estrella'.",
        options: [{ emoji: "🐘", text: "E" }, { emoji: "⭐", text: "I" }, { emoji: "🎈", text: "A" }],
        correct: 0,
        explanation: "Elefante y Estrella empiezan con la vocal E.",
      },
    ],
  },
  {
    id: "numeros",
    name: "Números",
    emoji: "🔢",
    unlockLevel: 3,
    gradient: "from-teal-400 to-emerald-600",
    cards: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"].map((n) => c(n, `Número ${n}`, `Number ${n}`)),
    riddles: [
      {
        question: "¿Cuántos dedos tienes en una mano?",
        options: [{ emoji: "3️⃣", text: "Tres" }, { emoji: "5️⃣", text: "Cinco" }, { emoji: "7️⃣", text: "Siete" }],
        correct: 1,
        explanation: "Cada mano tiene cinco dedos. ¡Cuéntalos!",
      },
      {
        question: "¿Cuántas patas tiene un perro?",
        options: [{ emoji: "4️⃣", text: "Cuatro" }, { emoji: "2️⃣", text: "Dos" }, { emoji: "6️⃣", text: "Seis" }],
        correct: 0,
        explanation: "Los perros caminan sobre sus cuatro patas.",
      },
      {
        question: "Si tienes 2 manzanas y te regalan 1 más, ¿cuántas tienes?",
        options: [{ emoji: "2️⃣", text: "Dos" }, { emoji: "4️⃣", text: "Cuatro" }, { emoji: "3️⃣", text: "Tres" }],
        correct: 2,
        explanation: "2 más 1 son 3. ¡Muy bien sumado!",
      },
      {
        question: "¿Cuántas ruedas tiene una bicicleta?",
        options: [{ emoji: "2️⃣", text: "Dos" }, { emoji: "3️⃣", text: "Tres" }, { emoji: "4️⃣", text: "Cuatro" }],
        correct: 0,
        explanation: "La bicicleta tiene dos ruedas, por eso se llama 'bi-cicleta'.",
      },
      {
        question: "¿Cuántos colores tiene un semáforo?",
        options: [{ emoji: "5️⃣", text: "Cinco" }, { emoji: "3️⃣", text: "Tres" }, { emoji: "2️⃣", text: "Dos" }],
        correct: 1,
        explanation: "El semáforo tiene tres colores: rojo, amarillo y verde.",
      },
      {
        question: "¿Cuántos dedos tienes en las dos manos juntas?",
        options: [{ emoji: "🔟", text: "Diez" }, { emoji: "8️⃣", text: "Ocho" }, { emoji: "5️⃣", text: "Cinco" }],
        correct: 0,
        explanation: "5 dedos más 5 dedos son 10 dedos en total.",
      },
      {
        question: "Si tienes 5 globos y se te vuela 1, ¿cuántos te quedan?",
        options: [{ emoji: "3️⃣", text: "Tres" }, { emoji: "4️⃣", text: "Cuatro" }, { emoji: "5️⃣", text: "Cinco" }],
        correct: 1,
        explanation: "5 menos 1 son 4 globos. ¡Bien restado!",
      },
      {
        question: "¿Cuántas patas tiene una araña?",
        options: [{ emoji: "6️⃣", text: "Seis" }, { emoji: "🔟", text: "Diez" }, { emoji: "8️⃣", text: "Ocho" }],
        correct: 2,
        explanation: "Las arañas tienen 8 patas, ¡por eso tejen tan rápido!",
      },
    ],
  },
  {
    id: "colores",
    name: "Colores",
    emoji: "🎨",
    unlockLevel: 3,
    gradient: "from-fuchsia-400 to-pink-600",
    cards: [
      c("🔴", "Rojo", "Red"), c("🟠", "Naranja", "Orange"), c("🟡", "Amarillo", "Yellow"), c("🟢", "Verde", "Green"),
      c("🔵", "Azul", "Blue"), c("🟣", "Morado", "Purple"), c("🟤", "Marrón", "Brown"), c("⚫", "Negro", "Black"),
      c("⚪", "Blanco", "White"), c("💗", "Rosa", "Pink"), c("🩵", "Celeste", "Light blue"), c("🩶", "Gris", "Gray"),
    ],
    riddles: [
      {
        question: "Soy el color del sol y de los plátanos.",
        options: [{ emoji: "🟡", text: "Amarillo" }, { emoji: "🔵", text: "Azul" }, { emoji: "🟢", text: "Verde" }],
        correct: 0,
        explanation: "El sol y los plátanos son de color amarillo.",
      },
      {
        question: "Soy el color del pasto y de las hojas de los árboles.",
        options: [{ emoji: "🔴", text: "Rojo" }, { emoji: "🟢", text: "Verde" }, { emoji: "🟣", text: "Morado" }],
        correct: 1,
        explanation: "Las plantas son verdes gracias a la clorofila.",
      },
      {
        question: "Soy el color del cielo en un día despejado.",
        options: [{ emoji: "🟤", text: "Marrón" }, { emoji: "🟠", text: "Naranja" }, { emoji: "🔵", text: "Azul" }],
        correct: 2,
        explanation: "En un día sin nubes, el cielo se ve de color azul.",
      },
      {
        question: "Soy el color de las fresas y de los tomates.",
        options: [{ emoji: "🔴", text: "Rojo" }, { emoji: "⚪", text: "Blanco" }, { emoji: "🟡", text: "Amarillo" }],
        correct: 0,
        explanation: "Las fresas y los tomates maduros son de color rojo.",
      },
      {
        question: "Soy el color de las naranjas y las zanahorias.",
        options: [{ emoji: "🟣", text: "Morado" }, { emoji: "🟠", text: "Naranja" }, { emoji: "🩶", text: "Gris" }],
        correct: 1,
        explanation: "¡La naranja es una fruta que le dio nombre a su color!",
      },
      {
        question: "Soy el color de la noche sin estrellas.",
        options: [{ emoji: "⚫", text: "Negro" }, { emoji: "💗", text: "Rosa" }, { emoji: "🟢", text: "Verde" }],
        correct: 0,
        explanation: "Cuando no hay luz, todo se ve de color negro.",
      },
      {
        question: "Soy el color de la nieve y de las nubes.",
        options: [{ emoji: "🩵", text: "Celeste" }, { emoji: "⚪", text: "Blanco" }, { emoji: "🟤", text: "Marrón" }],
        correct: 1,
        explanation: "La nieve y las nubes esponjosas son blancas.",
      },
      {
        question: "Mezcla azul y rojo, y me encontrarás.",
        options: [{ emoji: "🟣", text: "Morado" }, { emoji: "🟠", text: "Naranja" }, { emoji: "🟢", text: "Verde" }],
        correct: 0,
        explanation: "Azul + rojo = morado. ¡Mezclar colores es magia!",
      },
    ],
  },
  {
    id: "dinosaurios",
    name: "Dinosaurios",
    emoji: "🦖",
    unlockLevel: 4,
    gradient: "from-lime-400 to-green-600",
    cards: [
      c("🦖", "T-Rex", "T-Rex"), c("🦕", "Cuellilargo", "Long neck"), c("🥚", "Huevo de dino", "Dino egg"), c("🌋", "Volcán", "Volcano"),
      c("🦴", "Hueso", "Bone"), c("🌿", "Helecho", "Fern"), c("🏔️", "Montaña", "Mountain"), c("🐊", "Cocodrilo", "Crocodile"),
      c("🪨", "Roca", "Rock"), c("🌴", "Palmera", "Palm tree"), c("👣", "Huellas", "Footprints"), c("☄️", "Meteorito", "Meteorite"),
    ],
    riddles: [
      {
        question: "Soy el dinosaurio más famoso, con dientes enormes y bracitos pequeños.",
        options: [{ emoji: "🦕", text: "Cuellilargo" }, { emoji: "🦖", text: "T-Rex" }, { emoji: "🐊", text: "Cocodrilo" }],
        correct: 1,
        explanation: "El Tiranosaurio Rex tenía dientes gigantes y brazos muy cortitos.",
      },
      {
        question: "Tengo el cuello muy largo para comer las hojas de los árboles más altos.",
        options: [{ emoji: "🦕", text: "Cuellilargo" }, { emoji: "🦖", text: "T-Rex" }, { emoji: "🥚", text: "Huevo" }],
        correct: 0,
        explanation: "Los dinosaurios de cuello largo, como el Braquiosaurio, comían hojas altas.",
      },
      {
        question: "Los dinosaurios bebés nacían de mí. Soy ovalado y frágil.",
        options: [{ emoji: "🪨", text: "Roca" }, { emoji: "🌋", text: "Volcán" }, { emoji: "🥚", text: "Huevo" }],
        correct: 2,
        explanation: "Los dinosaurios ponían huevos, ¡igual que las aves de hoy!",
      },
      {
        question: "Escupo lava y fuego caliente desde lo alto de la montaña.",
        options: [{ emoji: "🌋", text: "Volcán" }, { emoji: "🏔️", text: "Montaña" }, { emoji: "☄️", text: "Meteorito" }],
        correct: 0,
        explanation: "Los volcanes lanzan lava, que es roca derretida muy caliente.",
      },
      {
        question: "Los científicos me buscan para conocer a los dinosaurios, y tú también me tienes dentro del cuerpo.",
        options: [{ emoji: "🌿", text: "Helecho" }, { emoji: "🦴", text: "Hueso" }, { emoji: "👣", text: "Huellas" }],
        correct: 1,
        explanation: "Gracias a los huesos fósiles sabemos cómo eran los dinosaurios.",
      },
      {
        question: "Caí del cielo hace millones de años con una gran explosión.",
        options: [{ emoji: "☄️", text: "Meteorito" }, { emoji: "🥚", text: "Huevo" }, { emoji: "🌴", text: "Palmera" }],
        correct: 0,
        explanation: "Un meteorito gigante cambió el mundo de los dinosaurios.",
      },
      {
        question: "Tengo tres cuernos en mi cabeza y un gran escudo en el cuello.",
        options: [{ emoji: "🦖", text: "T-Rex" }, { emoji: "🦕", text: "Cuellilargo" }, { emoji: "🦏", text: "Triceratops" }],
        correct: 2,
        explanation: "El Triceratops usaba sus tres cuernos para defenderse.",
      },
      {
        question: "Soy un reptil de hoy que parece un dinosaurio y vivo en los ríos.",
        options: [{ emoji: "🐊", text: "Cocodrilo" }, { emoji: "🐸", text: "Rana" }, { emoji: "🦉", text: "Búho" }],
        correct: 0,
        explanation: "Los cocodrilos ya existían en la época de los dinosaurios.",
      },
    ],
  },
  {
    id: "espacio",
    name: "Espacio",
    emoji: "⭐",
    unlockLevel: 4,
    gradient: "from-indigo-500 to-blue-900",
    cards: [
      c("🌞", "Sol", "Sun"), c("🌙", "Luna", "Moon"), c("⭐", "Estrella", "Star"), c("🪐", "Saturno", "Saturn"),
      c("🚀", "Cohete", "Rocket"), c("👨‍🚀", "Astronauta", "Astronaut"), c("🛸", "Ovni", "UFO"), c("☄️", "Cometa", "Comet"),
      c("🌍", "Tierra", "Earth"), c("🌟", "Estrella brillante", "Bright star"), c("🔭", "Telescopio", "Telescope"), c("🌌", "Galaxia", "Galaxy"),
    ],
    riddles: [
      {
        question: "Ilumino el día y doy calor a la Tierra.",
        options: [{ emoji: "🌙", text: "Luna" }, { emoji: "🌞", text: "Sol" }, { emoji: "⭐", text: "Estrella" }],
        correct: 1,
        explanation: "El Sol es la estrella que nos da luz y calor cada día.",
      },
      {
        question: "Salgo por la noche y a veces me veo redonda y a veces como una sonrisa.",
        options: [{ emoji: "🌙", text: "Luna" }, { emoji: "🪐", text: "Saturno" }, { emoji: "☄️", text: "Cometa" }],
        correct: 0,
        explanation: "La Luna cambia de forma cada noche: son sus fases.",
      },
      {
        question: "Viajo al espacio con fuego en mi cola y llevo astronautas.",
        options: [{ emoji: "🛸", text: "Ovni" }, { emoji: "🔭", text: "Telescopio" }, { emoji: "🚀", text: "Cohete" }],
        correct: 2,
        explanation: "El cohete despega con mucha fuerza para llegar al espacio.",
      },
      {
        question: "Camino por el espacio con un traje especial y un casco.",
        options: [{ emoji: "👨‍🚀", text: "Astronauta" }, { emoji: "🛸", text: "Ovni" }, { emoji: "🌟", text: "Estrella" }],
        correct: 0,
        explanation: "El traje del astronauta le da aire para respirar en el espacio.",
      },
      {
        question: "Soy el planeta azul donde vives tú.",
        options: [{ emoji: "🪐", text: "Saturno" }, { emoji: "🌍", text: "Tierra" }, { emoji: "🌞", text: "Sol" }],
        correct: 1,
        explanation: "La Tierra se ve azul desde el espacio por sus océanos.",
      },
      {
        question: "Tengo anillos gigantes a mi alrededor.",
        options: [{ emoji: "🪐", text: "Saturno" }, { emoji: "🌍", text: "Tierra" }, { emoji: "🌙", text: "Luna" }],
        correct: 0,
        explanation: "Los anillos de Saturno están hechos de hielo y rocas.",
      },
      {
        question: "Sirvo para mirar las estrellas desde tu casa.",
        options: [{ emoji: "🔭", text: "Telescopio" }, { emoji: "🚀", text: "Cohete" }, { emoji: "🌌", text: "Galaxia" }],
        correct: 0,
        explanation: "El telescopio hace que las cosas lejanas se vean cerca.",
      },
      {
        question: "Cruzo el cielo muy rápido con una cola brillante.",
        options: [{ emoji: "🌙", text: "Luna" }, { emoji: "☄️", text: "Cometa" }, { emoji: "👨‍🚀", text: "Astronauta" }],
        correct: 1,
        explanation: "Los cometas dejan una cola de polvo y hielo brillante.",
      },
    ],
  },
  {
    id: "paises",
    name: "Países",
    emoji: "🌍",
    unlockLevel: 5,
    gradient: "from-cyan-400 to-teal-600",
    cards: [
      c("🇵🇪", "Perú", "Peru"), c("🇲🇽", "México", "Mexico"), c("🇪🇸", "España", "Spain"), c("🇦🇷", "Argentina", "Argentina"),
      c("🇧🇷", "Brasil", "Brazil"), c("🇺🇸", "Estados Unidos", "United States"), c("🇫🇷", "Francia", "France"), c("🇮🇹", "Italia", "Italy"),
      c("🇯🇵", "Japón", "Japan"), c("🇨🇦", "Canadá", "Canada"), c("🇨🇴", "Colombia", "Colombia"), c("🇨🇱", "Chile", "Chile"),
    ],
    riddles: [
      {
        question: "Mi bandera es roja y blanca, y en mi tierra vivieron los Incas.",
        options: [{ emoji: "🇵🇪", text: "Perú" }, { emoji: "🇧🇷", text: "Brasil" }, { emoji: "🇯🇵", text: "Japón" }],
        correct: 0,
        explanation: "Los Incas construyeron Machu Picchu en Perú.",
      },
      {
        question: "Soy el país de los tacos y los mariachis.",
        options: [{ emoji: "🇮🇹", text: "Italia" }, { emoji: "🇲🇽", text: "México" }, { emoji: "🇫🇷", text: "Francia" }],
        correct: 1,
        explanation: "Los tacos y la música de mariachi vienen de México.",
      },
      {
        question: "En mi país está la Torre Eiffel.",
        options: [{ emoji: "🇫🇷", text: "Francia" }, { emoji: "🇪🇸", text: "España" }, { emoji: "🇦🇷", text: "Argentina" }],
        correct: 0,
        explanation: "La Torre Eiffel está en París, la capital de Francia.",
      },
      {
        question: "En mi país se baila tango y se come un rico asado.",
        options: [{ emoji: "🇨🇱", text: "Chile" }, { emoji: "🇦🇷", text: "Argentina" }, { emoji: "🇨🇴", text: "Colombia" }],
        correct: 1,
        explanation: "El tango nació en Argentina, en la ciudad de Buenos Aires.",
      },
      {
        question: "Soy el país de la pizza y los espaguetis.",
        options: [{ emoji: "🇮🇹", text: "Italia" }, { emoji: "🇺🇸", text: "Estados Unidos" }, { emoji: "🇵🇪", text: "Perú" }],
        correct: 0,
        explanation: "La pizza y la pasta nacieron en Italia. ¡Buon appetito!",
      },
      {
        question: "Mi bandera tiene un círculo rojo y de aquí viene el sushi.",
        options: [{ emoji: "🇨🇦", text: "Canadá" }, { emoji: "🇯🇵", text: "Japón" }, { emoji: "🇪🇸", text: "España" }],
        correct: 1,
        explanation: "El círculo rojo de la bandera de Japón representa el sol.",
      },
      {
        question: "Mi bandera tiene una hoja roja de un árbol llamado arce.",
        options: [{ emoji: "🇨🇦", text: "Canadá" }, { emoji: "🇧🇷", text: "Brasil" }, { emoji: "🇲🇽", text: "México" }],
        correct: 0,
        explanation: "En Canadá hay muchos árboles de arce, ¡y de ellos sale la miel de maple!",
      },
      {
        question: "En mi país está la selva del Amazonas y se habla portugués.",
        options: [{ emoji: "🇨🇴", text: "Colombia" }, { emoji: "🇧🇷", text: "Brasil" }, { emoji: "🇨🇱", text: "Chile" }],
        correct: 1,
        explanation: "Brasil es el país más grande de Sudamérica y allí se habla portugués.",
      },
    ],
  },
  {
    id: "objetos",
    name: "Objetos",
    emoji: "🏠",
    unlockLevel: 5,
    gradient: "from-orange-400 to-amber-600",
    cards: [
      c("🏠", "Casa", "House"), c("⚽", "Pelota", "Ball"), c("🎈", "Globo", "Balloon"), c("📚", "Libros", "Books"),
      c("✏️", "Lápiz", "Pencil"), c("🎸", "Guitarra", "Guitar"), c("⏰", "Reloj", "Clock"), c("🌂", "Paraguas", "Umbrella"),
      c("🔑", "Llave", "Key"), c("🧸", "Osito", "Teddy bear"), c("🎁", "Regalo", "Gift"), c("☎️", "Teléfono", "Telephone"),
    ],
    riddles: [
      {
        question: "Tengo agujas pero no coso, y siempre te digo la hora.",
        options: [{ emoji: "✏️", text: "Lápiz" }, { emoji: "⏰", text: "Reloj" }, { emoji: "🔑", text: "Llave" }],
        correct: 1,
        explanation: "El reloj tiene agujas que marcan las horas y los minutos.",
      },
      {
        question: "Me abres cuando llueve para que no te mojes.",
        options: [{ emoji: "🌂", text: "Paraguas" }, { emoji: "🎈", text: "Globo" }, { emoji: "🎁", text: "Regalo" }],
        correct: 0,
        explanation: "El paraguas nos protege de la lluvia.",
      },
      {
        question: "Tengo muchas hojas pero no soy un árbol, y guardo historias increíbles.",
        options: [{ emoji: "🏠", text: "Casa" }, { emoji: "🧸", text: "Osito" }, { emoji: "📚", text: "Libro" }],
        correct: 2,
        explanation: "Los libros tienen hojas de papel llenas de cuentos y aventuras.",
      },
      {
        question: "Soy redonda y me patean en la cancha para meter goles.",
        options: [{ emoji: "⚽", text: "Pelota" }, { emoji: "🎈", text: "Globo" }, { emoji: "⏰", text: "Reloj" }],
        correct: 0,
        explanation: "Con la pelota se juega al fútbol, ¡gooool!",
      },
      {
        question: "Me llenan de aire y floto en las fiestas de cumpleaños.",
        options: [{ emoji: "🎁", text: "Regalo" }, { emoji: "🎈", text: "Globo" }, { emoji: "⚽", text: "Pelota" }],
        correct: 1,
        explanation: "Los globos flotan y decoran las fiestas de colores.",
      },
      {
        question: "Tengo cuerdas y hago música cuando las tocas.",
        options: [{ emoji: "🎸", text: "Guitarra" }, { emoji: "☎️", text: "Teléfono" }, { emoji: "🌂", text: "Paraguas" }],
        correct: 0,
        explanation: "La guitarra tiene seis cuerdas que suenan al rasgarlas.",
      },
      {
        question: "Abro puertas pero no soy una mano.",
        options: [{ emoji: "✏️", text: "Lápiz" }, { emoji: "🔑", text: "Llave" }, { emoji: "🧸", text: "Osito" }],
        correct: 1,
        explanation: "La llave gira en la cerradura para abrir las puertas.",
      },
      {
        question: "Escribo y dibujo, y cuando me equivoco me pueden borrar.",
        options: [{ emoji: "✏️", text: "Lápiz" }, { emoji: "📚", text: "Libro" }, { emoji: "🔑", text: "Llave" }],
        correct: 0,
        explanation: "El lápiz escribe y el borrador limpia los errores. ¡Equivocarse está bien!",
      },
    ],
  },
];

export const MODES: ModeConfig[] = [
  {
    id: "easy",
    name: "Fácil",
    emoji: "🌱",
    pairs: 4,
    time: null,
    description: "4 parejas · Sin tiempo · Sin presión",
    gradient: "from-green-400 to-emerald-500",
  },
  {
    id: "normal",
    name: "Normal",
    emoji: "🌟",
    pairs: 8,
    time: 120,
    description: "8 parejas · 2 minutos · Estrellas",
    gradient: "from-amber-400 to-orange-500",
  },
  {
    id: "hard",
    name: "Difícil",
    emoji: "🔥",
    pairs: 12,
    time: 150,
    description: "12 parejas · Contrarreloj · Bonus de rapidez",
    gradient: "from-rose-400 to-red-600",
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-game", name: "Primer juego", emoji: "🎮", description: "Completa tu primera partida" },
  { id: "ten-games", name: "Jugador fiel", emoji: "🔟", description: "Juega 10 partidas" },
  { id: "fifty-pairs", name: "Cazaparejas", emoji: "🃏", description: "Encuentra 50 parejas" },
  { id: "hundred-riddles", name: "Sabelotodo", emoji: "🧠", description: "Responde 100 adivinanzas correctamente" },
  { id: "no-errors", name: "Sin errores", emoji: "💯", description: "Gana una partida sin equivocarte" },
  { id: "speedy", name: "Jugador veloz", emoji: "⚡", description: "Gana con mucho tiempo de sobra" },
  { id: "perfect-memory", name: "Memoria perfecta", emoji: "🏅", description: "Gana en difícil sin errores" },
  { id: "collector", name: "Coleccionista", emoji: "🎨", description: "Juega en las 10 categorías" },
  { id: "week-streak", name: "Constancia", emoji: "🔥", description: "Juega 7 días seguidos" },
  { id: "first-purchase", name: "Comprador", emoji: "🛍️", description: "Compra algo en la tienda" },
  { id: "intruso-genio", name: "Detective", emoji: "🕵️", description: "Acierta 8 de 8 en El Intruso" },
  { id: "simon-maestro", name: "Oído musical", emoji: "🎵", description: "Llega al nivel 8 en Simon" },
];

// ---------- Tienda ----------

export const SHOP_AVATARS: ShopAvatar[] = [
  { id: "buho", name: "Lulo el búho", emoji: "🦉", cost: 0 },
  { id: "perrito", name: "Toby el perrito", emoji: "🐶", cost: 200 },
  { id: "gatito", name: "Michi el gatito", emoji: "🐱", cost: 250 },
  { id: "dino", name: "Rex el dino", emoji: "🦖", cost: 300 },
  { id: "robot", name: "Bit el robot", emoji: "🤖", cost: 400 },
  { id: "unicornio", name: "Luna la unicornio", emoji: "🦄", cost: 500 },
];

export const SHOP_BACKGROUNDS: ShopBackground[] = [
  { id: "default", name: "Arcoíris", emoji: "🌈", cost: 0, colors: ["#7dd3fc", "#a5b4fc", "#f0abfc"] },
  { id: "oceano", name: "Océano", emoji: "🌊", cost: 150, colors: ["#67e8f9", "#38bdf8", "#2563eb"] },
  { id: "bosque", name: "Bosque", emoji: "🌳", cost: 150, colors: ["#bef264", "#4ade80", "#0d9488"] },
  { id: "atardecer", name: "Atardecer", emoji: "🌅", cost: 150, colors: ["#fde047", "#fb923c", "#f472b6"] },
  { id: "noche", name: "Noche estrellada", emoji: "🌌", cost: 200, colors: ["#818cf8", "#8b5cf6", "#312e81"] },
];

export const SHOP_CARDBACKS: ShopCardBack[] = [
  { id: "default", name: "Misterio", emoji: "❓", cost: 0, gradient: "from-violet-500 to-fuchsia-500" },
  { id: "estrella", name: "Estrella", emoji: "⭐", cost: 100, gradient: "from-amber-400 to-orange-500" },
  { id: "corazon", name: "Corazón", emoji: "💖", cost: 100, gradient: "from-pink-400 to-rose-500" },
  { id: "cohete", name: "Cohete", emoji: "🚀", cost: 120, gradient: "from-sky-400 to-indigo-600" },
  { id: "dino", name: "Dino", emoji: "🦕", cost: 120, gradient: "from-lime-400 to-emerald-600" },
];

// ---------- Misiones diarias ----------

interface MissionTemplate {
  type: MissionType;
  emoji: string;
  description: string;
  target: number;
  reward: number;
}

const MISSION_POOL: MissionTemplate[] = [
  { type: "pairs", emoji: "🃏", description: "Encuentra 10 parejas", target: 10, reward: 40 },
  { type: "riddles", emoji: "🧠", description: "Acierta 5 adivinanzas", target: 5, reward: 40 },
  { type: "win", emoji: "🏆", description: "Gana una partida", target: 1, reward: 30 },
  { type: "games", emoji: "🎮", description: "Juega 3 partidas", target: 3, reward: 50 },
  { type: "perfect", emoji: "💯", description: "Gana sin cometer errores", target: 1, reward: 80 },
];

export const todayKey = () => new Date().toISOString().slice(0, 10);

/** Genera 3 misiones aleatorias distintas para el día de hoy. */
export function createDailyMissions(): Mission[] {
  const pool = [...MISSION_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
  return pool.map((t, i) => ({
    id: `${todayKey()}-${i}`,
    type: t.type,
    emoji: t.emoji,
    description: t.description,
    target: t.target,
    progress: 0,
    done: false,
    reward: t.reward,
  }));
}

// ---------- Niveles ----------

/** Puntos de experiencia necesarios para subir cada nivel. */
export const XP_PER_LEVEL = 400;

export const levelForXp = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const xpProgress = (xp: number) => xp % XP_PER_LEVEL;

export const getCategory = (id: string) => CATEGORIES.find((cat) => cat.id === id);
export const getMode = (id: string) => MODES.find((m) => m.id === id);

export const MASCOT_PHRASES = {
  welcome: ["¡Hola! ¿Listo para jugar?", "¡Vamos a entrenar tu memoria!", "¡Hoy será un gran día!"],
  match: ["¡Muy bien!", "¡Excelente memoria!", "¡Genial, una pareja más!", "¡Eres increíble!"],
  golden: ["✨ ¡PAREJA DORADA! ¡Puntos dobles!", "✨ ¡Encontraste el tesoro dorado!"],
  miss: ["¡Casi! Inténtalo otra vez", "¡Tú puedes!", "¡Concéntrate, lo lograrás!", "¡No te rindas!"],
  riddleOk: ["¡Respuesta correcta!", "¡Qué inteligente eres!", "¡Wow, lo sabías!"],
  riddleBad: ["¡Buen intento!", "Ahora ya lo sabes 😊", "¡La próxima la aciertas!"],
  win: ["¡GANASTE! 🎉", "¡Eres un campeón!", "¡Memoria de elefante!"],
  lose: ["¡Casi lo logras!", "¡Vamos de nuevo!", "¡La próxima vez ganarás!"],
};

export const randomPhrase = (list: string[]) => list[Math.floor(Math.random() * list.length)];
