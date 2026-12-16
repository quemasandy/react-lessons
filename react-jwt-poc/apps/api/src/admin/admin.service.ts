// Rol: operaciones de administración sobre usuarios (listar, cambiar rol).
// Capa: service (provider) de Nest.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Role } from '../auth/auth.types.js';
import { RefreshTokenService } from '../auth/refresh-token.service.js';

const publicUserFields = { id: true, email: true, role: true, updatedAt: true } as const;

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly refreshTokens: RefreshTokenService,
  ) {}

  listUsers() {
    return this.prisma.user.findMany({ select: publicUserFields, orderBy: { id: 'asc' } });
  }

  async changeRole(userId: number, role: Role) {
    const exists = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!exists) throw new NotFoundException(`Usuario ${userId} no existe`);
    // Solo cambia la DB. El access token vigente no se entera; el próximo refresh sí (≤ 1 min).
    return this.prisma.user.update({ where: { id: userId }, data: { role }, select: publicUserFields });
  }

  async listSessions() {
    const rows = await this.refreshTokens.listSessions();
    return rows.map((r) => ({
      id: r.id,
      userEmail: r.user.email,
      // Mostramos solo un prefijo del hash: suficiente para ver que en la DB NO está el token.
      tokenHashPreview: `${r.tokenHash.slice(0, 12)}…`,
      createdAt: r.createdAt,
      lastUsedAt: r.lastUsedAt,
      expiresAt: r.expiresAt,
      revokedAt: r.revokedAt,
      userAgent: r.userAgent,
    }));
  }

  revokeSession(id: number) {
    return this.refreshTokens.revokeById(id);
  }
}
