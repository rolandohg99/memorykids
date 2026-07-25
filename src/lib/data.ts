import type {
  Achievement,
  Category,
  Locale,
  Localized,
  Mission,
  MissionType,
  ModeConfig,
  Riddle,
  ShopAvatar,
  ShopBackground,
  ShopCardBack,
} from "./types";

/**
 * Contenido educativo del juego en español e inglés: categorías, cartas,
 * adivinanzas, tienda, misiones y logros.
 *
 * Es la fuente única del contenido: el seed del backend lo importa tal cual
 * para poblar PostgreSQL, y el panel de administración edita esa copia.
 */

/** Texto en los dos idiomas. */
const L = (es: string, en: string): Localized => ({ es, en });

/** Carta: emoji + nombre en español e inglés. */
const c = (face: string, es: string, en: string) => ({
  id: es.toLowerCase().replace(/\s/g, "-"),
  face,
  label: es,
  en,
});

/** Adivinanza: pregunta, opciones [emoji, es, en], índice correcto y explicación. */
const r = (
  preguntaEs: string,
  preguntaEn: string,
  opciones: [string, string, string][],
  correcta: number,
  explicacionEs: string,
  explicacionEn: string
): Riddle => ({
  question: L(preguntaEs, preguntaEn),
  options: opciones.map(([emoji, es, en]) => ({ emoji, text: L(es, en) })),
  correct: correcta,
  explanation: L(explicacionEs, explicacionEn),
});

