import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import type { CambiarPasswordDto, InvitadoDto, LoginDto, RegistroDto } from "./auth.dto";
import type { JwtPayload } from "./jwt-auth.guard";
import type { Usuario } from "@prisma/client";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  private async buildSession(usuario: Usuario) {
    const payload: JwtPayload = { sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre };
    return {
      token: await this.jwt.signAsync(payload),
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        avatar: usuario.avatar,
        rol: usuario.rol,
        esInvitado: usuario.esInvitado,
      },
    };
  }

  async registro(dto: RegistroDto) {
    const exists = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException("Ese correo ya está registrado");
    // Quien se registra con correo es el adulto de la familia: de su cuenta
    // cuelgan los perfiles de los hijos (ver FamilyService).
    const usuario = await this.prisma.usuario.create({
      data: {
        email: dto.email.trim().toLowerCase(),
        nombre: dto.nombre,
        rol: "PADRE",
        passwordHash: await bcrypt.hash(dto.password, 10),
        estadistica: { create: {} },
        configuracion: { create: {} },
      },
    });
    return this.buildSession(usuario);
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
    });
    if (!usuario?.passwordHash || !(await bcrypt.compare(dto.password, usuario.passwordHash))) {
      throw new UnauthorizedException("Correo o contraseña incorrectos");
    }
    return this.buildSession(usuario);
  }

  /** Crea una cuenta de invitado sin correo: ideal para que un niño empiece a jugar ya. */
  async invitado(dto: InvitadoDto) {
    const usuario = await this.prisma.usuario.create({
      data: {
        nombre: dto.nombre?.trim() || "Invitado",
        avatar: dto.avatar ?? "🦉",
        esInvitado: true,
        estadistica: { create: {} },
        configuracion: { create: {} },
      },
    });
    return this.buildSession(usuario);
  }

  /**
   * Cambio de contraseña de una cuenta con correo (el admin, sobre todo).
   * Sin esto, rotar la credencial inicial obligaba a tocar la base de datos.
   */
  async cambiarPassword(userId: string, dto: CambiarPasswordDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { id: userId } });
    if (!usuario?.passwordHash || !(await bcrypt.compare(dto.passwordActual, usuario.passwordHash))) {
      throw new UnauthorizedException("La contraseña actual no es correcta");
    }
    if (dto.passwordActual === dto.passwordNueva) {
      throw new BadRequestException("La nueva contraseña debe ser distinta");
    }
    await this.prisma.usuario.update({
      where: { id: userId },
      data: { passwordHash: await bcrypt.hash(dto.passwordNueva, 10) },
    });
    return { cambiada: true };
  }

  async perfil(userId: string) {
    return this.prisma.usuario.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nombre: true,
        email: true,
        avatar: true,
        rol: true,
        esInvitado: true,
        creadoEn: true,
        estadistica: true,
        logros: { include: { logro: true } },
      },
    });
  }
}
