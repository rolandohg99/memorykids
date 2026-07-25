-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('NINO', 'PADRE', 'ADMIN');

-- CreateEnum
CREATE TYPE "Dificultad" AS ENUM ('FACIL', 'NORMAL', 'DIFICIL');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "nombre" TEXT NOT NULL,
    "avatar" TEXT NOT NULL DEFAULT '🦉',
    "rol" "Rol" NOT NULL DEFAULT 'NINO',
    "passwordHash" TEXT,
    "googleId" TEXT,
    "esInvitado" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "emoji" TEXT NOT NULL,
    "nivelRequisito" INTEGER NOT NULL DEFAULT 1,
    "gradiente" TEXT NOT NULL DEFAULT 'from-sky-400 to-blue-600',
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Carta" (
    "id" TEXT NOT NULL,
    "categoriaId" TEXT NOT NULL,
    "etiqueta" TEXT NOT NULL,
    "cara" TEXT NOT NULL,
    "imagenUrl" TEXT,
    "audioUrl" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Carta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Adivinanza" (
    "id" TEXT NOT NULL,
    "categoriaId" TEXT NOT NULL,
    "pregunta" TEXT NOT NULL,
    "explicacion" TEXT NOT NULL,
    "audioUrl" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Adivinanza_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Respuesta" (
    "id" TEXT NOT NULL,
    "adivinanzaId" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "emoji" TEXT NOT NULL,
    "esCorrecta" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Respuesta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Partida" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "categoriaId" TEXT NOT NULL,
    "dificultad" "Dificultad" NOT NULL,
    "ganada" BOOLEAN NOT NULL,
    "puntaje" INTEGER NOT NULL,
    "estrellas" INTEGER NOT NULL DEFAULT 0,
    "parejas" INTEGER NOT NULL,
    "errores" INTEGER NOT NULL,
    "intentos" INTEGER NOT NULL,
    "adivinanzasOk" INTEGER NOT NULL DEFAULT 0,
    "adivinanzasTot" INTEGER NOT NULL DEFAULT 0,
    "segundos" INTEGER NOT NULL,
    "jugadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Partida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Logro" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "emoji" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,

    CONSTRAINT "Logro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogroUsuario" (
    "usuarioId" TEXT NOT NULL,
    "logroId" TEXT NOT NULL,
    "obtenidoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LogroUsuario_pkey" PRIMARY KEY ("usuarioId","logroId")
);

-- CreateTable
CREATE TABLE "Estadistica" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "partidas" INTEGER NOT NULL DEFAULT 0,
    "victorias" INTEGER NOT NULL DEFAULT 0,
    "derrotas" INTEGER NOT NULL DEFAULT 0,
    "parejas" INTEGER NOT NULL DEFAULT 0,
    "adivinanzasOk" INTEGER NOT NULL DEFAULT 0,
    "adivinanzasTot" INTEGER NOT NULL DEFAULT 0,
    "errores" INTEGER NOT NULL DEFAULT 0,
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "mejorPuntaje" INTEGER NOT NULL DEFAULT 0,
    "rachaActual" INTEGER NOT NULL DEFAULT 0,
    "mejorRacha" INTEGER NOT NULL DEFAULT 0,
    "segundosJugados" INTEGER NOT NULL DEFAULT 0,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "monedas" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Estadistica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Nivel" (
    "id" INTEGER NOT NULL,
    "xpRequerido" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "recompensa" TEXT,

    CONSTRAINT "Nivel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Configuracion" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "sonido" BOOLEAN NOT NULL DEFAULT true,
    "musica" BOOLEAN NOT NULL DEFAULT true,
    "modoOscuro" BOOLEAN NOT NULL DEFAULT false,
    "narracion" BOOLEAN NOT NULL DEFAULT false,
    "contraste" BOOLEAN NOT NULL DEFAULT false,
    "idioma" TEXT NOT NULL DEFAULT 'es',

    CONSTRAINT "Configuracion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recompensa" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "emoji" TEXT NOT NULL,
    "costo" INTEGER NOT NULL DEFAULT 0,
    "nivelMinimo" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Recompensa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecompensaUsuario" (
    "usuarioId" TEXT NOT NULL,
    "recompensaId" TEXT NOT NULL,
    "obtenidaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecompensaUsuario_pkey" PRIMARY KEY ("usuarioId","recompensaId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_googleId_key" ON "Usuario"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_slug_key" ON "Categoria"("slug");

-- CreateIndex
CREATE INDEX "Partida_usuarioId_jugadaEn_idx" ON "Partida"("usuarioId", "jugadaEn");

-- CreateIndex
CREATE UNIQUE INDEX "Logro_slug_key" ON "Logro"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Estadistica_usuarioId_key" ON "Estadistica"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "Configuracion_usuarioId_key" ON "Configuracion"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "Recompensa_slug_key" ON "Recompensa"("slug");

-- AddForeignKey
ALTER TABLE "Carta" ADD CONSTRAINT "Carta_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Adivinanza" ADD CONSTRAINT "Adivinanza_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Respuesta" ADD CONSTRAINT "Respuesta_adivinanzaId_fkey" FOREIGN KEY ("adivinanzaId") REFERENCES "Adivinanza"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Partida" ADD CONSTRAINT "Partida_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Partida" ADD CONSTRAINT "Partida_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogroUsuario" ADD CONSTRAINT "LogroUsuario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogroUsuario" ADD CONSTRAINT "LogroUsuario_logroId_fkey" FOREIGN KEY ("logroId") REFERENCES "Logro"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Estadistica" ADD CONSTRAINT "Estadistica_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Configuracion" ADD CONSTRAINT "Configuracion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecompensaUsuario" ADD CONSTRAINT "RecompensaUsuario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecompensaUsuario" ADD CONSTRAINT "RecompensaUsuario_recompensaId_fkey" FOREIGN KEY ("recompensaId") REFERENCES "Recompensa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
