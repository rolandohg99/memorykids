import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt-auth.guard";
import { AdultoGuard } from "../auth/adulto.guard";
import { CrearPerfilDto } from "./family.dto";
import { FamilyService } from "./family.service";

/** Gestión de los perfiles de una familia. Solo para cuentas de adulto. */
@Controller("cuenta")
@UseGuards(JwtAuthGuard, AdultoGuard)
export class FamilyController {
  constructor(private readonly family: FamilyService) {}

  @Get()
  resumen(@Req() req: { user: JwtPayload }) {
    return this.family.resumen(req.user.sub);
  }

  @Post("perfiles")
  crear(@Req() req: { user: JwtPayload }, @Body() dto: CrearPerfilDto) {
    return this.family.crearPerfil(req.user.sub, dto);
  }

  /** Devuelve el token con el que juega ese hijo. */
  @Post("perfiles/:id/sesion")
  sesion(@Req() req: { user: JwtPayload }, @Param("id") id: string) {
    return this.family.sesionDePerfil(req.user.sub, id);
  }

  @Delete("perfiles/:id")
  eliminar(@Req() req: { user: JwtPayload }, @Param("id") id: string) {
    return this.family.eliminarPerfil(req.user.sub, id);
  }
}
