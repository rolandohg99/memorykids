import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import type { JwtPayload } from "../auth/jwt-auth.guard";
import type { EntrarJugadorDto, RegistroJugadorDto } from "./players.dto";
import type { Usuario } from "@prisma/client";

/**
 * Participantes del juego: se identifican solo con su nombre (sin contraseña,
 * pensado para niños). El nombre es único a nivel de toda la aplicación.
 */
@Injectable()
export class PlayersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  /** "Ana María" → "ana maria": así "ANA" y "Ana" no pueden coexistir. */
  static normalizar(nombre: string): string {
    return nombre
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, ""); // quita los acentos ya separados por NFD
  }

  private async sesion(usuario: Usuario) {
    const payload: JwtPayload = { sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre };
    return {
      token: await this.jwt.signAsync(payload),
      jugador: {
        id: usuario.id,
        nombre: usuario.nombre,
        avatar: usuario.avatar,
      },
    };
  }

  async disponible(nombre: string) {
    const clave = PlayersService.normalizar(nombre ?? "");
    if (clave.length < 2) return { disponible: false, motivo: "El nombre es muy corto" };
    const existe = await this.prisma.usuario.findUnique({ where: { nombreClave: clave } });
    return existe
      ? { disponible: false, motivo: "Ese nombre ya está en uso" }
      : { disponible: true };
  }

  async registrar(dto: RegistroJugadorDto) {
    const nombre = dto.nombre.trim().replace(/\s+/g, " ");
    const nombreClave = PlayersService.normalizar(nombre);
    const existe = await this.prisma.usuario.findUnique({ where: { nombreClave } });
    if (existe) {
      throw new ConflictException("Ese nombre ya está en uso, elige otro");
    }
    const usuario = await this.prisma.usuario.create({
      data: {
        nombre,
        nombreClave,
        avatar: dto.avatar ?? "🐻",
        esInvitado: true, // sin correo ni contraseña: identidad por nombre
        estadistica: { create: {} },
        configuracion: { create: {} },
      },
    });
    return this.sesion(usuario);
  }

  /** Reingreso: recupera la sesión de un participante ya registrado. */
  async entrar(dto: EntrarJugadorDto) {
    const nombreClave = PlayersService.normalizar(dto.nombre);
    const usuario = await this.prisma.usuario.findUnique({ where: { nombreClave } });
    if (!usuario) throw new NotFoundException("No encontramos a ese jugador");
    return this.sesion(usuario);
  }

  /** Lista pública de participantes (para elegir quién juega en el dispositivo). */
  listar() {
    return this.prisma.usuario.findMany({
      where: { nombreClave: { not: null }, rol: { not: "ADMIN" } },
      orderBy: { creadoEn: "asc" },
      select: {
        id: true,
        nombre: true,
        avatar: true,
        creadoEn: true,
        estadistica: { select: { partidas: true, victorias: true, xp: true } },
      },
    });
  }
}
