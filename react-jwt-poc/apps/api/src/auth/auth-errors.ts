// Rol: errores 401/403 con un `code` legible por máquina.
// Capa: utilidad de la capa HTTP; la usan los guards.
// El front decide qué hacer según `code`: refresca solo si es TOKEN_EXPIRED; con REFRESH_* vuelve al login.
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'NO_TOKEN'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'TOKEN_ISSUED_BEFORE_CUTOFF'
  | 'TOKEN_REVOKED'
  | 'TOKEN_VERSION_STALE'
  | 'INSUFFICIENT_ROLE'
  | 'CSRF_INVALID'
  | 'REFRESH_INVALID'
  | 'REFRESH_EXPIRED'
  | 'REFRESH_REVOKED'
  | 'REFRESH_REUSED';

export function unauthorized(code: AuthErrorCode, message: string) {
  return new UnauthorizedException({ statusCode: 401, error: 'Unauthorized', code, message });
}

export function forbidden(code: AuthErrorCode, message: string) {
  return new ForbiddenException({ statusCode: 403, error: 'Forbidden', code, message });
}
