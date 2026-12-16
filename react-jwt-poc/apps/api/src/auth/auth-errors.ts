// Rol: errores 401/403 con un `code` legible por máquina.
// Capa: utilidad de la capa HTTP; la usan los guards.
// El front decide qué hacer según `code` (p. ej. en ramas siguientes: refrescar solo si TOKEN_EXPIRED).
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'NO_TOKEN'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'INSUFFICIENT_ROLE';

export function unauthorized(code: AuthErrorCode, message: string) {
  return new UnauthorizedException({ statusCode: 401, error: 'Unauthorized', code, message });
}

export function forbidden(code: AuthErrorCode, message: string) {
  return new ForbiddenException({ statusCode: 403, error: 'Forbidden', code, message });
}
