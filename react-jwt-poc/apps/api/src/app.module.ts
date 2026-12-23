// Rol: módulo raíz. Ensambla los módulos de la app y registra providers globales.
// Capa: module de Nest (raíz del árbol de inyección de dependencias).
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AdminModule } from './admin/admin.module.js';
import { LabModule } from './lab/lab.module.js';
import { CsrfGuard } from './auth/csrf.guard.js';
import { ServerEventsModule } from './events/server-events.module.js';
import { EventsModule } from './events/events.module.js';

@Module({
  imports: [PrismaModule, ServerEventsModule, AuthModule, AdminModule, LabModule, EventsModule],
  providers: [
    // Registrado vía APP_PIPE (y no app.useGlobalPipes) para que también aplique en los tests e2e.
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
    // 06: CSRF va GLOBAL a propósito: si una ruta nueva olvida declararlo, queda protegida igual.
    { provide: APP_GUARD, useClass: CsrfGuard },
  ],
})
export class AppModule {}
