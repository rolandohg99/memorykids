import { IsBoolean, IsEnum, IsInt, IsString, Max, Min } from "class-validator";

export enum DificultadDto {
  FACIL = "FACIL",
  NORMAL = "NORMAL",
  DIFICIL = "DIFICIL",
}

export class PartidaDto {
  /** Slug de la categoría (p. ej. "animales"), como lo usa el frontend. */
  @IsString()
  categoriaSlug!: string;

  @IsEnum(DificultadDto)
  dificultad!: DificultadDto;

  @IsBoolean()
  ganada!: boolean;

  @IsInt() @Min(0) @Max(100000)
  puntaje!: number;

  @IsInt() @Min(0) @Max(3)
  estrellas!: number;

  @IsInt() @Min(0) @Max(50)
  parejas!: number;

  @IsInt() @Min(0) @Max(500)
  errores!: number;

  @IsInt() @Min(0) @Max(500)
  intentos!: number;

  @IsInt() @Min(0) @Max(100)
  adivinanzasOk!: number;

  @IsInt() @Min(0) @Max(100)
  adivinanzasTot!: number;

  @IsInt() @Min(0) @Max(36000)
  segundos!: number;
}
