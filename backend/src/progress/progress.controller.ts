import { Body, Controller, Get, Put, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt-auth.guard";
import { GuardarProgresoDto } from "./progress.dto";
import { ProgressService } from "./progress.service";

@Controller("progreso")
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  /** Instantánea guardada del jugador (null si nunca sincronizó). */
  @Get()
  obtener(@Req() req: { user: JwtPayload }) {
    return this.progress.obtener(req.user.sub);
  }

  @Put()
  guardar(@Req() req: { user: JwtPayload }, @Body() dto: GuardarProgresoDto) {
    return this.progress.guardar(req.user.sub, dto);
  }
}
