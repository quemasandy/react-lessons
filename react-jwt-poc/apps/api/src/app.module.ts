// Rol: módulo raíz. Ensambla los módulos de la app y registra providers globales.
// Capa: module de Nest (raíz del árbol de inyección de dependencias).
import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AdminModule } from './admin/admin.module.js';
import { LabModule } from './lab/lab.module.js';

@Module({
  imports: [PrismaModule, AuthModule, AdminModule, LabModule],
  providers: [
    // Registrado vía APP_PIPE (y no app.useGlobalPipes) para que también aplique en los tests e2e.
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
  ],
})
export class AppModule {}
