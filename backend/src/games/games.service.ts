import { Injectable, NotFoundException } from "@nestjs/common";
import type { Dificultad } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { PartidaDto } from "./games.dto";

@Injectable()
export class GamesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Guarda la partida en el histórico (métricas por categoría y fecha).
   *
   * No toca `Estadistica`: los totales del jugador los escribe
   * `PUT /api/progreso` desde la instantánea del cliente, que es quien calcula
   * puntos, XP y monedas. Así un mismo resultado no se cuenta dos veces.
   */
  async registrarPartida(usuarioId: string, dto: PartidaDto) {
    const categoria = await this.prisma.categoria.findUnique({ where: { slug: dto.categoriaSlug } });
    if (!categoria) throw new NotFoundException("Categoría no encontrada");

    const partida = await this.prisma.partida.create({
      data: {
        usuarioId,
        categoriaId: categoria.id,
        dificultad: dto.dificultad as Dificultad,
        ganada: dto.ganada,
        puntaje: dto.puntaje,
        estrellas: dto.estrellas,
        parejas: dto.parejas,
        errores: dto.errores,
        intentos: dto.intentos,
        adivinanzasOk: dto.adivinanzasOk,
        adivinanzasTot: dto.adivinanzasTot,
        segundos: dto.segundos,
      },
    });

    return { partida };
  }

  misPartidas(usuarioId: string) {
    return this.prisma.partida.findMany({
      where: { usuarioId },
      orderBy: { jugadaEn: "desc" },
      take: 50,
      include: { categoria: { select: { nombre: true, emoji: true, slug: true } } },
    });
  }

  /** Top 20 jugadores por experiencia (excluye administradores). */
  ranking() {
    return this.prisma.estadistica.findMany({
      where: { usuario: { rol: { not: "ADMIN" } } },
      orderBy: { xp: "desc" },
      take: 20,
      select: {
        xp: true,
        mejorPuntaje: true,
        victorias: true,
        partidas: true,
        usuario: { select: { nombre: true, avatar: true } },
      },
    });
  }
}
