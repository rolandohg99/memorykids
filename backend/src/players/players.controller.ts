import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { EntrarJugadorDto, RegistroJugadorDto } from "./players.dto";
import { PlayersService } from "./players.service";

@Controller("jugadores")
export class PlayersController {
  constructor(private readonly players: PlayersService) {}

  /** Comprueba si un apodo está libre mientras el niño lo escribe. */
  @Get("disponible")
  disponible(@Query("nombre") nombre: string) {
    return this.players.disponible(nombre ?? "");
  }

  @Post()
  registrar(@Body() dto: RegistroJugadorDto) {
    return this.players.registrar(dto);
  }

  /** Reingreso desde otro dispositivo: exige apodo + código de reingreso. */
  @Post("entrar")
  entrar(@Body() dto: EntrarJugadorDto) {
    return this.players.entrar(dto);
  }
}
