-- Código de reingreso por participante: el apodo es público (ranking) y no
-- puede ser la credencial. Se guarda solo el hash bcrypt.
ALTER TABLE "Usuario" ADD COLUMN "codigoHash" TEXT;
