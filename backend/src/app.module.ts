import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { PlayersModule } from "./players/players.module";
import { FamilyModule } from "./family/family.module";
import { ContentModule } from "./content/content.module";
import { GamesModule } from "./games/games.module";
import { ProgressModule } from "./progress/progress.module";
import { AdminModule } from "./admin/admin.module";

/**
 * Secreto de firma de los tokens. Sin valor por defecto a propósito: si
 * faltara, la API arrancaría firmando con una clave conocida y cualquiera
 * podría fabricarse un token de administrador. Mejor no arrancar.
 */
function exigirSecretoJwt(): string {
  const secreto = process.env.JWT_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error(
      "JWT_SECRET no está definido o es demasiado corto (mínimo 32 caracteres). " +
        "Genera uno con: node -e \"console.log(require('crypto').randomBytes(48).toString('base64url'))\""
    );
  }
  return secreto;
}

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: exigirSecretoJwt(),
      signOptions: { expiresIn: "7d" },
    }),
    PrismaModule,
    AuthModule,
    PlayersModule,
    FamilyModule,
    ContentModule,
    GamesModule,
    ProgressModule,
    AdminModule,
  ],
})
export class AppModule {}
