import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { PlayersModule } from "./players/players.module";
import { ContentModule } from "./content/content.module";
import { GamesModule } from "./games/games.module";
import { ProgressModule } from "./progress/progress.module";
import { AdminModule } from "./admin/admin.module";

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET ?? "dev-secret",
      signOptions: { expiresIn: "7d" },
    }),
    PrismaModule,
    AuthModule,
    PlayersModule,
    ContentModule,
    GamesModule,
    ProgressModule,
    AdminModule,
  ],
})
export class AppModule {}
