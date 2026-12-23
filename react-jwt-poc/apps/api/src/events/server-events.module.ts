// Rol: expone ServerEventsService a toda la app (cualquier módulo puede avisar "refresca ahora").
// Capa: module de Nest, @Global. Separado de EventsModule para no crear un ciclo AuthModule ↔ EventsModule.
import { Global, Module } from '@nestjs/common';
import { ServerEventsService } from './server-events.service.js';

@Global()
@Module({
  providers: [ServerEventsService],
  exports: [ServerEventsService],
})
export class ServerEventsModule {}
