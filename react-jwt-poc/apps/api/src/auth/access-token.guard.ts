// Rol: guard que autentica la request validando el access token (header Authorization: Bearer).
// Capa: guard de Nest. Corre DESPUÉS de los middlewares y ANTES del controller.
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AccessTokenPayload } from './auth.types.js';
import { unauthorized } from './auth-errors.js';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractBearer(request);
    if (!token) {
      throw unauthorized('NO_TOKEN', 'Falta el header Authorization: Bearer <token>');
    }

    let payload: AccessTokenPayload;
    try {
      // verifyAsync comprueba DOS cosas: la firma (nadie lo alteró) y `exp` (no venció).
      // No consulta la DB: por eso es rápido... y por eso no se entera de cambios posteriores.
      payload = await this.jwt.verifyAsync<AccessTokenPayload>(token);
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        throw unauthorized('TOKEN_EXPIRED', 'El access token expiró');
      }
      throw unauthorized('TOKEN_INVALID', 'Firma inválida o token mal formado');
    }

    // Seguimos confiando en los claims sin ir a la DB: es seguro porque el token vive solo 1 minuto.
    request.user = { id: Number(payload.sub), email: payload.email, role: payload.role, claims: payload };
    return true;
  }

  private extractBearer(request: Request): string | undefined {
    const [scheme, value] = request.headers.authorization?.split(' ') ?? [];
    return scheme === 'Bearer' && value ? value : undefined;
  }
}
