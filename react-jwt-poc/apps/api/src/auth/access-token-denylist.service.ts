// Rol: denylist de access tokens. Revoca UN token concreto por su `jti` y responde "¿este jti está revocado?".
// Capa: service (provider) de Nest; lo usan AccessTokenGuard, AuthService (logout) y el panel de admin.
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { config } from '../config.js';
import type { AccessTokenPayload } from './auth.types.js';
import { ServerEventsService } from '../events/server-events.service.js';

export type DenylistReason = 'LOGOUT' | 'SELF' | 'ADMIN';

@Injectable()
export class AccessTokenDenylistService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AccessTokenDenylistService.name);
  private purgeTimer?: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly events: ServerEventsService,
  ) {}

  // Limpieza periódica. No afecta a la seguridad (un token vencido ya lo rechaza `exp`): solo evita que la
  // tabla crezca para siempre. En Redis esto no hace falta: `SET jti 1 EX <segundos hasta exp>` se borra solo.
  onModuleInit() {
    this.purgeTimer = setInterval(() => void this.purgeExpired().catch(() => undefined), config.denylistPurgeSeconds * 1000);
    // unref: el timer no mantiene vivo el proceso (ni los tests) si todo lo demás terminó.
    this.purgeTimer.unref();
  }

  onModuleDestroy() {
    clearInterval(this.purgeTimer);
  }

  // Búsqueda por clave primaria. Es la consulta que se suma a CADA request autenticada.
  async isRevoked(jti: string): Promise<boolean> {
    const row = await this.prisma.revokedAccessToken.findUnique({ where: { jti }, select: { jti: true } });
    return row !== null;
  }

  // Revocar teniendo el token completo: sabemos su dueño y su `exp` exacto.
  // Devuelve false si no había nada que revocar (firma inválida o token ya vencido).
  async revokeToken(token: string, reason: DenylistReason): Promise<boolean> {
    let payload: AccessTokenPayload;
    try {
      // ignoreExpiration: un token vencido se verifica igual, solo para descartarlo abajo sin error.
      // La firma SÍ se exige: si no, cualquiera podría llenar la denylist con jtis inventados.
      payload = await this.jwt.verifyAsync<AccessTokenPayload>(token, { ignoreExpiration: true });
    } catch {
      return false;
    }
    if (!payload.jti || !payload.exp) return false;
    const expiresAt = new Date(payload.exp * 1000);
    // Ya vencido: guardarlo no aporta nada, `exp` lo rechaza solo.
    if (expiresAt <= new Date()) return false;
    await this.store(payload.jti, expiresAt, reason, Number(payload.sub));
    // 07: quien todavía use ese token (p. ej. la pestaña legítima tras un robo) obtiene otro ya mismo.
    // En un logout no hace falta: esa sesión terminó y las demás no usan este token.
    if (reason !== 'LOGOUT') this.events.notifyUser(Number(payload.sub), 'ACCESS_TOKEN_REVOKED');
    return true;
  }

  // Revocar solo con el jti (el admin no tiene el token). No conocemos su `exp`, pero sí una cota superior:
  // ningún access token vive más que el TTL configurado. Guardamos la fila ese tiempo, por las dudas.
  async revokeJti(jti: string, reason: DenylistReason) {
    const expiresAt = new Date(Date.now() + config.accessTokenTtlSeconds * 1000);
    await this.store(jti, expiresAt, reason, null);
    return { jti, expiresAt: expiresAt.toISOString() };
  }

  async list() {
    const now = new Date();
    const [active, pendingPurge] = await Promise.all([
      this.prisma.revokedAccessToken.findMany({
        where: { expiresAt: { gt: now } },
        orderBy: { revokedAt: 'desc' },
        include: { user: { select: { email: true } } },
      }),
      this.prisma.revokedAccessToken.count({ where: { expiresAt: { lte: now } } }),
    ]);
    return {
      entries: active.map((r) => ({
        jti: r.jti,
        userEmail: r.user?.email ?? null,
        reason: r.reason,
        revokedAt: r.revokedAt.toISOString(),
        expiresAt: r.expiresAt.toISOString(),
      })),
      // Filas que ya no protegen nada y esperan a la próxima limpieza.
      pendingPurge,
      purgeEverySeconds: config.denylistPurgeSeconds,
    };
  }

  async purgeExpired() {
    const { count } = await this.prisma.revokedAccessToken.deleteMany({ where: { expiresAt: { lte: new Date() } } });
    if (count > 0) this.logger.log(`Denylist: ${count} jti vencidos eliminados`);
    return count;
  }

  private async store(jti: string, expiresAt: Date, reason: DenylistReason, userId: number | null) {
    // upsert: revocar dos veces el mismo token no es un error (el endpoint debe ser idempotente).
    await this.prisma.revokedAccessToken.upsert({
      where: { jti },
      create: { jti, expiresAt, reason, userId },
      update: {},
    });
  }
}
