// Rol: módulo del canal SSE (el controller). Importa AuthModule para usar AccessTokenGuard.
// Capa: module de Nest.
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { EventsController } from './events.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [EventsController],
})
export class EventsModule {}
