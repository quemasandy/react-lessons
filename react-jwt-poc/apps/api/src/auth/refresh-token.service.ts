// Rol: ciclo de vida de los refresh tokens: emitir, validar, revocar y listar sesiones.
// Capa: service (provider) de Nest. Es el ÚNICO lugar que conoce la tabla RefreshToken.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { generateOpaqueToken, sha256 } from '../common/token-crypto.js';
import { config } from '../config.js';
import { unauthorized } from './auth-errors.js';

@Injectable()
export class RefreshTokenService {
  constructor(private readonly prisma: PrismaService) {}

  async issue(userId: number, userAgent?: string) {
    const token = generateOpaqueToken();
    const expiresAt = new Date(Date.now() + config.refreshTokenTtlSeconds * 1000);
    // El token en claro sale UNA vez hacia el cliente; en la DB solo queda su hash.
    await this.prisma.refreshToken.create({
      data: { userId, tokenHash: sha256(token), expiresAt, userAgent: userAgent?.slice(0, 200) },
    });
    return { token, expiresAt };
  }

  // Devuelve la fila si el token es usable; si no, lanza 401 con el motivo exacto.
  async validate(token: string) {
    const row = await this.prisma.refreshToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (!row) throw unauthorized('REFRESH_INVALID', 'Refresh token desconocido');
    if (row.revokedAt) throw unauthorized('REFRESH_REVOKED', 'Esta sesión fue cerrada');
    if (row.expiresAt <= new Date()) throw unauthorized('REFRESH_EXPIRED', 'El refresh token expiró: vuelve a iniciar sesión');

    await this.prisma.refreshToken.update({ where: { id: row.id }, data: { lastUsedAt: new Date() } });
    return row;
  }

  async revokeByToken(token: string) {
    // updateMany no falla si no existe: el logout es idempotente y no revela si el token era válido.
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeById(id: number) {
    const row = await this.prisma.refreshToken.findUnique({ where: { id } });
    if (!row) throw new NotFoundException(`Sesión ${id} no existe`);
    return this.prisma.refreshToken.update({ where: { id }, data: { revokedAt: row.revokedAt ?? new Date() } });
  }

  listSessions() {
    return this.prisma.refreshToken.findMany({
      orderBy: { id: 'desc' },
      take: 50,
      include: { user: { select: { email: true } } },
    });
  }
}
