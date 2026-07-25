import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

/** Mismo criterio que el registro suelto: letras, números y espacios. */
const APODO_REGEX = /^[\p{L}\p{N} '´-]+$/u;

export class CrearPerfilDto {
  @IsString()
  @MinLength(2, { message: "El apodo debe tener al menos 2 letras" })
  @MaxLength(20, { message: "El apodo no puede pasar de 20 letras" })
  @Matches(APODO_REGEX, { message: "Usa solo letras, números y espacios" })
  nombre!: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  avatar?: string;
}
