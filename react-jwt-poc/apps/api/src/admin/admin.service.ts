// Rol: operaciones de administración sobre usuarios (listar, cambiar rol).
// Capa: service (provider) de Nest.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Role } from '../auth/auth.types.js';

const publicUserFields = { id: true, email: true, role: true, updatedAt: true } as const;

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  listUsers() {
    return this.prisma.user.findMany({ select: publicUserFields, orderBy: { id: 'asc' } });
  }

  async changeRole(userId: number, role: Role) {
    const exists = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!exists) throw new NotFoundException(`Usuario ${userId} no existe`);
    // Solo cambia la DB. Los tokens ya emitidos para este usuario NO se enteran (00-base).
    return this.prisma.user.update({ where: { id: userId }, data: { role }, select: publicUserFields });
  }
}
