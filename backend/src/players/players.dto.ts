import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

/**
 * Nombres de participante: letras (con acentos y ñ), números, espacios,
 * guiones y apóstrofos. Sin símbolos raros que compliquen el ranking.
 */
const NOMBRE_REGEX = /^[\p{L}\p{N} '´-]+$/u;

export class RegistroJugadorDto {
  @IsString()
  @MinLength(2, { message: "El nombre debe tener al menos 2 letras" })
  @MaxLength(20, { message: "El nombre no puede pasar de 20 letras" })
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
}