export const CATEGORIES: Category[] = [
  {
    id: "animales",
    name: L("Animales", "Animals"),
    emoji: "🐶",
    unlockLevel: 1,
    gradient: "from-amber-400 to-orange-500",
    cards: [
      c("🐶", "Perro", "Dog"), c("🐱", "Gato", "Cat"), c("🐰", "Conejo", "Rabbit"), c("🦁", "León", "Lion"),
      c("🐘", "Elefante", "Elephant"), c("🐵", "Mono", "Monkey"), c("🦒", "Jirafa", "Giraffe"), c("🐸", "Rana", "Frog"),
      c("🐷", "Cerdo", "Pig"), c("🐮", "Vaca", "Cow"), c("🐔", "Gallina", "Hen"), c("🦉", "Búho", "Owl"),
    ],
    riddles: [
      r(
        "Tengo cuatro patas, doy muchos ladridos y soy el mejor amigo del hombre.",
        "I have four legs, I bark a lot and I'm known as man's best friend.",
        [["🐶", "Perro", "Dog"], ["🐱", "Gato", "Cat"], ["🐰", "Conejo", "Rabbit"]],
        0,
        "El perro es conocido como el mejor amigo del hombre.",
        "The dog is known as man's best friend."
      ),
      r(
        "Soy el rey de la selva y tengo una melena muy elegante.",
        "I'm the king of the jungle and I have a very elegant mane.",
        [["🐵", "Mono", "Monkey"], ["🦁", "León", "Lion"], ["🐘", "Elefante", "Elephant"]],
        1,
        "Al león se le llama el rey de la selva por su gran melena y su rugido.",
        "The lion is called the king of the jungle because of its big mane and its roar."
      ),
      r(
        "Tengo orejas muy largas, salto muy alto y me encantan las zanahorias.",
        "I have very long ears, I jump very high and I love carrots.",
        [["🐰", "Conejo", "Rabbit"], ["🐸", "Rana", "Frog"], ["🐔", "Gallina", "Hen"]],
        0,
        "El conejo tiene orejas largas y le encanta comer zanahorias.",
        "The rabbit has long ears and loves eating carrots."
      ),
      r(
        "Soy muy grande, tengo una trompa larga y orejas gigantes.",
        "I'm very big, I have a long trunk and giant ears.",
        [["🐮", "Vaca", "Cow"], ["🦒", "Jirafa", "Giraffe"], ["🐘", "Elefante", "Elephant"]],
        2,
        "El elefante usa su trompa para comer, beber y saludar a sus amigos.",
        "The elephant uses its trunk to eat, drink and greet its friends."
      ),
      r(
        "Hago 'muuu' y doy leche muy rica.",
        "I say 'moo' and I give delicious milk.",
        [["🐮", "Vaca", "Cow"], ["🐷", "Cerdo", "Pig"], ["🐔", "Gallina", "Hen"]],
        0,
        "La vaca nos da la leche con la que se hace el queso y el yogur.",
        "The cow gives us the milk that cheese and yoghurt are made from."
      ),
      r(
        "Salto de rama en rama y me encantan los plátanos.",
        "I swing from branch to branch and I love bananas.",
        [["🦉", "Búho", "Owl"], ["🐵", "Mono", "Monkey"], ["🐸", "Rana", "Frog"]],
        1,
        "El mono trepa por los árboles y come plátanos.",
        "The monkey climbs trees and eats bananas."
      ),
      r(
        "Vivo en la granja, pongo huevos y digo co-co-có.",
        "I live on the farm, I lay eggs and I say cluck-cluck.",
        [["🐔", "Gallina", "Hen"], ["🐰", "Conejo", "Rabbit"], ["🐮", "Vaca", "Cow"]],
        0,
        "La gallina pone los huevos que comemos en el desayuno.",
        "The hen lays the eggs we eat for breakfast."
      ),
      r(
        "Soy verde, salto en el estanque y digo croac croac.",
        "I'm green, I hop in the pond and I say ribbit ribbit.",
        [["🐵", "Mono", "Monkey"], ["🐸", "Rana", "Frog"], ["🦒", "Jirafa", "Giraffe"]],
        1,
        "La rana vive cerca del agua y salta muy lejos con sus patas traseras.",
        "The frog lives near water and jumps very far with its back legs."
      ),
    ],
  },
  {
    id: "frutas",
    name: L("Frutas", "Fruits"),
    emoji: "🍎",
    unlockLevel: 1,
    gradient: "from-rose-400 to-red-500",
    cards: [
      c("🍎", "Manzana", "Apple"), c("🍌", "Plátano", "Banana"), c("🍇", "Uvas", "Grapes"), c("🍓", "Fresa", "Strawberry"),
      c("🍉", "Sandía", "Watermelon"), c("🍍", "Piña", "Pineapple"), c("🥝", "Kiwi", "Kiwi"), c("🍑", "Durazno", "Peach"),
      c("🍒", "Cerezas", "Cherries"), c("🥭", "Mango", "Mango"), c("🍋", "Limón", "Lemon"), c("🍐", "Pera", "Pear"),
    ],
    riddles: [
      r(
        "Soy amarillo y alargado, y a los monos les encanto.",
        "I'm yellow and long, and monkeys love me.",
        [["🍎", "Manzana", "Apple"], ["🍌", "Plátano", "Banana"], ["🍇", "Uvas", "Grapes"]],
        1,
        "El plátano es la fruta favorita de los monos.",
        "The banana is the monkeys' favourite fruit."
      ),
      r(
        "Soy roja, pequeñita y tengo puntitos por todo mi cuerpo.",
        "I'm red, tiny and covered in little dots.",
        [["🍓", "Fresa", "Strawberry"], ["🍉", "Sandía", "Watermelon"], ["🍋", "Limón", "Lemon"]],
        0,
        "La fresa es roja con pequeñas semillas que parecen puntitos.",
        "The strawberry is red with tiny seeds that look like little dots."
      ),
      r(
        "Soy verde por fuera, roja por dentro y tengo semillas negras.",
        "I'm green outside, red inside and I have black seeds.",
        [["🥝", "Kiwi", "Kiwi"], ["🍒", "Cerezas", "Cherries"], ["🍉", "Sandía", "Watermelon"]],
        2,
        "La sandía es verde por fuera y muy roja y jugosa por dentro.",
        "The watermelon is green outside and very red and juicy inside."
      ),
      r(
        "Soy amarillo y muy ácido, ¡si me pruebas harás una cara chistosa!",
        "I'm yellow and very sour — taste me and you'll make a funny face!",
        [["🍋", "Limón", "Lemon"], ["🥭", "Mango", "Mango"], ["🍐", "Pera", "Pear"]],
        0,
        "El limón es tan ácido que nos hace cerrar los ojos al probarlo.",
        "The lemon is so sour that it makes us squeeze our eyes shut."
      ),
      r(
        "Puedo ser morada o verde y crezco en racimos.",
        "I can be purple or green and I grow in bunches.",
        [["🍓", "Fresa", "Strawberry"], ["🍇", "Uvas", "Grapes"], ["🍑", "Durazno", "Peach"]],
        1,
        "Las uvas crecen juntas en racimos y con ellas se hacen las pasas.",
        "Grapes grow together in bunches and raisins are made from them."
      ),
      r(
        "Tengo una corona de hojas verdes y soy dulce por dentro.",
        "I wear a crown of green leaves and I'm sweet inside.",
        [["🍍", "Piña", "Pineapple"], ["🍎", "Manzana", "Apple"], ["🥝", "Kiwi", "Kiwi"]],
        0,
        "La piña tiene una corona de hojas, ¡parece una reina!",
        "The pineapple has a crown of leaves — it looks like a queen!"
      ),
      r(
        "Puedo ser roja o verde, soy crujiente y dicen que una al día es muy sana.",
        "I can be red or green, I'm crunchy and they say one a day is very healthy.",
        [["🍒", "Cerezas", "Cherries"], ["🍉", "Sandía", "Watermelon"], ["🍎", "Manzana", "Apple"]],
        2,
        "Dicen que una manzana al día mantiene sano al doctor... ¡y a ti!",
        "They say an apple a day keeps the doctor away!"
      ),
      r(
        "Somos pequeñas y rojas, tenemos palito y siempre vamos de dos en dos.",
        "We're small and red, we have little stems and we always come in twos.",
        [["🍒", "Cerezas", "Cherries"], ["🍓", "Fresa", "Strawberry"], ["🍇", "Uvas", "Grapes"]],
        0,
        "Las cerezas suelen venir unidas en parejas por sus tallitos.",
        "Cherries usually come joined in pairs by their little stems."
      ),
    ],
  },
  {
    id: "vehiculos",
    name: L("Vehículos", "Vehicles"),
    emoji: "🚗",
    unlockLevel: 2,
    gradient: "from-sky-400 to-blue-600",
    cards: [
      c("🚗", "Auto", "Car"), c("🚌", "Autobús", "Bus"), c("🚒", "Camión de bomberos", "Fire truck"), c("🚑", "Ambulancia", "Ambulance"),
      c("🚜", "Tractor", "Tractor"), c("🏍️", "Motocicleta", "Motorcycle"), c("🚲", "Bicicleta", "Bicycle"), c("✈️", "Avión", "Airplane"),
      c("🚁", "Helicóptero", "Helicopter"), c("🚂", "Tren", "Train"), c("🚀", "Cohete", "Rocket"), c("⛵", "Velero", "Sailboat"),
    ],
    riddles: [
      r(
        "Vuelo por el cielo y llevo a las personas a lugares muy lejanos.",
        "I fly through the sky and take people to faraway places.",
        [["🚗", "Auto", "Car"], ["✈️", "Avión", "Airplane"], ["🚲", "Bicicleta", "Bicycle"]],
        1,
        "El avión vuela muy alto y puede cruzar océanos enteros.",
        "The airplane flies very high and can cross whole oceans."
      ),
      r(
        "Soy rojo, tengo una sirena muy fuerte y ayudo a apagar incendios.",
        "I'm red, I have a very loud siren and I help put out fires.",
        [["🚒", "Camión de bomberos", "Fire truck"], ["🚌", "Autobús", "Bus"], ["🚜", "Tractor", "Tractor"]],
        0,
        "El camión de bomberos lleva agua y escaleras para apagar el fuego.",
        "The fire truck carries water and ladders to put out fires."
      ),
      r(
        "Tengo dos ruedas y pedales, y me mueves con la fuerza de tus piernas.",
        "I have two wheels and pedals, and you move me with your legs.",
        [["🏍️", "Motocicleta", "Motorcycle"], ["🚂", "Tren", "Train"], ["🚲", "Bicicleta", "Bicycle"]],
        2,
        "La bicicleta funciona pedaleando, ¡y además es buen ejercicio!",
        "The bicycle works by pedalling — and it's great exercise too!"
      ),
      r(
        "Viajo sobre rieles y hago chu-chuuu.",
        "I travel on rails and go choo-choo.",
        [["🚂", "Tren", "Train"], ["🚁", "Helicóptero", "Helicopter"], ["⛵", "Velero", "Sailboat"]],
        0,
        "El tren viaja sobre rieles y puede llevar muchos vagones.",
        "The train travels on rails and can pull many carriages."
      ),
      r(
        "Llevo a muchos niños a la escuela cada mañana.",
        "I take lots of children to school every morning.",
        [["🚑", "Ambulancia", "Ambulance"], ["🚌", "Autobús", "Bus"], ["🚀", "Cohete", "Rocket"]],
        1,
        "El autobús escolar recoge a los niños y los lleva a la escuela.",
        "The school bus picks children up and takes them to school."
      ),
      r(
        "Trabajo en el campo ayudando al granjero a sembrar.",
        "I work in the fields helping the farmer plant crops.",
        [["🚜", "Tractor", "Tractor"], ["🚗", "Auto", "Car"], ["🏍️", "Motocicleta", "Motorcycle"]],
        0,
        "El tractor tiene ruedas enormes para trabajar en la tierra.",
        "The tractor has huge wheels for working on the soil."
      ),
      r(
        "Vuelo con hélices que giran y puedo quedarme quieto en el aire.",
        "I fly with spinning blades and I can stay still in the air.",
        [["✈️", "Avión", "Airplane"], ["🚁", "Helicóptero", "Helicopter"], ["🚂", "Tren", "Train"]],
        1,
        "El helicóptero puede volar sin moverse del lugar, como un colibrí.",
        "The helicopter can hover in one place, like a hummingbird."
      ),
      r(
        "Navego por el mar empujado por el viento.",
        "I sail across the sea pushed by the wind.",
        [["⛵", "Velero", "Sailboat"], ["🚑", "Ambulancia", "Ambulance"], ["🚲", "Bicicleta", "Bicycle"]],
        0,
        "El velero usa sus velas para atrapar el viento y navegar.",
        "The sailboat uses its sails to catch the wind and move."
      ),
    ],
  },
  {
    id: "letras",
    name: L("Letras", "Letters"),
    emoji: "🔤",
    unlockLevel: 2,
    gradient: "from-violet-400 to-purple-600",
    cards: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].map((l) =>
      c(l, `Letra ${l}`, `Letter ${l}`)
    ),
    riddles: [
      r(
        "Soy la primera letra del abecedario.",
        "I'm the first letter of the alphabet.",
        [["🅰️", "A", "A"], ["🅱️", "B", "B"], ["©️", "C", "C"]],
        0,
        "El abecedario empieza con la letra A: A, B, C...",
        "The alphabet starts with the letter A: A, B, C..."
      ),
      r(
        "Con esta letra empieza la palabra 'Mamá'.",
        "This is the first letter of the word 'Mum'.",
        [["🔵", "P", "P"], ["🟣", "M", "M"], ["🟢", "S", "S"]],
        1,
        "Mamá empieza con la letra M, como Mesa y Mono.",
        "Mum starts with the letter M, like Moon and Monkey."
      ),
      r(
        "Soy la letra con la que empieza la palabra 'Sol'.",
        "I'm the letter that starts the word 'Sun'.",
        [["🌞", "S", "S"], ["🌙", "L", "L"], ["⭐", "T", "T"]],
        0,
        "Sol empieza con S, como Sapo y Sandía.",
        "Sun starts with S, like Star and Snake."
      ),
      r(
        "Con esta letra empiezan 'Perro' y 'Pelota'.",
        "'Pencil' and 'Puppy' both start with this letter.",
        [["🔴", "T", "T"], ["🟠", "P", "P"], ["🟡", "R", "R"]],
        1,
        "Perro y Pelota empiezan con P, ¡igual que Papá!",
        "Pencil and Puppy start with P, just like Papa!"
      ),
      r(
        "Soy una vocal redonda como un aro.",
        "I'm a vowel as round as a hoop.",
        [["⭕", "O", "O"], ["🔺", "A", "A"], ["🔷", "U", "U"]],
        0,
        "La letra O es redonda como una rueda o un aro.",
        "The letter O is round like a wheel or a hoop."
      ),
      r(
        "Con esta letra empiezan 'Luna' y 'León'.",
        "'Lion' and 'Lemon' start with this letter.",
        [["🌙", "L", "L"], ["🦁", "N", "N"], ["⭐", "M", "M"]],
        0,
        "Luna y León empiezan con la letra L.",
        "Lion and Lemon start with the letter L."
      ),
      r(
        "Soy la última letra del abecedario.",
        "I'm the last letter of the alphabet.",
        [["🔤", "X", "X"], ["💤", "Z", "Z"], ["🔡", "Y", "Y"]],
        1,
        "El abecedario termina con la Z: ... X, Y, Z.",
        "The alphabet ends with Z: ... X, Y, Z."
      ),
      r(
        "Con esta letra empiezan 'Elefante' y 'Estrella'.",
        "'Elephant' and 'Egg' start with this letter.",
        [["🐘", "E", "E"], ["⭐", "I", "I"], ["🎈", "A", "A"]],
        0,
        "Elefante y Estrella empiezan con la vocal E.",
        "Elephant and Egg start with the vowel E."
      ),
    ],
  },
  {
    id: "numeros",
    name: L("Números", "Numbers"),
    emoji: "🔢",
    unlockLevel: 3,
    gradient: "from-teal-400 to-emerald-600",
    cards: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"].map((n) =>
      c(n, `Número ${n}`, `Number ${n}`)
    ),
    riddles: [
      r(
        "¿Cuántos dedos tienes en una mano?",
        "How many fingers do you have on one hand?",
        [["3️⃣", "Tres", "Three"], ["5️⃣", "Cinco", "Five"], ["7️⃣", "Siete", "Seven"]],
        1,
        "Cada mano tiene cinco dedos. ¡Cuéntalos!",
        "Each hand has five fingers. Count them!"
      ),
      r(
        "¿Cuántas patas tiene un perro?",
        "How many legs does a dog have?",
        [["4️⃣", "Cuatro", "Four"], ["2️⃣", "Dos", "Two"], ["6️⃣", "Seis", "Six"]],
        0,
        "Los perros caminan sobre sus cuatro patas.",
        "Dogs walk on their four legs."
      ),
      r(
        "Si tienes 2 manzanas y te regalan 1 más, ¿cuántas tienes?",
        "If you have 2 apples and someone gives you 1 more, how many do you have?",
        [["2️⃣", "Dos", "Two"], ["4️⃣", "Cuatro", "Four"], ["3️⃣", "Tres", "Three"]],
        2,
        "2 más 1 son 3. ¡Muy bien sumado!",
        "2 plus 1 is 3. Great adding!"
      ),
      r(
        "¿Cuántas ruedas tiene una bicicleta?",
        "How many wheels does a bicycle have?",
        [["2️⃣", "Dos", "Two"], ["3️⃣", "Tres", "Three"], ["4️⃣", "Cuatro", "Four"]],
        0,
        "La bicicleta tiene dos ruedas, por eso se llama 'bi-cicleta'.",
        "A bicycle has two wheels — that's why it's called a 'bi-cycle'."
      ),
      r(
        "¿Cuántos colores tiene un semáforo?",
        "How many colours does a traffic light have?",
        [["5️⃣", "Cinco", "Five"], ["3️⃣", "Tres", "Three"], ["2️⃣", "Dos", "Two"]],
        1,
        "El semáforo tiene tres colores: rojo, amarillo y verde.",
        "A traffic light has three colours: red, amber and green."
      ),
      r(
        "¿Cuántos dedos tienes en las dos manos juntas?",
        "How many fingers do you have on both hands together?",
        [["🔟", "Diez", "Ten"], ["8️⃣", "Ocho", "Eight"], ["5️⃣", "Cinco", "Five"]],
        0,
        "5 dedos más 5 dedos son 10 dedos en total.",
        "5 fingers plus 5 fingers is 10 fingers in total."
      ),
      r(
        "Si tienes 5 globos y se te vuela 1, ¿cuántos te quedan?",
        "If you have 5 balloons and 1 flies away, how many are left?",
        [["3️⃣", "Tres", "Three"], ["4️⃣", "Cuatro", "Four"], ["5️⃣", "Cinco", "Five"]],
        1,
        "5 menos 1 son 4 globos. ¡Bien restado!",
        "5 minus 1 is 4 balloons. Great subtracting!"
      ),
      r(
        "¿Cuántas patas tiene una araña?",
        "How many legs does a spider have?",
        [["6️⃣", "Seis", "Six"], ["🔟", "Diez", "Ten"], ["8️⃣", "Ocho", "Eight"]],
        2,
        "Las arañas tienen 8 patas, ¡por eso tejen tan rápido!",
        "Spiders have 8 legs — that's why they weave so fast!"
      ),
    ],
  },
  {
    id: "colores",
    name: L("Colores", "Colours"),
    emoji: "🎨",
    unlockLevel: 3,
    gradient: "from-fuchsia-400 to-pink-600",
    cards: [
      c("🔴", "Rojo", "Red"), c("🟠", "Naranja", "Orange"), c("🟡", "Amarillo", "Yellow"), c("🟢", "Verde", "Green"),
      c("🔵", "Azul", "Blue"), c("🟣", "Morado", "Purple"), c("🟤", "Marrón", "Brown"), c("⚫", "Negro", "Black"),
      c("⚪", "Blanco", "White"), c("💗", "Rosa", "Pink"), c("🩵", "Celeste", "Light blue"), c("🩶", "Gris", "Grey"),
    ],
    riddles: [
      r(
        "Soy el color del sol y de los plátanos.",
        "I'm the colour of the sun and of bananas.",
        [["🟡", "Amarillo", "Yellow"], ["🔵", "Azul", "Blue"], ["🟢", "Verde", "Green"]],
        0,
        "El sol y los plátanos son de color amarillo.",
        "The sun and bananas are yellow."
      ),
      r(
        "Soy el color del pasto y de las hojas de los árboles.",
        "I'm the colour of grass and of the leaves on trees.",
        [["🔴", "Rojo", "Red"], ["🟢", "Verde", "Green"], ["🟣", "Morado", "Purple"]],
        1,
        "Las plantas son verdes gracias a la clorofila.",
        "Plants are green thanks to chlorophyll."
      ),
      r(
        "Soy el color del cielo en un día despejado.",
        "I'm the colour of the sky on a clear day.",
        [["🟤", "Marrón", "Brown"], ["🟠", "Naranja", "Orange"], ["🔵", "Azul", "Blue"]],
        2,
        "En un día sin nubes, el cielo se ve de color azul.",
        "On a cloudless day, the sky looks blue."
      ),
      r(
        "Soy el color de las fresas y de los tomates.",
        "I'm the colour of strawberries and tomatoes.",
        [["🔴", "Rojo", "Red"], ["⚪", "Blanco", "White"], ["🟡", "Amarillo", "Yellow"]],
        0,
        "Las fresas y los tomates maduros son de color rojo.",
        "Ripe strawberries and tomatoes are red."
      ),
      r(
        "Soy el color de las naranjas y las zanahorias.",
        "I'm the colour of oranges and carrots.",
        [["🟣", "Morado", "Purple"], ["🟠", "Naranja", "Orange"], ["🩶", "Gris", "Grey"]],
        1,
        "¡La naranja es una fruta que le dio nombre a su color!",
        "The orange is a fruit that gave its name to the colour!"
      ),
      r(
        "Soy el color de la noche sin estrellas.",
        "I'm the colour of a night without stars.",
        [["⚫", "Negro", "Black"], ["💗", "Rosa", "Pink"], ["🟢", "Verde", "Green"]],
        0,
        "Cuando no hay luz, todo se ve de color negro.",
        "When there's no light, everything looks black."
      ),
      r(
        "Soy el color de la nieve y de las nubes.",
        "I'm the colour of snow and clouds.",
        [["🩵", "Celeste", "Light blue"], ["⚪", "Blanco", "White"], ["🟤", "Marrón", "Brown"]],
        1,
        "La nieve y las nubes esponjosas son blancas.",
        "Snow and fluffy clouds are white."
      ),
      r(
        "Mezcla azul y rojo, y me encontrarás.",
        "Mix blue and red, and you'll find me.",
        [["🟣", "Morado", "Purple"], ["🟠", "Naranja", "Orange"], ["🟢", "Verde", "Green"]],
        0,
        "Azul + rojo = morado. ¡Mezclar colores es magia!",
        "Blue + red = purple. Mixing colours is magic!"
      ),
    ],
  },
  {
    id: "dinosaurios",
    name: L("Dinosaurios", "Dinosaurs"),
    emoji: "🦖",
    unlockLevel: 4,
    gradient: "from-lime-400 to-green-600",
    cards: [
      c("🦖", "T-Rex", "T-Rex"), c("🦕", "Cuellilargo", "Long neck"), c("🥚", "Huevo de dino", "Dino egg"), c("🌋", "Volcán", "Volcano"),
      c("🦴", "Hueso", "Bone"), c("🌿", "Helecho", "Fern"), c("🏔️", "Montaña", "Mountain"), c("🐊", "Cocodrilo", "Crocodile"),
      c("🪨", "Roca", "Rock"), c("🌴", "Palmera", "Palm tree"), c("👣", "Huellas", "Footprints"), c("☄️", "Meteorito", "Meteorite"),
    ],
    riddles: [
      r(
        "Soy el dinosaurio más famoso, con dientes enormes y bracitos pequeños.",
        "I'm the most famous dinosaur, with huge teeth and tiny little arms.",
        [["🦕", "Cuellilargo", "Long neck"], ["🦖", "T-Rex", "T-Rex"], ["🐊", "Cocodrilo", "Crocodile"]],
        1,
        "El Tiranosaurio Rex tenía dientes gigantes y brazos muy cortitos.",
        "Tyrannosaurus Rex had giant teeth and very short arms."
      ),
      r(
        "Tengo el cuello muy largo para comer las hojas de los árboles más altos.",
        "I have a very long neck to eat leaves from the tallest trees.",
        [["🦕", "Cuellilargo", "Long neck"], ["🦖", "T-Rex", "T-Rex"], ["🥚", "Huevo", "Egg"]],
        0,
        "Los dinosaurios de cuello largo, como el Braquiosaurio, comían hojas altas.",
        "Long-necked dinosaurs, like Brachiosaurus, ate leaves high up."
      ),
      r(
        "Los dinosaurios bebés nacían de mí. Soy ovalado y frágil.",
        "Baby dinosaurs hatched from me. I'm oval and fragile.",
        [["🪨", "Roca", "Rock"], ["🌋", "Volcán", "Volcano"], ["🥚", "Huevo", "Egg"]],
        2,
        "Los dinosaurios ponían huevos, ¡igual que las aves de hoy!",
        "Dinosaurs laid eggs, just like today's birds!"
      ),
      r(
        "Escupo lava y fuego caliente desde lo alto de la montaña.",
        "I spit lava and hot fire from the top of the mountain.",
        [["🌋", "Volcán", "Volcano"], ["🏔️", "Montaña", "Mountain"], ["☄️", "Meteorito", "Meteorite"]],
        0,
        "Los volcanes lanzan lava, que es roca derretida muy caliente.",
        "Volcanoes throw out lava, which is very hot melted rock."
      ),
      r(
        "Los científicos me buscan para conocer a los dinosaurios, y tú también me tienes dentro del cuerpo.",
        "Scientists look for me to learn about dinosaurs, and you have me inside your body too.",
        [["🌿", "Helecho", "Fern"], ["🦴", "Hueso", "Bone"], ["👣", "Huellas", "Footprints"]],
        1,
        "Gracias a los huesos fósiles sabemos cómo eran los dinosaurios.",
        "Thanks to fossil bones we know what dinosaurs looked like."
      ),
      r(
        "Caí del cielo hace millones de años con una gran explosión.",
        "I fell from the sky millions of years ago with a huge bang.",
        [["☄️", "Meteorito", "Meteorite"], ["🥚", "Huevo", "Egg"], ["🌴", "Palmera", "Palm tree"]],
        0,
        "Un meteorito gigante cambió el mundo de los dinosaurios.",
        "A giant meteorite changed the world of the dinosaurs."
      ),
      r(
        "Tengo tres cuernos en mi cabeza y un gran escudo en el cuello.",
        "I have three horns on my head and a big shield around my neck.",
        [["🦖", "T-Rex", "T-Rex"], ["🦕", "Cuellilargo", "Long neck"], ["🦏", "Triceratops", "Triceratops"]],
        2,
        "El Triceratops usaba sus tres cuernos para defenderse.",
        "Triceratops used its three horns to defend itself."
      ),
      r(
        "Soy un reptil de hoy que parece un dinosaurio y vivo en los ríos.",
        "I'm a reptile of today that looks like a dinosaur and lives in rivers.",
        [["🐊", "Cocodrilo", "Crocodile"], ["🐸", "Rana", "Frog"], ["🦉", "Búho", "Owl"]],
        0,
        "Los cocodrilos ya existían en la época de los dinosaurios.",
        "Crocodiles already existed in the time of the dinosaurs."
      ),
    ],
  },
  {
    id: "espacio",
    name: L("Espacio", "Space"),
    emoji: "⭐",
    unlockLevel: 4,
    gradient: "from-indigo-500 to-blue-900",
    cards: [
      c("🌞", "Sol", "Sun"), c("🌙", "Luna", "Moon"), c("⭐", "Estrella", "Star"), c("🪐", "Saturno", "Saturn"),
      c("🚀", "Cohete", "Rocket"), c("👨‍🚀", "Astronauta", "Astronaut"), c("🛸", "Ovni", "UFO"), c("☄️", "Cometa", "Comet"),
      c("🌍", "Tierra", "Earth"), c("🌟", "Estrella brillante", "Bright star"), c("🔭", "Telescopio", "Telescope"), c("🌌", "Galaxia", "Galaxy"),
    ],
    riddles: [
      r(
        "Ilumino el día y doy calor a la Tierra.",
        "I light up the day and warm the Earth.",
        [["🌙", "Luna", "Moon"], ["🌞", "Sol", "Sun"], ["⭐", "Estrella", "Star"]],
        1,
        "El Sol es la estrella que nos da luz y calor cada día.",
        "The Sun is the star that gives us light and warmth every day."
      ),
      r(
        "Salgo por la noche y a veces me veo redonda y a veces como una sonrisa.",
        "I come out at night and sometimes I look round, sometimes like a smile.",
        [["🌙", "Luna", "Moon"], ["🪐", "Saturno", "Saturn"], ["☄️", "Cometa", "Comet"]],
        0,
        "La Luna cambia de forma cada noche: son sus fases.",
        "The Moon changes shape every night: those are its phases."
      ),
      r(
        "Viajo al espacio con fuego en mi cola y llevo astronautas.",
        "I travel to space with fire in my tail and carry astronauts.",
        [["🛸", "Ovni", "UFO"], ["🔭", "Telescopio", "Telescope"], ["🚀", "Cohete", "Rocket"]],
        2,
        "El cohete despega con mucha fuerza para llegar al espacio.",
        "The rocket lifts off with great force to reach space."
      ),
      r(
        "Camino por el espacio con un traje especial y un casco.",
        "I walk in space wearing a special suit and a helmet.",
        [["👨‍🚀", "Astronauta", "Astronaut"], ["🛸", "Ovni", "UFO"], ["🌟", "Estrella", "Star"]],
        0,
        "El traje del astronauta le da aire para respirar en el espacio.",
        "The astronaut's suit gives them air to breathe in space."
      ),
      r(
        "Soy el planeta azul donde vives tú.",
        "I'm the blue planet where you live.",
        [["🪐", "Saturno", "Saturn"], ["🌍", "Tierra", "Earth"], ["🌞", "Sol", "Sun"]],
        1,
        "La Tierra se ve azul desde el espacio por sus océanos.",
        "Earth looks blue from space because of its oceans."
      ),
      r(
        "Tengo anillos gigantes a mi alrededor.",
        "I have giant rings all around me.",
        [["🪐", "Saturno", "Saturn"], ["🌍", "Tierra", "Earth"], ["🌙", "Luna", "Moon"]],
        0,
        "Los anillos de Saturno están hechos de hielo y rocas.",
        "Saturn's rings are made of ice and rock."
      ),
      r(
        "Sirvo para mirar las estrellas desde tu casa.",
        "I'm used to look at the stars from your house.",
        [["🔭", "Telescopio", "Telescope"], ["🚀", "Cohete", "Rocket"], ["🌌", "Galaxia", "Galaxy"]],
        0,
        "El telescopio hace que las cosas lejanas se vean cerca.",
        "The telescope makes faraway things look close."
      ),
      r(
        "Cruzo el cielo muy rápido con una cola brillante.",
        "I race across the sky with a shining tail.",
        [["🌙", "Luna", "Moon"], ["☄️", "Cometa", "Comet"], ["👨‍🚀", "Astronauta", "Astronaut"]],
        1,
        "Los cometas dejan una cola de polvo y hielo brillante.",
        "Comets leave a bright tail of dust and ice."
      ),
    ],
  },
  {
    id: "paises",
    name: L("Países", "Countries"),
    emoji: "🌍",
    unlockLevel: 5,
    gradient: "from-cyan-400 to-teal-600",
    cards: [
      c("🇵🇪", "Perú", "Peru"), c("🇲🇽", "México", "Mexico"), c("🇪🇸", "España", "Spain"), c("🇦🇷", "Argentina", "Argentina"),
      c("🇧🇷", "Brasil", "Brazil"), c("🇺🇸", "Estados Unidos", "United States"), c("🇫🇷", "Francia", "France"), c("🇮🇹", "Italia", "Italy"),
      c("🇯🇵", "Japón", "Japan"), c("🇨🇦", "Canadá", "Canada"), c("🇨🇴", "Colombia", "Colombia"), c("🇨🇱", "Chile", "Chile"),
    ],
    riddles: [
      r(
        "Mi bandera es roja y blanca, y en mi tierra vivieron los Incas.",
        "My flag is red and white, and the Incas lived in my land.",
        [["🇵🇪", "Perú", "Peru"], ["🇧🇷", "Brasil", "Brazil"], ["🇯🇵", "Japón", "Japan"]],
        0,
        "Los Incas construyeron Machu Picchu en Perú.",
        "The Incas built Machu Picchu in Peru."
      ),
      r(
        "Soy el país de los tacos y los mariachis.",
        "I'm the country of tacos and mariachi bands.",
        [["🇮🇹", "Italia", "Italy"], ["🇲🇽", "México", "Mexico"], ["🇫🇷", "Francia", "France"]],
        1,
        "Los tacos y la música de mariachi vienen de México.",
        "Tacos and mariachi music come from Mexico."
      ),
      r(
        "En mi país está la Torre Eiffel.",
        "The Eiffel Tower is in my country.",
        [["🇫🇷", "Francia", "France"], ["🇪🇸", "España", "Spain"], ["🇦🇷", "Argentina", "Argentina"]],
        0,
        "La Torre Eiffel está en París, la capital de Francia.",
        "The Eiffel Tower is in Paris, the capital of France."
      ),
      r(
        "En mi país se baila tango y se come un rico asado.",
        "In my country people dance tango and enjoy a tasty barbecue.",
        [["🇨🇱", "Chile", "Chile"], ["🇦🇷", "Argentina", "Argentina"], ["🇨🇴", "Colombia", "Colombia"]],
        1,
        "El tango nació en Argentina, en la ciudad de Buenos Aires.",
        "Tango was born in Argentina, in the city of Buenos Aires."
      ),
      r(
        "Soy el país de la pizza y los espaguetis.",
        "I'm the country of pizza and spaghetti.",
        [["🇮🇹", "Italia", "Italy"], ["🇺🇸", "Estados Unidos", "United States"], ["🇵🇪", "Perú", "Peru"]],
        0,
        "La pizza y la pasta nacieron en Italia. ¡Buon appetito!",
        "Pizza and pasta were born in Italy. Buon appetito!"
      ),
      r(
        "Mi bandera tiene un círculo rojo y de aquí viene el sushi.",
        "My flag has a red circle and sushi comes from here.",
        [["🇨🇦", "Canadá", "Canada"], ["🇯🇵", "Japón", "Japan"], ["🇪🇸", "España", "Spain"]],
        1,
        "El círculo rojo de la bandera de Japón representa el sol.",
        "The red circle on Japan's flag represents the sun."
      ),
      r(
        "Mi bandera tiene una hoja roja de un árbol llamado arce.",
        "My flag has a red leaf from a tree called the maple.",
        [["🇨🇦", "Canadá", "Canada"], ["🇧🇷", "Brasil", "Brazil"], ["🇲🇽", "México", "Mexico"]],
        0,
        "En Canadá hay muchos árboles de arce, ¡y de ellos sale la miel de maple!",
        "Canada has many maple trees — and maple syrup comes from them!"
      ),
      r(
        "En mi país está la selva del Amazonas y se habla portugués.",
        "The Amazon rainforest is in my country and we speak Portuguese.",
        [["🇨🇴", "Colombia", "Colombia"], ["🇧🇷", "Brasil", "Brazil"], ["🇨🇱", "Chile", "Chile"]],
        1,
        "Brasil es el país más grande de Sudamérica y allí se habla portugués.",
        "Brazil is the largest country in South America and Portuguese is spoken there."
      ),
    ],
  },
  {
    id: "objetos",
    name: L("Objetos", "Objects"),
    emoji: "🏠",
    unlockLevel: 5,
    gradient: "from-orange-400 to-amber-600",
    cards: [
      c("🏠", "Casa", "House"), c("⚽", "Pelota", "Ball"), c("🎈", "Globo", "Balloon"), c("📚", "Libros", "Books"),
      c("✏️", "Lápiz", "Pencil"), c("🎸", "Guitarra", "Guitar"), c("⏰", "Reloj", "Clock"), c("🌂", "Paraguas", "Umbrella"),
      c("🔑", "Llave", "Key"), c("🧸", "Osito", "Teddy bear"), c("🎁", "Regalo", "Gift"), c("☎️", "Teléfono", "Telephone"),
    ],
    riddles: [
      r(
        "Tengo agujas pero no coso, y siempre te digo la hora.",
        "I have hands but I can't clap, and I always tell you the time.",
        [["✏️", "Lápiz", "Pencil"], ["⏰", "Reloj", "Clock"], ["🔑", "Llave", "Key"]],
        1,
        "El reloj tiene agujas que marcan las horas y los minutos.",
        "The clock has hands that show the hours and minutes."
      ),
      r(
        "Me abres cuando llueve para que no te mojes.",
        "You open me when it rains so you don't get wet.",
        [["🌂", "Paraguas", "Umbrella"], ["🎈", "Globo", "Balloon"], ["🎁", "Regalo", "Gift"]],
        0,
        "El paraguas nos protege de la lluvia.",
        "The umbrella protects us from the rain."
      ),
      r(
        "Tengo muchas hojas pero no soy un árbol, y guardo historias increíbles.",
        "I have many leaves but I'm not a tree, and I keep amazing stories.",
        [["🏠", "Casa", "House"], ["🧸", "Osito", "Teddy bear"], ["📚", "Libro", "Book"]],
        2,
        "Los libros tienen hojas de papel llenas de cuentos y aventuras.",
        "Books have paper pages full of stories and adventures."
      ),
      r(
        "Soy redonda y me patean en la cancha para meter goles.",
        "I'm round and I get kicked on the pitch to score goals.",
        [["⚽", "Pelota", "Ball"], ["🎈", "Globo", "Balloon"], ["⏰", "Reloj", "Clock"]],
        0,
        "Con la pelota se juega al fútbol, ¡gooool!",
        "You play football with the ball — goooal!"
      ),
      r(
        "Me llenan de aire y floto en las fiestas de cumpleaños.",
        "I'm filled with air and I float at birthday parties.",
        [["🎁", "Regalo", "Gift"], ["🎈", "Globo", "Balloon"], ["⚽", "Pelota", "Ball"]],
        1,
        "Los globos flotan y decoran las fiestas de colores.",
        "Balloons float and decorate parties with colour."
      ),
      r(
        "Tengo cuerdas y hago música cuando las tocas.",
        "I have strings and I make music when you play them.",
        [["🎸", "Guitarra", "Guitar"], ["☎️", "Teléfono", "Telephone"], ["🌂", "Paraguas", "Umbrella"]],
        0,
        "La guitarra tiene seis cuerdas que suenan al rasgarlas.",
        "The guitar has six strings that sound when you strum them."
      ),
      r(
        "Abro puertas pero no soy una mano.",
        "I open doors but I'm not a hand.",
        [["✏️", "Lápiz", "Pencil"], ["🔑", "Llave", "Key"], ["🧸", "Osito", "Teddy bear"]],
        1,
        "La llave gira en la cerradura para abrir las puertas.",
        "The key turns in the lock to open doors."
      ),
      r(
        "Escribo y dibujo, y cuando me equivoco me pueden borrar.",
        "I write and draw, and when I make a mistake I can be rubbed out.",
        [["✏️", "Lápiz", "Pencil"], ["📚", "Libro", "Book"], ["🔑", "Llave", "Key"]],
        0,
        "El lápiz escribe y el borrador limpia los errores. ¡Equivocarse está bien!",
        "The pencil writes and the eraser cleans up mistakes. Making mistakes is okay!"
      ),
    ],
  },
];

