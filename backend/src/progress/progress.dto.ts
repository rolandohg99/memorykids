import { Type } from "class-transformer";
import { IsArray, IsInt, IsObject, IsOptional, IsString, Min, ValidateNested } from "class-validator";

/** Totales del jugador: alimentan el ranking y el panel administrativo. */
export class ResumenProgresoDto {
  @IsInt() @Min(0) partidas!: number;
  @IsInt() @Min(0) victorias!: number;
  @IsInt() @Min(0) derrotas!: number;
  @IsInt() @Min(0) parejas!: number;
  @IsInt() @Min(0) adivinanzasOk!: number;
  @IsInt() @Min(0) adivinanzasTot!: number;
  @IsInt() @Min(0) errores!: number;
  @IsInt() @Min(0) intentos!: number;
  @IsInt() @Min(0) mejorPuntaje!: number;
  @IsInt() @Min(0) rachaActual!: number;
  @IsInt() @Min(0) mejorRacha!: number;
  @IsInt() @Min(0) segundosJugados!: number;
  @IsInt() @Min(0) xp!: number;
  @IsInt() @Min(0) monedas!: number;
}

export class GuardarProgresoDto {
  /** Instantánea completa del estado local (stats, tienda, misiones). */
  @IsObject()
  datos!: Record<string, unknown>;

  @ValidateNested()
  @Type(() => ResumenProgresoDto)
  resumen!: ResumenProgresoDto;

  /** Slugs de los logros conseguidos, para verlos desde el panel. */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  logros?: string[];
}
