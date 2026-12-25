// Rol: lógica de autenticación: login, refresh y logout. Emite access tokens.
// Capa: service (provider) de Nest. No sabe nada de HTTP.
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { verifyPassword } from '../common/password.js';
import { config } from '../config.js';
import type { AccessTokenPayload, Role } from './auth.types.js';
import { unauthorized } from './auth-errors.js';
import { RefreshTokenService } from './refresh-token.service.js';
import { AccessTokenDenylistService } from './access-token-denylist.service.js';
import { ServerEventsService } from '../events/server-events.service.js';

interface UserRow {
  id: number;
  email: string;
  role: string;
  tokenVersion: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly refreshTokens: RefreshTokenService,
    private readonly denylist: AccessTokenDenylistService,
    private readonly events: ServerEventsService,
  ) {}

  async login(email: string, password: string, userAgent?: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Mismo mensaje para "no existe" y "contraseña mala": no revelamos qué emails están registrados.
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw unauthorized('INVALID_CREDENTIALS', 'Credenciales inválidas');
    }

    const refresh = await this.refreshTokens.issue(user.id, user.tokenVersion, userAgent);
    return {
      ...(await this.issueAccessToken(user)),
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt.toISOString(),
    };
  }

  async refresh(refreshToken: string, userAgent?: string) {
    // 02: cada refresh consume el token recibido y entrega uno nuevo (rotación).
    const rotated = await this.refreshTokens.rotate(refreshToken, userAgent);
    // Los permisos se leen de la DB AHORA, nunca del access token viejo (lo aprendido en 01).
    const user = await this.prisma.user.findUnique({ where: { id: rotated.userId } });
    if (!user) throw unauthorized('REFRESH_INVALID', 'El usuario de esta sesión ya no existe');
    return {
      ...(await this.issueAccessToken(user)),
      refreshToken: rotated.token,
      refreshExpiresAt: rotated.expiresAt.toISOString(),
    };
  }

  async logout(refreshToken?: string, accessToken?: string) {
    if (refreshToken) await this.refreshTokens.revokeByToken(refreshToken);
    // 05: sin esto, el access token seguiría valiendo hasta su `exp` aunque la sesión ya no exista.
    if (accessToken) await this.denylist.revokeToken(accessToken, 'LOGOUT');
  }

  async revokeAccessToken(token: string) {
    return { revoked: await this.denylist.revokeToken(token, 'SELF') };
  }

  // "Cerrar sesión en todos mis dispositivos": un solo UPDATE invalida todos los tokens del usuario.
  async logoutEverywhere(userId: number) {
    const { tokenVersion } = await this.prisma.user.update({
      where: { id: userId },
      // increment es atómico en la DB: dos clics simultáneos suman 2, no se pisan.
      data: { tokenVersion: { increment: 1 } },
      select: { tokenVersion: true },
    });
    // 07: los OTROS dispositivos se enteran al instante y van al login, sin esperar a su próxima request.
    this.events.notifyUser(userId, 'TOKEN_VERSION');
    return { tokenVersion };
  }

  async findUser(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, tokenVersion: true, updatedAt: true },
    });
  }

  private async issueAccessToken(user: UserRow) {
    const payload: AccessTokenPayload = {
      sub: String(user.id),
      email: user.email,
      role: user.role as Role,
      tokenVersion: user.tokenVersion,
      // 05: un id único por token. Sin él, "revocar este token" no tiene a qué referirse.
      jti: randomUUID(),
    };
    const accessToken = await this.jwt.signAsync(payload);
    // 06: con cookies httpOnly el front no puede leer el JWT, así que le devolvemos sus claims aparte (no son secretos).
    const claims = this.jwt.decode<AccessTokenPayload>(accessToken);
    return {
      accessToken,
      tokenType: 'Bearer' as const,
      expiresIn: config.accessTokenTtlSeconds,
      accessExpiresAt: new Date((claims.exp ?? 0) * 1000).toISOString(),
      claims,
    };
  }
}
