import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator";

export class CategoriaDto {
  @IsString() @MinLength(2) @MaxLength(40)
  slug!: string;

  @IsString() @MinLength(1) @MaxLength(40)
  nombre!: string;

  @IsString() @MaxLength(8)
  emoji!: string;

  @IsOptional() @IsInt() @Min(1)
  nivelRequisito?: number;

  @IsOptional() @IsString() @MaxLength(80)
  gradiente?: string;

  @IsOptional() @IsInt() @Min(0)
  orden?: number;

  @IsOptional() @IsBoolean()
  activa?: boolean;
}

export class UpdateCategoriaDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(40)
  nombre?: string;

  @IsOptional() @IsString() @MaxLength(8)
  emoji?: string;

  @IsOptional() @IsInt() @Min(1)
  nivelRequisito?: number;

  @IsOptional() @IsString() @MaxLength(80)
  gradiente?: string;

  @IsOptional() @IsInt() @Min(0)
  orden?: number;

  @IsOptional() @IsBoolean()
  activa?: boolean;
}

export class CartaDto {
  @IsString() @MinLength(1) @MaxLength(60)
  etiqueta!: string;

  @IsString() @MinLength(1) @MaxLength(8)
  cara!: string;

  @IsOptional() @IsString() @MaxLength(500)
  imagenUrl?: string;

  @IsOptional() @IsString() @MaxLength(500)
  audioUrl?: string;

  @IsOptional() @IsBoolean()
  activa?: boolean;
}

export class RespuestaDto {
  @IsString() @MinLength(1) @MaxLength(60)
  texto!: string;

  @IsString() @MaxLength(8)
  emoji!: string;

  @IsBoolean()
  esCorrecta!: boolean;
}

export class AdivinanzaDto {
  @IsString() @MinLength(5) @MaxLength(400)
  pregunta!: string;

  @IsString() @MinLength(3) @MaxLength(400)
  explicacion!: string;

  @IsOptional() @IsString() @MaxLength(500)
  audioUrl?: string;

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => RespuestaDto)
  respuestas!: RespuestaDto[];
}
