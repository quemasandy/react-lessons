// Rol: expone el cliente de Prisma como provider inyectable.
// Capa: service (provider) de Nest, dentro de PrismaModule.
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { createPrismaClient } from './prisma-client.factory.js';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client: PrismaClient = createPrismaClient();

  // Atajo para escribir this.prisma.user en vez de this.prisma.client.user.
  get user() {
    return this.client.user;
  }

  get refreshToken() {
    return this.client.refreshToken;
  }

  get globalSetting() {
    return this.client.globalSetting;
  }

  get revokedAccessToken() {
    return this.client.revokedAccessToken;
  }

  async onModuleDestroy() {
    await this.client.$disconnect();
  }
}
