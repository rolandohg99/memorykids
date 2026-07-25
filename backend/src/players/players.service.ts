import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { randomInt } from "node:crypto";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import type { JwtPayload } from "../auth/jwt-auth.guard";
import type { EntrarJugadorDto, RegistroJugadorDto } from "./players.dto";
import type { Usuario } from "@prisma/client";

/**
 * Participantes del juego: se identifican con un apodo (público, visible en el
 * ranking) más un **código de reingreso** que se entrega una sola vez al
 * registrarse. El apodo por sí solo no autentica: cualquiera puede leerlo, así
 * que exigir el código es lo que impide suplantar a otro jugador.
 */
@Injectable()
export class PlayersService {
  /** Sin I, L, O, 0 ni 1: se confunden al leerlos o dictarlos. */
  private static readonly ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  private static readonly LARGO_CODIGO = 8;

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

  /** Deja el código en su forma canónica: mayúsculas y sin guiones ni espacios. */
  static normalizarCodigo(codigo: string): string {
    return codigo.trim().toUpperCase().replace(/[\s-]/g, "");
  }

  /** Código de reingreso aleatorio con generador criptográfico. */
  private static generarCodigo(): string {
    let codigo = "";
    for (let i = 0; i < PlayersService.LARGO_CODIGO; i++) {
      codigo += PlayersService.ALFABETO[randomInt(PlayersService.ALFABETO.length)];
    }
    return codigo;
  }

  private async sesion(usuario: Usuario, codigo?: string) {
    const payload: JwtPayload = { sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre };
    return {
      token: await this.jwt.signAsync(payload),
      jugador: {
        id: usuario.id,
        nombre: usuario.nombre,
        avatar: usuario.avatar,
      },
      // Solo al registrarse: es la única vez que el código viaja en claro.
      ...(codigo ? { codigo } : {}),
    };
  }

  async disponible(nombre: string) {
    const clave = PlayersService.normalizar(nombre ?? "");
    if (clave.length < 2) return { disponible: false, motivo: "El apodo es muy corto" };
    const existe = await this.prisma.usuario.findUnique({ where: { nombreClave: clave } });
    return existe
      ? { disponible: false, motivo: "Ese apodo ya está en uso" }
      : { disponible: true };
  }

  async registrar(dto: RegistroJugadorDto) {
    const nombre = dto.nombre.trim().replace(/\s+/g, " ");
    const nombreClave = PlayersService.normalizar(nombre);
    const existe = await this.prisma.usuario.findUnique({ where: { nombreClave } });
    if (existe) {
      throw new ConflictException("Ese apodo ya está en uso, elige otro");
    }
    const codigo = PlayersService.generarCodigo();
    const usuario = await this.prisma.usuario.create({
      data: {
        nombre,
        nombreClave,
        codigoHash: await bcrypt.hash(codigo, 10),
        avatar: dto.avatar ?? "🐻",
        esInvitado: true, // sin correo ni contraseña: identidad por apodo + código
        estadistica: { create: {} },
        configuracion: { create: {} },
      },
    });
    return this.sesion(usuario, codigo);
  }

  /**
   * Reingreso desde otro dispositivo: exige apodo **y** código.
   *
   * El mismo error para "no existe" y "código incorrecto", para no confirmar
   * qué apodos están registrados. Solo se admiten cuentas de participante
   * (rol NINO con código): las cuentas con correo entran por `/auth/login`.
   */
  async entrar(dto: EntrarJugadorDto) {
    const nombreClave = PlayersService.normalizar(dto.nombre);
    const usuario = await this.prisma.usuario.findFirst({
      where: { nombreClave, rol: "NINO", codigoHash: { not: null } },
    });

    const codigo = PlayersService.normalizarCodigo(dto.codigo);
    const valido = usuario?.codigoHash ? await bcrypt.compare(codigo, usuario.codigoHash) : false;
    if (!usuario || !valido) {
      throw new UnauthorizedException("Apodo o código incorrecto");
    }

    return this.sesion(usuario);
  }
}
