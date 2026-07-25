import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt-auth.guard";
import { PartidaDto } from "./games.dto";
import { GamesService } from "./games.service";

@Controller()
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @UseGuards(JwtAuthGuard)
  @Post("partidas")
  registrar(@Req() req: { user: JwtPayload }, @Body() dto: PartidaDto) {
    return this.games.registrarPartida(req.user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get("partidas/mias")
  mias(@Req() req: { user: JwtPayload }) {
    return this.games.misPartidas(req.user.sub);
  }

  @Get("ranking")
  ranking() {
    return this.games.ranking();
  }
}
