import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import type { JwtPayload } from "./jwt-auth.guard";

/** Usar después de JwtAuthGuard: solo deja pasar administradores. */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ user?: JwtPayload }>();
    if (req.user?.rol !== "ADMIN") {
      throw new ForbiddenException("Solo administradores");
    }
    return true;
  }
}
