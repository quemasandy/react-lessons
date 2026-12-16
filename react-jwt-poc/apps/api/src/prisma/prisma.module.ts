// Rol: agrupa PrismaService y lo hace disponible en toda la app.
// Capa: module de Nest.
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// @Global evita importar PrismaModule en cada módulo que necesite la DB.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
