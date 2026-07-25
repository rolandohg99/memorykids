import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

/**
 * Apodos de participante: letras (con acentos y ñ), números, espacios,
 * guiones y apóstrofos. Sin símbolos raros que compliquen el ranking.
 */
const NOMBRE_REGEX = /^[\p{L}\p{N} '´-]+$/u;

export class RegistroJugadorDto {
  @IsString()
  @MinLength(2, { message: "El apodo debe tener al menos 2 letras" })
  @MaxLength(20, { message: "El apodo no puede pasar de 20 letras" })
  @Matches(NOMBRE_REGEX, { message: "Usa solo letras, números y espacios" })
  nombre!: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  avatar?: string;
}

export class EntrarJugadorDto {
  @IsString()
  @MinLength(2)
  @MaxLength(20)
  nombre!: string;

  /** Código de reingreso entregado al registrarse (8 caracteres, admite guion). */
  @IsString()
  @MinLength(8, { message: "El código tiene 8 caracteres" })
  @MaxLength(12)
  codigo!: string;
}
