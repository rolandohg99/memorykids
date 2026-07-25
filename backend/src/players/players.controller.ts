import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { EntrarJugadorDto, RegistroJugadorDto } from "./players.dto";
import { PlayersService } from "./players.service";

@Controller("jugadores")
export class PlayersController {
  constructor(private readonly players: PlayersService) {}

  /** Comprueba si un nombre está libre mientras el niño lo escribe. */
  @Get("disponible")
  disponible(@Query("nombre") nombre: string) {
    return this.players.disponible(nombre ?? "");
  }

  @Get()
  listar() {
    return this.players.listar();
  }

  @Post()
  registrar(@Body() dto: RegistroJugadorDto) {
    return this.players.registrar(dto);
  }

  @Post("entrar")
  entrar(@Body() dto: EntrarJugadorDto) {
    return this.players.entrar(dto);
  }
}
