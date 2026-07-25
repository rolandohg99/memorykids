import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { InvitadoDto, LoginDto, RegistroDto } from "./auth.dto";
import { JwtAuthGuard, JwtPayload } from "./jwt-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("registro")
  registro(@Body() dto: RegistroDto) {
    return this.auth.registro(dto);
  }

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post("invitado")
  invitado(@Body() dto: InvitadoDto) {
    return this.auth.invitado(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get("perfil")
  perfil(@Req() req: { user: JwtPayload }) {
    return this.auth.perfil(req.user.sub);
  }
}
