import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { PlayersService } from "../players/players.service";
import type { JwtPayload } from "../auth/jwt-auth.guard";
import type { CrearPerfilDto } from "./family.dto";

/**
 * Cuentas de familia: un adulto se registra con correo y contraseña, y cuelga
 * de su cuenta los perfiles de sus hijos. Todo vive en la base de datos, así
 * que la familia recupera sus perfiles en cualquier dispositivo iniciando
 * sesión — sin códigos que apuntar.
 *
 * Cada operación comprueba que el perfil pertenece a quien la pide
 * (`padreId === sub`): sin esa comprobación, cualquier adulto autenticado
 * podría manipular los hijos de otra familia.
 */
@Injectable()
export class FamilyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  private static readonly RESUMEN = {
    id: true,
    nombre: true,
    avatar: true,
    creadoEn: true,
    estadistica: {
      select: { partidas: true, victorias: true, xp: true, monedas: true, mejorPuntaje: true },
    },
  } as const;

  /** Datos del adulto y los perfiles de sus hijos. */
  async resumen(padreId: string) {
    const padre = await this.prisma.usuario.findUnique({
      where: { id: padreId },
      select: { id: true, nombre: true, email: true, rol: true },
    });
    if (!padre) throw new NotFoundException("Cuenta no encontrada");

    const hijos = await this.prisma.usuario.findMany({
      where: { padreId },
      orderBy: { creadoEn: "asc" },
      select: FamilyService.RESUMEN,
    });

    return { cuenta: padre, perfiles: hijos };
  }

  async crearPerfil(padreId: string, dto: CrearPerfilDto) {
    const nombre = dto.nombre.trim().replace(/\s+/g, " ");
    const nombreClave = PlayersService.normalizar(nombre);
    const existe = await this.prisma.usuario.findUnique({ where: { nombreClave } });
    if (existe) throw new ConflictException("Ese apodo ya está en uso, elige otro");

    return this.prisma.usuario.create({
      data: {
        nombre,
        nombreClave,
        avatar: dto.avatar ?? "🐻",
        rol: "NINO",
        esInvitado: true,
        padreId,
        estadistica: { create: {} },
        configuracion: { create: {} },
      },
      select: FamilyService.RESUMEN,
    });
  }

  /** Token con el que ese hijo juega y sincroniza su progreso. */
  async sesionDePerfil(padreId: string, hijoId: string) {
    const hijo = await this.exigirHijo(padreId, hijoId);
    const payload: JwtPayload = { sub: hijo.id, rol: hijo.rol, nombre: hijo.nombre };
    return {
      token: await this.jwt.signAsync(payload),
      jugador: { id: hijo.id, nombre: hijo.nombre, avatar: hijo.avatar },
    };
  }

  async eliminarPerfil(padreId: string, hijoId: string) {
    await this.exigirHijo(padreId, hijoId);
    await this.prisma.usuario.delete({ where: { id: hijoId } });
    return { eliminado: true };
  }

  /** Comprueba que el perfil existe y es hijo de quien lo pide. */
  private async exigirHijo(padreId: string, hijoId: string) {
    const hijo = await this.prisma.usuario.findUnique({ where: { id: hijoId } });
    if (!hijo) throw new NotFoundException("Perfil no encontrado");
    if (hijo.padreId !== padreId) throw new ForbiddenException("Ese perfil no es de tu cuenta");
    return hijo;
  }
}
