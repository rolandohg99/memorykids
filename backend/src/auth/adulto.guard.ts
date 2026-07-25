import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import type { JwtPayload } from "./jwt-auth.guard";

/**
 * Usar después de JwtAuthGuard: solo cuentas de adulto (PADRE o ADMIN).
 * Los tokens de perfil infantil (NINO) no pueden administrar la familia.
 */
@Injectable()
export class AdultoGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ user?: JwtPayload }>();
    if (req.user?.rol !== "PADRE" && req.user?.rol !== "ADMIN") {
      throw new ForbiddenException("Necesitas una cuenta de adulto");
    }
    return true;
  }
}
