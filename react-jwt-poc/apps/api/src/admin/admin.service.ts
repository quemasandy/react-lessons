// Rol: operaciones de administración sobre usuarios (listar, cambiar rol).
// Capa: service (provider) de Nest.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Role } from '../auth/auth.types.js';
import { RefreshTokenService } from '../auth/refresh-token.service.js';
import { GlobalCutoffService } from '../auth/global-cutoff.service.js';
import { ServerEventsService } from '../events/server-events.service.js';

const publicUserFields = { id: true, email: true, role: true, tokenVersion: true, updatedAt: true } as const;

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly refreshTokens: RefreshTokenService,
    private readonly cutoff: GlobalCutoffService,
    private readonly events: ServerEventsService,
  ) {}

  listUsers() {
    return this.prisma.user.findMany({ select: publicUserFields, orderBy: { id: 'asc' } });
  }

  async changeRole(userId: number, role: Role) {
    const exists = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!exists) throw new NotFoundException(`Usuario ${userId} no existe`);
    const updated = await this.prisma.user.update({ where: { id: userId }, data: { role }, select: publicUserFields });
    // 07: hasta 06, el access token vigente no se enteraba hasta el próximo refresh (≤ 1 min).
    // Ahora el servidor le avisa a sus pestañas abiertas que refresquen YA y obtengan el rol nuevo.
    this.events.notifyUser(userId, 'ROLE_CHANGED');
    return updated;
  }

  // Lo mismo que /auth/logout-all, pero un admin sobre otro usuario.
  async invalidateSessions(userId: number) {
    const exists = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!exists) throw new NotFoundException(`Usuario ${userId} no existe`);
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
      select: publicUserFields,
    });
    // Su refresh fallará (versión vieja) y la pestaña irá al login sin esperar a su próxima request.
    this.events.notifyUser(userId, 'TOKEN_VERSION');
    return updated;
  }

  // Agrupa los tokens por familia: cada familia es una sesión con su cadena de rotaciones.

  async listSessions() {
    const rows = await this.refreshTokens.listRecentTokens();
    const families = new Map<string, typeof rows>();
    for (const row of rows) families.set(row.familyId, [...(families.get(row.familyId) ?? []), row]);

    return [...families.entries()].map(([familyId, tokens]) => {
      const chain = [...tokens].sort((a, b) => a.id - b.id);
      const active = chain.find((t) => !t.revokedAt && t.expiresAt > new Date());
      const last = chain[chain.length - 1];
      // Familia "muerta pero sin enterarse": su versión quedó vieja y todavía nadie intentó usarla.
      const staleVersion = active && active.tokenVersion !== last.user.tokenVersion;
      // Igual con el corte global duro: la sesión ya no sirve, aunque su fila todavía no lo diga.
      const beforeCutoff = active && this.cutoff.isSessionBeforeCutoff(active.createdAt);
      return {
        familyId,
        userEmail: last.user.email,
        createdAt: chain[0].createdAt,
        expiresAt: last.expiresAt,
        status: beforeCutoff
          ? 'BEFORE_CUTOFF'
          : staleVersion
            ? 'STALE_VERSION'
            : active
              ? 'ACTIVE'
              : (last.revokedReason ?? 'EXPIRED'),
        tokenVersion: last.tokenVersion,
        tokens: chain.map((t) => ({
          id: t.id,
          // Mostramos solo un prefijo del hash: suficiente para ver que en la DB NO está el token.
          tokenHashPreview: `${t.tokenHash.slice(0, 10)}…`,
          createdAt: t.createdAt,
          lastUsedAt: t.lastUsedAt,
          revokedAt: t.revokedAt,
          revokedReason: t.revokedReason,
          replacedById: t.replacedById,
        })),
      };
    });
  }

  async revokeSession(familyId: string) {
    const userId = await this.refreshTokens.revokeFamilyAsAdmin(familyId);
    // El servidor no sabe qué pestaña tiene esta sesión (el refresh token es opaco): avisa a TODAS las del
    // usuario. Las demás refrescan sin problema; la de la sesión revocada recibe 401 y va al login.
    this.events.notifyUser(userId, 'SESSION_REVOKED');
  }

  pushStats() {
    return this.events.stats();
  }

  broadcastRefresh() {
    return { notifiedConnections: this.events.broadcast('ADMIN_BROADCAST') };
  }
}
