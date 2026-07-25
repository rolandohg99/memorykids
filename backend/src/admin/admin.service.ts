import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async resumen() {
    const [usuarios, partidas, categorias, adivinanzas, porCategoria, ultimaSemana] =
      await this.prisma.$transaction([
        this.prisma.usuario.count({ where: { rol: { not: "ADMIN" } } }),
        this.prisma.partida.count(),
        this.prisma.categoria.count(),
        this.prisma.adivinanza.count(),
        this.prisma.partida.groupBy({
          by: ["categoriaId"],
          _count: { _all: true },
          orderBy: { _count: { categoriaId: "desc" } },
        }),
        this.prisma.partida.count({
          where: { jugadaEn: { gte: new Date(Date.now() - 7 * 86400000) } },
        }),
      ]);

    const nombres = await this.prisma.categoria.findMany({
      select: { id: true, nombre: true, emoji: true },
    });
    const mapa = new Map(nombres.map((c) => [c.id, c]));

    return {
      usuarios,
      partidas,
      categorias,
      adivinanzas,
      partidasUltimaSemana: ultimaSemana,
      partidasPorCategoria: porCategoria.map((p) => {
        const count = typeof p._count === "object" && p._count ? (p._count._all ?? 0) : 0;
        return {
          categoria: mapa.get(p.categoriaId)?.nombre ?? p.categoriaId,
          emoji: mapa.get(p.categoriaId)?.emoji ?? "❔",
          partidas: count,
        };
      }),
    };
  }

  usuarios() {
    return this.prisma.usuario.findMany({
      where: { rol: { not: "ADMIN" } },
      orderBy: { creadoEn: "desc" },
      select: {
        id: true,
        nombre: true,
        email: true,
        avatar: true,
        esInvitado: true,
        creadoEn: true,
        estadistica: { select: { partidas: true, victorias: true, xp: true, mejorPuntaje: true } },
      },
    });
  }

  eliminarUsuario(id: string) {
    return this.prisma.usuario.delete({ where: { id } });
  }
}
