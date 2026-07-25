import { Controller, Delete, ForbiddenException, Get, Param, Req, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../auth/admin.guard";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt-auth.guard";
import { AdminService } from "./admin.service";

@Controller("admin")
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  /** Métricas de uso para el panel: totales y partidas por categoría. */
  @Get("resumen")
  resumen() {
    return this.admin.resumen();
  }

  @Get("usuarios")
  usuarios() {
    return this.admin.usuarios();
  }

  @Delete("usuarios/:id")
  eliminarUsuario(@Req() req: { user: JwtPayload }, @Param("id") id: string) {
    if (req.user.sub === id) {
      throw new ForbiddenException("No puedes eliminar tu propia cuenta de administrador");
    }
    return this.admin.eliminarUsuario(id);
  }
}
