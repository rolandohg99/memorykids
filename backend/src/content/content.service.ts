import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { AdivinanzaDto, CartaDto, CategoriaDto, UpdateCategoriaDto } from "./content.dto";

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  listarCategorias() {
    return this.prisma.categoria.findMany({
      orderBy: { orden: "asc" },
      include: {
        cartas: { where: { activa: true } },
        adivinanzas: {
          where: { activa: true },
          include: { respuestas: { orderBy: { orden: "asc" } } },
        },
      },
    });
  }

  crearCategoria(dto: CategoriaDto) {
    return this.prisma.categoria.create({ data: dto });
  }

  async actualizarCategoria(id: string, dto: UpdateCategoriaDto) {
    await this.exigirCategoria(id);
    return this.prisma.categoria.update({ where: { id }, data: dto });
  }

  async eliminarCategoria(id: string) {
    await this.exigirCategoria(id);
    return this.prisma.categoria.delete({ where: { id } });
  }

  async crearCarta(categoriaId: string, dto: CartaDto) {
    await this.exigirCategoria(categoriaId);
    return this.prisma.carta.create({ data: { ...dto, categoriaId } });
  }

  async actualizarCarta(id: string, dto: Partial<CartaDto>) {
    return this.prisma.carta.update({ where: { id }, data: dto });
  }

  eliminarCarta(id: string) {
    return this.prisma.carta.delete({ where: { id } });
  }

  async crearAdivinanza(categoriaId: string, dto: AdivinanzaDto) {
    await this.exigirCategoria(categoriaId);
    if (dto.respuestas.filter((r) => r.esCorrecta).length !== 1) {
      throw new BadRequestException("Debe haber exactamente una respuesta correcta");
    }
    return this.prisma.adivinanza.create({
      data: {
        categoriaId,
        pregunta: dto.pregunta,
        explicacion: dto.explicacion,
        audioUrl: dto.audioUrl,
        respuestas: {
          create: dto.respuestas.map((r, i) => ({ ...r, orden: i })),
        },
      },
      include: { respuestas: true },
    });
  }

  async actualizarAdivinanza(id: string, dto: Partial<AdivinanzaDto>) {
    const { respuestas, ...rest } = dto;
    if (respuestas) {
      if (respuestas.filter((r) => r.esCorrecta).length !== 1) {
        throw new BadRequestException("Debe haber exactamente una respuesta correcta");
      }
      await this.prisma.respuesta.deleteMany({ where: { adivinanzaId: id } });
    }
    return this.prisma.adivinanza.update({
      where: { id },
      data: {
        ...rest,
        ...(respuestas
          ? { respuestas: { create: respuestas.map((r, i) => ({ ...r, orden: i })) } }
          : {}),
      },
      include: { respuestas: true },
    });
  }

  eliminarAdivinanza(id: string) {
    return this.prisma.adivinanza.delete({ where: { id } });
  }

  private async exigirCategoria(id: string) {
    const cat = await this.prisma.categoria.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException("Categoría no encontrada");
    return cat;
  }
}
