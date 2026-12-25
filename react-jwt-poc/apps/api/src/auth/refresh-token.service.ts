// Rol: ciclo de vida de los refresh tokens: emitir, ROTAR, detectar reutilización, revocar familias.
// Capa: service (provider) de Nest. Es el ÚNICO lugar que conoce la tabla RefreshToken.
import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { generateOpaqueToken, sha256 } from '../common/token-crypto.js';
import { config } from '../config.js';
import { unauthorized } from './auth-errors.js';
import { GlobalCutoffService } from './global-cutoff.service.js';

export type RevokeReason = 'ROTATED' | 'LOGOUT' | 'REUSE_DETECTED' | 'ADMIN' | 'TOKEN_VERSION' | 'GLOBAL_CUTOFF';

export interface IssuedRefreshToken {
  token: string;
  expiresAt: Date;
  userId: number;
  familyId: string;
}

@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cutoff: GlobalCutoffService,
  ) {}

  // Login = nace una familia nueva (una sesión nueva).
  async issue(userId: number, tokenVersion: number, userAgent?: string): Promise<IssuedRefreshToken> {
    const token = generateOpaqueToken();
    const familyId = randomUUID();
    const expiresAt = new Date(Date.now() + config.refreshTokenTtlSeconds * 1000);
    // El token en claro sale UNA vez hacia el cliente; en la DB solo queda su hash.
    await this.prisma.refreshToken.create({
      data: { userId, familyId, tokenVersion, tokenHash: sha256(token), expiresAt, userAgent: userAgent?.slice(0, 200) },
    });
    return { token, expiresAt, userId, familyId };
  }

  // Canjea un refresh token por uno NUEVO de la misma familia. El viejo queda inutilizable.
  async rotate(token: string, userAgent?: string): Promise<IssuedRefreshToken> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: { select: { tokenVersion: true } } },
    });
    if (!row) throw unauthorized('REFRESH_INVALID', 'Refresh token desconocido');

    if (row.revokedAt) {
      // Un token ya ROTADO solo lo tiene quien lo copió antes de la rotación: el usuario legítimo ya
      // usa el hijo. No sabemos cuál de los dos es el atacante, así que cortamos la sesión entera.
      if (row.revokedReason === 'ROTATED') {
        await this.revokeFamily(row.familyId, 'REUSE_DETECTED');
        throw unauthorized('REFRESH_REUSED', 'Reutilización de refresh token detectada: sesión revocada');
      }
      throw unauthorized('REFRESH_REVOKED', `Esta sesión fue cerrada (${row.revokedReason ?? 'revocada'})`);
    }
    // 04: corte "duro". Basta con mirar la fecha del eslabón actual: si nació antes del corte, la sesión
    // existía en ese momento. Los que nazcan después solo pueden venir de un login nuevo.
    if (this.cutoff.isSessionBeforeCutoff(row.createdAt)) {
      await this.revokeFamily(row.familyId, 'GLOBAL_CUTOFF');
      throw unauthorized('REFRESH_REVOKED', 'Sesión anterior al corte global: vuelve a iniciar sesión');
    }

    // 03: revocación "perezosa". Incrementar user.tokenVersion no tocó esta fila; nos enteramos al usarla.
    if (row.tokenVersion !== row.user.tokenVersion) {
      await this.revokeFamily(row.familyId, 'TOKEN_VERSION');
      throw unauthorized('REFRESH_REVOKED', 'Esta sesión fue invalidada (tokenVersion cambió)');
    }
    if (row.expiresAt <= new Date()) throw unauthorized('REFRESH_EXPIRED', 'El refresh token expiró: vuelve a iniciar sesión');

    const next = generateOpaqueToken();
    const now = new Date();
    const child = await this.prisma.client.$transaction(async (tx) => {
      // Compare-and-set: solo gana quien logra pasar el token de "activo" a "rotado".
      // Si dos requests llegan a la vez con el mismo token, la segunda actualiza 0 filas.
      const claimed = await tx.refreshToken.updateMany({
        where: { id: row.id, revokedAt: null },
        data: { revokedAt: now, revokedReason: 'ROTATED', lastUsedAt: now },
      });
      if (claimed.count === 0) return null;

      const created = await tx.refreshToken.create({
        data: {
          userId: row.userId,
          familyId: row.familyId,
          tokenVersion: row.tokenVersion,
          tokenHash: sha256(next),
          // Hereda el vencimiento: rotar no alarga la sesión más allá de 7 días desde el login.
          expiresAt: row.expiresAt,
          userAgent: userAgent?.slice(0, 200),
        },
      });
      await tx.refreshToken.update({ where: { id: row.id }, data: { replacedById: created.id } });
      return created;
    });

    if (!child) {
      await this.revokeFamily(row.familyId, 'REUSE_DETECTED');
      throw unauthorized('REFRESH_REUSED', 'Dos refresh simultáneos con el mismo token: sesión revocada');
    }
    return { token: next, expiresAt: child.expiresAt, userId: row.userId, familyId: row.familyId };
  }

  async revokeFamily(familyId: string, reason: RevokeReason) {
    // Solo toca los tokens activos: los ya revocados conservan su motivo original (auditoría).
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date(), revokedReason: reason },
    });
    return count;
  }

  async revokeByToken(token: string) {
    // Logout idempotente: si el token no existe no hacemos nada y no revelamos si era válido.
    const row = await this.prisma.refreshToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (row) await this.revokeFamily(row.familyId, 'LOGOUT');
  }

  async revokeFamilyAsAdmin(familyId: string) {
    const exists = await this.prisma.refreshToken.findFirst({ where: { familyId } });
    if (!exists) throw new NotFoundException(`Sesión ${familyId} no existe`);
    await this.revokeFamily(familyId, 'ADMIN');
    return exists.userId;
  }

  listRecentTokens() {
    return this.prisma.refreshToken.findMany({
      orderBy: { id: 'desc' },
      take: 200,
      include: { user: { select: { email: true, tokenVersion: true } } },
    });
  }
}
