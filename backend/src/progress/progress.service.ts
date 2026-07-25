import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { GuardarProgresoDto } from "./progress.dto";

/**
 * Progreso completo del jugador.
 *
 * El motor del juego vive en el cliente (calcula puntos, logros y misiones),
 * así que el cliente es la fuente de verdad: aquí se guarda su instantánea tal
 * cual, y de paso se derivan los totales normalizados que usan el ranking y el
 * panel administrativo.
 */
@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async obtener(usuarioId: string) {
    const progreso = await this.prisma.progreso.findUnique({ where: { usuarioId } });
    return progreso ? { datos: progreso.datos, actualizadoEn: progreso.actualizadoEn } : null;
  }

  async guardar(usuarioId: string, dto: GuardarProgresoDto) {
    const datos = dto.datos as Prisma.InputJsonValue;

    await this.prisma.$transaction([
      this.prisma.progreso.upsert({
        where: { usuarioId },
        create: { usuarioId, datos },
        update: { datos },
      }),
      this.prisma.estadistica.upsert({
        where: { usuarioId },
        create: { usuarioId, ...dto.resumen },
        update: { ...dto.resumen },
      }),
    ]);

    if (dto.logros?.length) await this.sincronizarLogros(usuarioId, dto.logros);

    return { guardado: true, actualizadoEn: new Date() };
  }

  /** Registra en la base los logros que el jugador ya consiguió en el cliente. */
  private async sincronizarLogros(usuarioId: string, slugs: string[]) {
    const logros = await this.prisma.logro.findMany({
      where: { slug: { in: slugs } },
      select: { id: true },
    });
    if (logros.length === 0) return;
    await this.prisma.logroUsuario.createMany({
      data: logros.map((l) => ({ usuarioId, logroId: l.id })),
      skipDuplicates: true,
    });
  }
}
