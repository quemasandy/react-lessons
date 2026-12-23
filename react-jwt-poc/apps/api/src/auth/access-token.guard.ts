// Rol: guard que autentica la request validando el access token (cookie httpOnly o header Authorization: Bearer).
// Capa: guard de Nest. Corre DESPUÉS de los middlewares y ANTES del controller.
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import { GlobalCutoffService } from './global-cutoff.service.js';
import { AccessTokenDenylistService } from './access-token-denylist.service.js';
import type { AccessTokenPayload } from './auth.types.js';
import { unauthorized } from './auth-errors.js';
import { COOKIE } from './auth-cookies.js';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
    private readonly cutoff: GlobalCutoffService,
    private readonly denylist: AccessTokenDenylistService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    // 06: el navegador lo manda en la cookie (automático); los clientes nativos, en el header.
    const token = request.cookies?.[COOKIE.access] ?? this.extractBearer(request);
    if (!token) {
      throw unauthorized('NO_TOKEN', 'Falta el access token (cookie access_token o header Authorization: Bearer)');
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

    // 04: corte global. Va ANTES de la consulta a la DB porque es gratis: compara dos números en memoria.
    if (this.cutoff.isAccessTokenBeforeCutoff(payload.iat ?? 0)) {
      throw unauthorized('TOKEN_ISSUED_BEFORE_CUTOFF', 'Token emitido antes del corte global: refresca para obtener uno nuevo');
    }

    // 03 y 05: dos búsquedas por clave primaria. Son independientes, así que van en paralelo:
    // la request espera la más lenta, no la suma de las dos.
    const [user, revoked] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: Number(payload.sub) }, select: { tokenVersion: true } }),
      // Un token sin jti (emitido antes de esta rama) no se puede revocar uno por uno: pasa este filtro.
      payload.jti ? this.denylist.isRevoked(payload.jti) : false,
    ]);

    // 05: revocado individualmente. Solo ESTE token: la sesión puede seguir viva y el front intentará refrescar.
    if (revoked) throw unauthorized('TOKEN_REVOKED', `Este access token (jti ${payload.jti}) fue revocado`);

    if (!user) throw unauthorized('TOKEN_INVALID', 'El usuario del token ya no existe');
    if (user.tokenVersion !== payload.tokenVersion) {
      throw unauthorized(
        'TOKEN_VERSION_STALE',
        `Sesiones invalidadas: el token es versión ${payload.tokenVersion} y el usuario va por la ${user.tokenVersion}`,
      );
    }

    // El rol sigue saliendo del token (≤ 1 min de antigüedad). Solo la versión se compara con la DB.
    request.user = { id: Number(payload.sub), email: payload.email, role: payload.role, claims: payload };
    return true;
  }

  private extractBearer(request: Request): string | undefined {
    const [scheme, value] = request.headers.authorization?.split(' ') ?? [];
    return scheme === 'Bearer' && value ? value : undefined;
  }
}
