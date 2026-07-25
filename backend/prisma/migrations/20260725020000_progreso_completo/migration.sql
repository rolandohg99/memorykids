-- Instantánea completa del progreso del jugador (para sincronizar entre dispositivos)
CREATE TABLE "Progreso" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "datos" JSONB NOT NULL,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Progreso_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Progreso_usuarioId_key" ON "Progreso"("usuarioId");

ALTER TABLE "Progreso" ADD CONSTRAINT "Progreso_usuarioId_fkey"
    FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
