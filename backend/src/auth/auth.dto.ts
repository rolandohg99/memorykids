import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class RegistroDto {
  @IsEmail({}, { message: "Escribe un correo válido" })
  email!: string;

  @IsString()
  @MinLength(10, { message: "La contraseña debe tener al menos 10 caracteres" })
  @MaxLength(72)
  password!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(30)
  nombre!: string;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}

export class CambiarPasswordDto {
  @IsString()
  passwordActual!: string;

  @IsString()
  @MinLength(10, { message: "La nueva contraseña debe tener al menos 10 caracteres" })
  @MaxLength(72)
  passwordNueva!: string;
}

export class InvitadoDto {
  @IsOptional()
  @IsString()
  @MaxLength(30)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  avatar?: string;
}