export const MODES: ModeConfig[] = [
  {
    id: "easy",
    name: L("Fácil", "Easy"),
    emoji: "🌱",
    pairs: 4,
    time: null,
    description: L("4 parejas · Sin tiempo · Sin presión", "4 pairs · No timer · No pressure"),
    gradient: "from-green-400 to-emerald-500",
  },
  {
    id: "normal",
    name: L("Normal", "Normal"),
    emoji: "🌟",
    pairs: 8,
    time: 120,
    description: L("8 parejas · 2 minutos · Estrellas", "8 pairs · 2 minutes · Stars"),
    gradient: "from-amber-400 to-orange-500",
  },
  {
    id: "hard",
    name: L("Difícil", "Hard"),
    emoji: "🔥",
    pairs: 12,
    time: 150,
    description: L("12 parejas · Contrarreloj · Bonus de rapidez", "12 pairs · Against the clock · Speed bonus"),
    gradient: "from-rose-400 to-red-600",
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-game", name: L("Primer juego", "First game"), emoji: "🎮", description: L("Completa tu primera partida", "Finish your first game") },
  { id: "ten-games", name: L("Jugador fiel", "Loyal player"), emoji: "🔟", description: L("Juega 10 partidas", "Play 10 games") },
  { id: "fifty-pairs", name: L("Cazaparejas", "Pair hunter"), emoji: "🃏", description: L("Encuentra 50 parejas", "Find 50 pairs") },
  { id: "hundred-riddles", name: L("Sabelotodo", "Know-it-all"), emoji: "🧠", description: L("Responde 100 adivinanzas correctamente", "Answer 100 riddles correctly") },
  { id: "no-errors", name: L("Sin errores", "Flawless"), emoji: "💯", description: L("Gana una partida sin equivocarte", "Win a game without a single mistake") },
  { id: "speedy", name: L("Jugador veloz", "Speedy player"), emoji: "⚡", description: L("Gana con mucho tiempo de sobra", "Win with plenty of time to spare") },
  { id: "perfect-memory", name: L("Memoria perfecta", "Perfect memory"), emoji: "🏅", description: L("Gana en difícil sin errores", "Win on hard without mistakes") },
  { id: "collector", name: L("Coleccionista", "Collector"), emoji: "🎨", description: L("Juega en las 10 categorías", "Play all 10 categories") },
  { id: "week-streak", name: L("Constancia", "Consistency"), emoji: "🔥", description: L("Juega 7 días seguidos", "Play 7 days in a row") },
  { id: "first-purchase", name: L("Comprador", "Shopper"), emoji: "🛍️", description: L("Compra algo en la tienda", "Buy something in the shop") },
  { id: "intruso-genio", name: L("Detective", "Detective"), emoji: "🕵️", description: L("Acierta 8 de 8 en El Intruso", "Get 8 out of 8 in Odd One Out") },
  { id: "simon-maestro", name: L("Oído musical", "Musical ear"), emoji: "🎵", description: L("Llega al nivel 8 en Simon", "Reach level 8 in Simon Says") },
];

// ---------- Tienda ----------

export const SHOP_AVATARS: ShopAvatar[] = [
  { id: "buho", name: L("Lulo el búho", "Lulo the owl"), emoji: "🦉", cost: 0 },
  { id: "perrito", name: L("Toby el perrito", "Toby the puppy"), emoji: "🐶", cost: 200 },
  { id: "gatito", name: L("Michi el gatito", "Michi the kitten"), emoji: "🐱", cost: 250 },
  { id: "dino", name: L("Rex el dino", "Rex the dino"), emoji: "🦖", cost: 300 },
  { id: "robot", name: L("Bit el robot", "Bit the robot"), emoji: "🤖", cost: 400 },
  { id: "unicornio", name: L("Luna la unicornio", "Luna the unicorn"), emoji: "🦄", cost: 500 },
];

export const SHOP_BACKGROUNDS: ShopBackground[] = [
  { id: "default", name: L("Arcoíris", "Rainbow"), emoji: "🌈", cost: 0, colors: ["#7dd3fc", "#a5b4fc", "#f0abfc"] },
  { id: "oceano", name: L("Océano", "Ocean"), emoji: "🌊", cost: 150, colors: ["#67e8f9", "#38bdf8", "#2563eb"] },
  { id: "bosque", name: L("Bosque", "Forest"), emoji: "🌳", cost: 150, colors: ["#bef264", "#4ade80", "#0d9488"] },
  { id: "atardecer", name: L("Atardecer", "Sunset"), emoji: "🌅", cost: 150, colors: ["#fde047", "#fb923c", "#f472b6"] },
  { id: "noche", name: L("Noche estrellada", "Starry night"), emoji: "🌌", cost: 200, colors: ["#818cf8", "#8b5cf6", "#312e81"] },
];

export const SHOP_CARDBACKS: ShopCardBack[] = [
  { id: "default", name: L("Misterio", "Mystery"), emoji: "❓", cost: 0, gradient: "from-violet-500 to-fuchsia-500" },
  { id: "estrella", name: L("Estrella", "Star"), emoji: "⭐", cost: 100, gradient: "from-amber-400 to-orange-500" },
  { id: "corazon", name: L("Corazón", "Heart"), emoji: "💖", cost: 100, gradient: "from-pink-400 to-rose-500" },
  { id: "cohete", name: L("Cohete", "Rocket"), emoji: "🚀", cost: 120, gradient: "from-sky-400 to-indigo-600" },
  { id: "dino", name: L("Dino", "Dino"), emoji: "🦕", cost: 120, gradient: "from-lime-400 to-emerald-600" },
];

// ---------- Misiones diarias ----------

interface MissionTemplate {
  type: MissionType;
  emoji: string;
  target: number;
  reward: number;
}

const MISSION_POOL: MissionTemplate[] = [
  { type: "pairs", emoji: "🃏", target: 10, reward: 40 },
  { type: "riddles", emoji: "🧠", target: 5, reward: 40 },
  { type: "win", emoji: "🏆", target: 1, reward: 30 },
  { type: "games", emoji: "🎮", target: 3, reward: 50 },
  { type: "perfect", emoji: "💯", target: 1, reward: 80 },
];

export const todayKey = () => new Date().toISOString().slice(0, 10);

/** Genera 3 misiones aleatorias distintas para el día de hoy. */
export function createDailyMissions(): Mission[] {
  const pool = [...MISSION_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
  return pool.map((t, i) => ({
    id: `${todayKey()}-${i}`,
    type: t.type,
    key: t.type,
    emoji: t.emoji,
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

/** Nombre de una carta en el idioma indicado. */
export const cardLabel = (card: { label: string; en: string }, locale: Locale) =>
  locale === "en" ? card.en : card.label;

// ---------- Frases de la mascota ----------

export const MASCOT_PHRASES: Record<Locale, Record<string, string[]>> = {
  es: {
    welcome: ["¡Hola! ¿Listo para jugar?", "¡Vamos a entrenar tu memoria!", "¡Hoy será un gran día!"],
    match: ["¡Muy bien!", "¡Excelente memoria!", "¡Genial, una pareja más!", "¡Eres increíble!"],
    golden: ["✨ ¡PAREJA DORADA! ¡Puntos dobles!", "✨ ¡Encontraste el tesoro dorado!"],
    miss: ["¡Casi! Inténtalo otra vez", "¡Tú puedes!", "¡Concéntrate, lo lograrás!", "¡No te rindas!"],
    riddleOk: ["¡Respuesta correcta!", "¡Qué inteligente eres!", "¡Wow, lo sabías!"],
    riddleBad: ["¡Buen intento!", "Ahora ya lo sabes 😊", "¡La próxima la aciertas!"],
    win: ["¡GANASTE! 🎉", "¡Eres un campeón!", "¡Memoria de elefante!"],
    lose: ["¡Casi lo logras!", "¡Vamos de nuevo!", "¡La próxima vez ganarás!"],
    detective: ["¡Lo encontraste!", "¡Buen ojo!", "¡Detective experto!"],
    keepGoing: ["¡Muy bien!", "¡Sigue así!", "¡Excelente oído!"],
    almost: ["¡Casi!", "¡Vamos de nuevo!", "¡Cada vez lo haces mejor!"],
  },
  en: {
    welcome: ["Hi! Ready to play?", "Let's train your memory!", "Today will be a great day!"],
    match: ["Well done!", "Excellent memory!", "Great, one more pair!", "You're amazing!"],
    golden: ["✨ GOLDEN PAIR! Double points!", "✨ You found the golden treasure!"],
    miss: ["So close! Try again", "You can do it!", "Focus, you'll get it!", "Don't give up!"],
    riddleOk: ["Correct answer!", "How clever you are!", "Wow, you knew it!"],
    riddleBad: ["Good try!", "Now you know it 😊", "You'll get the next one!"],
    win: ["YOU WON! 🎉", "You're a champion!", "Memory like an elephant!"],
    lose: ["So close!", "Let's try again!", "Next time you'll win!"],
    detective: ["You found it!", "Sharp eyes!", "Expert detective!"],
    keepGoing: ["Well done!", "Keep it up!", "Excellent ear!"],
    almost: ["So close!", "Let's go again!", "You're getting better!"],
  },
};

export const randomPhrase = (list: string[]) => list[Math.floor(Math.random() * list.length)];

/** Frase aleatoria de la mascota en el idioma activo. */
export const mascotPhrase = (locale: Locale, grupo: string) =>
  randomPhrase(MASCOT_PHRASES[locale][grupo] ?? MASCOT_PHRASES.es[grupo] ?? [""]);
