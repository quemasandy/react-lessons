// Rol: lógica de autenticación: login, refresh y logout. Emite access tokens.
// Capa: service (provider) de Nest. No sabe nada de HTTP.
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { verifyPassword } from '../common/password.js';
import { config } from '../config.js';
import type { AccessTokenPayload, Role } from './auth.types.js';
import { unauthorized } from './auth-errors.js';
import { RefreshTokenService } from './refresh-token.service.js';

interface UserRow {
  id: number;
  email: string;
  role: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly refreshTokens: RefreshTokenService,
  ) {}

  async login(email: string, password: string, userAgent?: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Mismo mensaje para "no existe" y "contraseña mala": no revelamos qué emails están registrados.
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw unauthorized('INVALID_CREDENTIALS', 'Credenciales inválidas');
    }

    const refresh = await this.refreshTokens.issue(user.id, userAgent);
    return {
      ...(await this.issueAccessToken(user)),
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt.toISOString(),
    };
  }

  async refresh(refreshToken: string) {
    const session = await this.refreshTokens.validate(refreshToken);
    // EL CORAZÓN DE LA RAMA: los permisos se leen de la DB AHORA, nunca del access token viejo.
    const user = await this.prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) throw unauthorized('REFRESH_INVALID', 'El usuario de esta sesión ya no existe');
    // 01: el mismo refresh token sirve para muchos refresh. La rama 02 lo rota en cada uso.
    return this.issueAccessToken(user);
  }

  async logout(refreshToken: string) {
    await this.refreshTokens.revokeByToken(refreshToken);
  }

  async findUser(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, updatedAt: true },
    });
  }

  private async issueAccessToken(user: UserRow) {
    const payload: AccessTokenPayload = { sub: String(user.id), email: user.email, role: user.role as Role };
    const accessToken = await this.jwt.signAsync(payload);
    return { accessToken, tokenType: 'Bearer' as const, expiresIn: config.accessTokenTtlSeconds };
  }
}
