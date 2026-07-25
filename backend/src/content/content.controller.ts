import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../auth/admin.guard";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { AdivinanzaDto, CartaDto, CategoriaDto, UpdateCategoriaDto } from "./content.dto";
import { ContentService } from "./content.service";

@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  /** Público: el juego consume las categorías con sus cartas y adivinanzas. */
  @Get("categorias")
  listar() {
    return this.content.listarCategorias();
  }

  // ---- Solo administradores ----

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post("categorias")
  crearCategoria(@Body() dto: CategoriaDto) {
    return this.content.crearCategoria(dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch("categorias/:id")
  actualizarCategoria(@Param("id") id: string, @Body() dto: UpdateCategoriaDto) {
    return this.content.actualizarCategoria(id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete("categorias/:id")
  eliminarCategoria(@Param("id") id: string) {
    return this.content.eliminarCategoria(id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post("categorias/:id/cartas")
  crearCarta(@Param("id") categoriaId: string, @Body() dto: CartaDto) {
    return this.content.crearCarta(categoriaId, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch("cartas/:id")
  actualizarCarta(@Param("id") id: string, @Body() dto: CartaDto) {
    return this.content.actualizarCarta(id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete("cartas/:id")
  eliminarCarta(@Param("id") id: string) {
    return this.content.eliminarCarta(id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post("categorias/:id/adivinanzas")
  crearAdivinanza(@Param("id") categoriaId: string, @Body() dto: AdivinanzaDto) {
    return this.content.crearAdivinanza(categoriaId, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch("adivinanzas/:id")
  actualizarAdivinanza(@Param("id") id: string, @Body() dto: AdivinanzaDto) {
    return this.content.actualizarAdivinanza(id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete("adivinanzas/:id")
  eliminarAdivinanza(@Param("id") id: string) {
    return this.content.eliminarAdivinanza(id);
  }
}
