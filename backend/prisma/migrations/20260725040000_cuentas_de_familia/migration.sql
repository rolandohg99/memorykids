-- Cuentas de familia: un adulto (rol PADRE) agrupa varios perfiles infantiles.
-- Al borrar la cuenta del adulto se borran sus hijos en cascada.
ALTER TABLE "Usuario" ADD COLUMN "padreId" TEXT;

CREATE INDEX "Usuario_padreId_idx" ON "Usuario"("padreId");

ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_padreId_fkey"
    FOREIGN KEY ("padreId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
