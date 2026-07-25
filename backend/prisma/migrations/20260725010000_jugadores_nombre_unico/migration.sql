-- Identidad de participantes por nombre único (sin contraseña).
-- nombreClave guarda el nombre normalizado (minúsculas, sin acentos).
ALTER TABLE "Usuario" ADD COLUMN "nombreClave" TEXT;

CREATE UNIQUE INDEX "Usuario_nombreClave_key" ON "Usuario"("nombreClave");
